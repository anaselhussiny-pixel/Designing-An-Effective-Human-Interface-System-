import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  orderItems,
  orders,
  products,
  usabilitySessions,
  usabilityTasks,
  users,
  uxFeedback,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName: displayName ?? null })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName ?? null },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listProducts(category?: string) {
  try {
    if (category && category !== 'all') {
      return await db
        .select()
        .from(products)
        .where(eq(products.category, category))
        .orderBy(products.id);
    }
    return await db.select().from(products).orderBy(products.id);
  } catch (error) {
    console.error('Failed to list products:', error);
    throw new Error('Unable to load products right now.', { cause: error });
  }
}

export async function listUsabilityTasks() {
  try {
    return await db.select().from(usabilityTasks).orderBy(usabilityTasks.id);
  } catch (error) {
    console.error('Failed to list usability tasks:', error);
    throw new Error('Unable to load usability tasks right now.', { cause: error });
  }
}

export interface CreateOrderItemPayload {
  productId: number;
  variant: string;
  quantity: number;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  postalCode: string;
  items: CreateOrderItemPayload[];
}

export async function createOrderForUser(userId: number, payload: CreateOrderPayload) {
  try {
    return await db.transaction(async (tx) => {
      const catalogRows = await tx.select().from(products);
      const productMap = new Map(catalogRows.map((p) => [p.id, p]));

      let subtotalCents = 0;
      const normalizedItems: Array<{
        productId: number;
        variant: string;
        quantity: number;
        unitPriceCents: number;
      }> = [];

      for (const item of payload.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new Error(`Invalid product reference: ${item.productId}`);
        }
        const qty = Math.max(1, Math.min(20, Math.floor(item.quantity)));
        subtotalCents += product.priceCents * qty;
        normalizedItems.push({
          productId: product.id,
          variant: item.variant.slice(0, 120),
          quantity: qty,
          unitPriceCents: product.priceCents,
        });
      }

      if (normalizedItems.length === 0) {
        throw new Error('Order must include at least one item.');
      }

      const shippingCents = subtotalCents >= 20000 ? 0 : 1200;
      const totalCents = subtotalCents + shippingCents;
      const orderNumber = `MDR-${Date.now().toString().slice(-6)}`;

      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId,
          customerName: payload.customerName.trim(),
          customerPhone: payload.customerPhone.trim(),
          shippingAddress: payload.shippingAddress.trim(),
          postalCode: payload.postalCode.trim(),
          paymentMethod: 'cod',
          subtotalCents,
          shippingCents,
          totalCents,
          status: 'confirmed',
        })
        .returning();

      await tx.insert(orderItems).values(
        normalizedItems.map((i) => ({
          orderId: insertedOrder.id,
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
          unitPriceCents: i.unitPriceCents,
        })),
      );

      return { order: insertedOrder, items: normalizedItems };
    });
  } catch (error) {
    console.error('Failed to create order:', error);
    if (error instanceof Error && error.message.startsWith('Invalid product')) {
      throw error;
    }
    throw new Error('Unable to save your order. Please try again.', { cause: error });
  }
}

export async function recordUsabilitySession(params: {
  userId: number;
  taskId: number;
  completionTimeSec: number;
  errorCount: number;
  completed: boolean;
  notes?: string;
}) {
  try {
    const [task] = await db
      .select({ id: usabilityTasks.id })
      .from(usabilityTasks)
      .where(eq(usabilityTasks.id, params.taskId));
    if (!task) {
      throw new Error('Invalid usability task.');
    }

    const [inserted] = await db
      .insert(usabilitySessions)
      .values({
        userId: params.userId,
        taskId: params.taskId,
        completionTimeSec: Math.max(1, Math.min(3600, Math.round(params.completionTimeSec))),
        errorCount: Math.max(0, Math.min(100, Math.round(params.errorCount))),
        completed: params.completed,
        notes: params.notes ? params.notes.trim().slice(0, 500) : null,
      })
      .returning();
    return inserted;
  } catch (error) {
    console.error('Failed to record usability session:', error);
    if (error instanceof Error && error.message === 'Invalid usability task.') {
      throw error;
    }
    throw new Error('Unable to save usability session.', { cause: error });
  }
}

export async function recordUxFeedback(params: {
  userId: number;
  learnabilityScore: number;
  efficiencyScore: number;
  memorabilityScore: number;
  errorPreventionScore: number;
  satisfactionScore: number;
  susScore: number;
  comment?: string;
}) {
  try {
    const [inserted] = await db
      .insert(uxFeedback)
      .values({
        userId: params.userId,
        learnabilityScore: params.learnabilityScore,
        efficiencyScore: params.efficiencyScore,
        memorabilityScore: params.memorabilityScore,
        errorPreventionScore: params.errorPreventionScore,
        satisfactionScore: params.satisfactionScore,
        susScore: params.susScore,
        comment: params.comment ? params.comment.trim().slice(0, 800) : null,
      })
      .returning();
    return inserted;
  } catch (error) {
    console.error('Failed to save UX feedback:', error);
    throw new Error('Unable to save usability survey.', { cause: error });
  }
}

export async function getPublicMetricsSummary() {
  try {
    const [productCountRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products);
    const [taskCountRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(usabilityTasks);
    const [sessionAgg] = await db
      .select({
        count: sql<number>`count(*)::int`,
        avgTimeSec: sql<number>`coalesce(round(avg(${usabilitySessions.completionTimeSec})), 0)::int`,
        avgErrors: sql<number>`coalesce(round(avg(${usabilitySessions.errorCount})::numeric, 2), 0)::float`,
      })
      .from(usabilitySessions);
    const [feedbackAgg] = await db
      .select({
        count: sql<number>`count(*)::int`,
        avgSus: sql<number>`coalesce(round(avg(${uxFeedback.susScore})), 0)::int`,
        avgLearnability: sql<number>`coalesce(round(avg(${uxFeedback.learnabilityScore})::numeric, 1), 0)::float`,
        avgEfficiency: sql<number>`coalesce(round(avg(${uxFeedback.efficiencyScore})::numeric, 1), 0)::float`,
        avgMemorability: sql<number>`coalesce(round(avg(${uxFeedback.memorabilityScore})::numeric, 1), 0)::float`,
        avgErrorPrevention: sql<number>`coalesce(round(avg(${uxFeedback.errorPreventionScore})::numeric, 1), 0)::float`,
        avgSatisfaction: sql<number>`coalesce(round(avg(${uxFeedback.satisfactionScore})::numeric, 1), 0)::float`,
      })
      .from(uxFeedback);
    const [orderCountRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(orders);

    return {
      productsCount: productCountRow?.count ?? 0,
      tasksCount: taskCountRow?.count ?? 0,
      ordersCount: orderCountRow?.count ?? 0,
      sessionsCount: sessionAgg?.count ?? 0,
      avgCompletionTimeSec: sessionAgg?.avgTimeSec ?? 0,
      avgErrorCount: sessionAgg?.avgErrors ?? 0,
      feedbackCount: feedbackAgg?.count ?? 0,
      avgSusScore: feedbackAgg?.avgSus ?? 0,
      dimensions: {
        learnability: feedbackAgg?.avgLearnability ?? 0,
        efficiency: feedbackAgg?.avgEfficiency ?? 0,
        memorability: feedbackAgg?.avgMemorability ?? 0,
        errorPrevention: feedbackAgg?.avgErrorPrevention ?? 0,
        satisfaction: feedbackAgg?.avgSatisfaction ?? 0,
      },
    };
  } catch (error) {
    console.error('Failed to compute metrics summary:', error);
    throw new Error('Unable to load usability summary.', { cause: error });
  }
}

export async function getUserHistory(uid: string) {
  try {
    const userOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        subtotalCents: orders.subtotalCents,
        shippingCents: orders.shippingCents,
        totalCents: orders.totalCents,
        status: orders.status,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(orders.createdAt));

    const userSessions = await db
      .select({
        id: usabilitySessions.id,
        taskCode: usabilityTasks.code,
        taskTitleEn: usabilityTasks.titleEn,
        taskTitleAr: usabilityTasks.titleAr,
        targetTimeSec: usabilityTasks.targetTimeSec,
        completionTimeSec: usabilitySessions.completionTimeSec,
        errorCount: usabilitySessions.errorCount,
        completed: usabilitySessions.completed,
        notes: usabilitySessions.notes,
        createdAt: usabilitySessions.createdAt,
      })
      .from(usabilitySessions)
      .innerJoin(users, eq(usabilitySessions.userId, users.id))
      .innerJoin(usabilityTasks, eq(usabilitySessions.taskId, usabilityTasks.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(usabilitySessions.createdAt));

    const userFeedback = await db
      .select({
        id: uxFeedback.id,
        learnabilityScore: uxFeedback.learnabilityScore,
        efficiencyScore: uxFeedback.efficiencyScore,
        memorabilityScore: uxFeedback.memorabilityScore,
        errorPreventionScore: uxFeedback.errorPreventionScore,
        satisfactionScore: uxFeedback.satisfactionScore,
        susScore: uxFeedback.susScore,
        comment: uxFeedback.comment,
        createdAt: uxFeedback.createdAt,
      })
      .from(uxFeedback)
      .innerJoin(users, eq(uxFeedback.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(uxFeedback.createdAt));

    return { orders: userOrders, sessions: userSessions, feedback: userFeedback };
  } catch (error) {
    console.error('Failed to fetch user history:', error);
    throw new Error('Unable to load user records.', { cause: error });
  }
}

export async function deleteUserSession(uid: string, sessionId: number) {
  try {
    const [owner] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid));
    if (!owner) return false;

    const deleted = await db
      .delete(usabilitySessions)
      .where(and(eq(usabilitySessions.id, sessionId), eq(usabilitySessions.userId, owner.id)))
      .returning({ id: usabilitySessions.id });
    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete usability session:', error);
    throw new Error('Unable to delete session.', { cause: error });
  }
}

export function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  const str = value instanceof Date ? value.toISOString() : String(value);
  return `'${str.replace(/'/g, "''")}'`;
}

export async function buildLiveSqlExport(includeUserUid?: string): Promise<string> {
  try {
    const allProducts = await db.select().from(products).orderBy(products.id);
    const allTasks = await db.select().from(usabilityTasks).orderBy(usabilityTasks.id);

    const lines: string[] = [
      '-- ============================================================================',
      '-- Madar — Designing an Effective Human Interface System (E-commerce HCI)',
      '-- Project Proposal: Prof. Dr. Farouk Ibrahim | Date: 27/4/2026',
      `-- Exported from live PostgreSQL database on ${new Date().toISOString()}`,
      '-- ============================================================================',
      '',
      'BEGIN;',
      '',
      'CREATE TABLE IF NOT EXISTS users (',
      '  id SERIAL PRIMARY KEY,',
      '  uid TEXT NOT NULL UNIQUE,',
      '  email TEXT NOT NULL,',
      '  display_name TEXT,',
      "  role TEXT NOT NULL DEFAULT 'user',",
      '  created_at TIMESTAMP DEFAULT NOW()',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS products (',
      '  id SERIAL PRIMARY KEY,',
      '  slug TEXT NOT NULL UNIQUE,',
      '  category TEXT NOT NULL,',
      '  name_en TEXT NOT NULL,',
      '  name_ar TEXT NOT NULL,',
      '  description_en TEXT NOT NULL,',
      '  description_ar TEXT NOT NULL,',
      '  dimensions TEXT NOT NULL,',
      '  material_en TEXT NOT NULL,',
      '  material_ar TEXT NOT NULL,',
      '  price_cents INTEGER NOT NULL,',
      '  image_url TEXT NOT NULL,',
      '  stock INTEGER NOT NULL DEFAULT 20,',
      '  variant_options TEXT NOT NULL,',
      '  availability_tag TEXT,',
      '  created_at TIMESTAMP DEFAULT NOW()',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS orders (',
      '  id SERIAL PRIMARY KEY,',
      '  order_number TEXT NOT NULL UNIQUE,',
      '  user_id INTEGER NOT NULL REFERENCES users(id),',
      '  customer_name TEXT NOT NULL,',
      '  customer_phone TEXT NOT NULL,',
      '  shipping_address TEXT NOT NULL,',
      '  postal_code TEXT NOT NULL,',
      "  payment_method TEXT NOT NULL DEFAULT 'cod',",
      '  subtotal_cents INTEGER NOT NULL,',
      '  shipping_cents INTEGER NOT NULL DEFAULT 0,',
      '  total_cents INTEGER NOT NULL,',
      "  status TEXT NOT NULL DEFAULT 'confirmed',",
      '  created_at TIMESTAMP DEFAULT NOW()',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS order_items (',
      '  id SERIAL PRIMARY KEY,',
      '  order_id INTEGER NOT NULL REFERENCES orders(id),',
      '  product_id INTEGER NOT NULL REFERENCES products(id),',
      '  variant TEXT NOT NULL,',
      '  quantity INTEGER NOT NULL,',
      '  unit_price_cents INTEGER NOT NULL',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS usability_tasks (',
      '  id SERIAL PRIMARY KEY,',
      '  code TEXT NOT NULL UNIQUE,',
      '  title_en TEXT NOT NULL,',
      '  title_ar TEXT NOT NULL,',
      '  description_en TEXT NOT NULL,',
      '  description_ar TEXT NOT NULL,',
      '  target_time_sec INTEGER NOT NULL,',
      '  ucd_principle TEXT NOT NULL',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS usability_sessions (',
      '  id SERIAL PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users(id),',
      '  task_id INTEGER NOT NULL REFERENCES usability_tasks(id),',
      '  completion_time_sec INTEGER NOT NULL,',
      '  error_count INTEGER NOT NULL DEFAULT 0,',
      '  completed BOOLEAN NOT NULL DEFAULT TRUE,',
      '  notes TEXT,',
      '  created_at TIMESTAMP DEFAULT NOW()',
      ');',
      '',
      'CREATE TABLE IF NOT EXISTS ux_feedback (',
      '  id SERIAL PRIMARY KEY,',
      '  user_id INTEGER NOT NULL REFERENCES users(id),',
      '  learnability_score INTEGER NOT NULL,',
      '  efficiency_score INTEGER NOT NULL,',
      '  memorability_score INTEGER NOT NULL,',
      '  error_prevention_score INTEGER NOT NULL,',
      '  satisfaction_score INTEGER NOT NULL,',
      '  sus_score INTEGER NOT NULL,',
      '  comment TEXT,',
      '  created_at TIMESTAMP DEFAULT NOW()',
      ');',
      '',
      '-- Live Product Catalog Rows',
    ];

    for (const p of allProducts) {
      lines.push(
        `INSERT INTO products (id, slug, category, name_en, name_ar, description_en, description_ar, dimensions, material_en, material_ar, price_cents, image_url, stock, variant_options, availability_tag) VALUES (${sqlLiteral(p.id)}, ${sqlLiteral(p.slug)}, ${sqlLiteral(p.category)}, ${sqlLiteral(p.nameEn)}, ${sqlLiteral(p.nameAr)}, ${sqlLiteral(p.descriptionEn)}, ${sqlLiteral(p.descriptionAr)}, ${sqlLiteral(p.dimensions)}, ${sqlLiteral(p.materialEn)}, ${sqlLiteral(p.materialAr)}, ${sqlLiteral(p.priceCents)}, ${sqlLiteral(p.imageUrl)}, ${sqlLiteral(p.stock)}, ${sqlLiteral(p.variantOptions)}, ${sqlLiteral(p.availabilityTag)}) ON CONFLICT (slug) DO NOTHING;`,
      );
    }

    lines.push('', '-- Live Usability Tasks');
    for (const t of allTasks) {
      lines.push(
        `INSERT INTO usability_tasks (id, code, title_en, title_ar, description_en, description_ar, target_time_sec, ucd_principle) VALUES (${sqlLiteral(t.id)}, ${sqlLiteral(t.code)}, ${sqlLiteral(t.titleEn)}, ${sqlLiteral(t.titleAr)}, ${sqlLiteral(t.descriptionEn)}, ${sqlLiteral(t.descriptionAr)}, ${sqlLiteral(t.targetTimeSec)}, ${sqlLiteral(t.ucdPrinciple)}) ON CONFLICT (code) DO NOTHING;`,
      );
    }

    if (includeUserUid) {
      const history = await getUserHistory(includeUserUid);
      lines.push('', `-- Authenticated user exported records (${history.orders.length} orders, ${history.sessions.length} sessions, ${history.feedback.length} surveys)`);
      for (const s of history.sessions) {
        lines.push(
          `-- Session #${s.id} | Task ${s.taskCode} | Time: ${s.completionTimeSec}s | Errors: ${s.errorCount} | Notes: ${String(s.notes ?? '').replace(/[\r\n]+/g, ' ')}`,
        );
      }
      for (const f of history.feedback) {
        lines.push(
          `-- UX Survey #${f.id} | SUS: ${f.susScore}/100 | L:${f.learnabilityScore} E:${f.efficiencyScore} M:${f.memorabilityScore} EP:${f.errorPreventionScore} S:${f.satisfactionScore}`,
        );
      }
    }

    lines.push(
      '',
      '-- Analytical Queries for HCI Usability Evaluation',
      '-- 1. Average completion time & error rate per task:',
      '-- SELECT t.code, t.title_en, t.target_time_sec, ROUND(AVG(s.completion_time_sec), 1) AS avg_time_sec,',
      '--        ROUND(AVG(s.error_count), 2) AS avg_errors, COUNT(s.id) AS total_sessions',
      '-- FROM usability_tasks t LEFT JOIN usability_sessions s ON s.task_id = t.id',
      '-- GROUP BY t.id ORDER BY t.id;',
      '',
      '-- 2. Overall System Usability Scale (SUS) summary:',
      '-- SELECT COUNT(*) AS respondents, ROUND(AVG(sus_score), 1) AS mean_sus,',
      '--        ROUND(AVG(learnability_score), 2) AS avg_learnability,',
      '--        ROUND(AVG(efficiency_score), 2) AS avg_efficiency,',
      '--        ROUND(AVG(memorability_score), 2) AS avg_memorability,',
      '--        ROUND(AVG(error_prevention_score), 2) AS avg_error_prevention,',
      '--        ROUND(AVG(satisfaction_score), 2) AS avg_satisfaction',
      '-- FROM ux_feedback;',
      '',
      'COMMIT;',
    );

    return lines.join('\n');
  } catch (error) {
    console.error('Failed to build SQL export:', error);
    throw new Error('Unable to generate database export.', { cause: error });
  }
}
