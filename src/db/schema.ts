import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(),
  nameEn: text('name_en').notNull(),
  nameAr: text('name_ar').notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionAr: text('description_ar').notNull(),
  dimensions: text('dimensions').notNull(),
  materialEn: text('material_en').notNull(),
  materialAr: text('material_ar').notNull(),
  priceCents: integer('price_cents').notNull(),
  imageUrl: text('image_url').notNull(),
  stock: integer('stock').notNull().default(20),
  variantOptions: text('variant_options').notNull(),
  availabilityTag: text('availability_tag'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  postalCode: text('postal_code').notNull(),
  paymentMethod: text('payment_method').notNull().default('cod'),
  subtotalCents: integer('subtotal_cents').notNull(),
  shippingCents: integer('shipping_cents').notNull().default(0),
  totalCents: integer('total_cents').notNull(),
  status: text('status').notNull().default('confirmed'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .references(() => orders.id)
    .notNull(),
  productId: integer('product_id')
    .references(() => products.id)
    .notNull(),
  variant: text('variant').notNull(),
  quantity: integer('quantity').notNull(),
  unitPriceCents: integer('unit_price_cents').notNull(),
});

export const usabilityTasks = pgTable('usability_tasks', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleAr: text('title_ar').notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionAr: text('description_ar').notNull(),
  targetTimeSec: integer('target_time_sec').notNull(),
  ucdPrinciple: text('ucd_principle').notNull(),
});

export const usabilitySessions = pgTable('usability_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  taskId: integer('task_id')
    .references(() => usabilityTasks.id)
    .notNull(),
  completionTimeSec: integer('completion_time_sec').notNull(),
  errorCount: integer('error_count').notNull().default(0),
  completed: boolean('completed').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const uxFeedback = pgTable('ux_feedback', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  learnabilityScore: integer('learnability_score').notNull(),
  efficiencyScore: integer('efficiency_score').notNull(),
  memorabilityScore: integer('memorability_score').notNull(),
  errorPreventionScore: integer('error_prevention_score').notNull(),
  satisfactionScore: integer('satisfaction_score').notNull(),
  susScore: integer('sus_score').notNull(),
  comment: text('comment'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
  sessions: many(usabilitySessions),
  feedback: many(uxFeedback),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));

export const usabilityTasksRelations = relations(usabilityTasks, ({ many }) => ({
  sessions: many(usabilitySessions),
}));

export const usabilitySessionsRelations = relations(usabilitySessions, ({ one }) => ({
  user: one(users, { fields: [usabilitySessions.userId], references: [users.id] }),
  task: one(usabilityTasks, { fields: [usabilitySessions.taskId], references: [usabilityTasks.id] }),
}));

export const uxFeedbackRelations = relations(uxFeedback, ({ one }) => ({
  user: one(users, { fields: [uxFeedback.userId], references: [users.id] }),
}));
