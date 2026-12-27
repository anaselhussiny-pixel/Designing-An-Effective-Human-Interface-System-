import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  buildLiveSqlExport,
  createOrderForUser,
  deleteUserSession,
  getOrCreateUser,
  getPublicMetricsSummary,
  getUserHistory,
  listProducts,
  listUsabilityTasks,
  recordUsabilitySession,
  recordUxFeedback,
} from './src/db/queries.ts';
import {
  DOWNLOADABLE_ARTIFACTS,
  README_MD,
} from './src/data/downloadableArtifacts.ts';
import { calculateSusScore } from './src/utils/hciMath.ts';

dotenv.config();

const app = express();
app.use(express.json({ limit: '1mb' }));

const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  variant: z.string().min(1).max(120),
  quantity: z.number().int().min(1).max(20),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(3).max(120),
  customerPhone: z.string().trim().min(8).max(32),
  shippingAddress: z.string().trim().min(8).max(300),
  postalCode: z.string().trim().regex(/^[A-Za-z0-9\s-]{3,12}$/),
  items: z.array(orderItemSchema).min(1).max(30),
});

const createSessionSchema = z.object({
  taskId: z.number().int().positive(),
  completionTimeSec: z.number().int().min(1).max(3600),
  errorCount: z.number().int().min(0).max(100),
  completed: z.boolean().default(true),
  notes: z.string().max(500).optional(),
});

const createFeedbackSchema = z.object({
  learnabilityScore: z.number().int().min(1).max(5),
  efficiencyScore: z.number().int().min(1).max(5),
  memorabilityScore: z.number().int().min(1).max(5),
  errorPreventionScore: z.number().int().min(1).max(5),
  satisfactionScore: z.number().int().min(1).max(5),
  comment: z.string().max(800).optional(),
});

const ALLOWED_CATEGORIES = new Set([
  'all',
  'lighting',
  'objects',
  'stationery',
  'audio',
  'workspace',
  'tableware',
]);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/products', async (req, res) => {
  try {
    const rawCat = typeof req.query.category === 'string' ? req.query.category : 'all';
    const category = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'all';
    const rows = await listProducts(category);
    res.json({ products: rows });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    res.status(500).json({ error: 'Unable to load products right now.' });
  }
});

app.get('/api/usability-tasks', async (_req, res) => {
  try {
    const rows = await listUsabilityTasks();
    res.json({ tasks: rows });
  } catch (error) {
    console.error('GET /api/usability-tasks failed:', error);
    res.status(500).json({ error: 'Unable to load usability tasks right now.' });
  }
});

app.get('/api/metrics/summary', async (_req, res) => {
  try {
    const summary = await getPublicMetricsSummary();
    res.json(summary);
  } catch (error) {
    console.error('GET /api/metrics/summary failed:', error);
    res.status(500).json({ error: 'Unable to load summary metrics.' });
  }
});

app.get('/api/database/export', async (req, res) => {
  try {
    let verifiedUid: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice('Bearer '.length).trim();
      if (token) {
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          verifiedUid = decoded.uid;
        } catch {
          // Proceed with public non-PII export if optional token is invalid
        }
      }
    }
    const sqlDump = await buildLiveSqlExport(verifiedUid);
    res.setHeader('Content-Type', 'application/sql; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="madar_database_live.sql"');
    res.send(sqlDump);
  } catch (error) {
    console.error('GET /api/database/export failed:', error);
    res.status(500).json({ error: 'Unable to export database right now.' });
  }
});

app.get('/api/downloads/file/:id', async (req, res) => {
  try {
    const fileId = req.params.id;
    const artifact = DOWNLOADABLE_ARTIFACTS.find((a) => a.id === fileId);
    if (!artifact) {
      res.status(404).json({ error: 'Requested file not found.' });
      return;
    }

    let content = artifact.content;
    if (artifact.id === 'sql') {
      try {
        content = await buildLiveSqlExport();
      } catch {
        // Fallback to clean standalone schema file if DB export is unavailable
        content = artifact.content;
      }
    }

    res.setHeader('Content-Type', artifact.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${artifact.filename}"`);
    res.send(content);
  } catch (error) {
    console.error('GET /api/downloads/file failed:', error);
    res.status(500).json({ error: 'Unable to download file.' });
  }
});

app.get('/api/downloads/full-project', async (_req, res) => {
  try {
    const zip = new JSZip();
    zip.file('README.md', README_MD);

    for (const artifact of DOWNLOADABLE_ARTIFACTS) {
      if (artifact.id === 'sql') {
        let liveSql = artifact.content;
        try {
          liveSql = await buildLiveSqlExport();
        } catch {
          liveSql = artifact.content;
        }
        zip.file(artifact.pathInZip, liveSql);
      } else {
        zip.file(artifact.pathInZip, artifact.content);
      }
    }

    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Madar_Human_Interface_System_Full_Project.zip"',
    );
    res.send(buffer);
  } catch (error) {
    console.error('GET /api/downloads/full-project failed:', error);
    res.status(500).json({ error: 'Unable to bundle project archive.' });
  }
});

app.get('/api/my-data', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    await getOrCreateUser(uid, email, name);
    const history = await getUserHistory(uid);
    res.json(history);
  } catch (error) {
    console.error('GET /api/my-data failed:', error);
    res.status(500).json({ error: 'Unable to load your saved records.' });
  }
});

app.post('/api/orders', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid order details.', details: parsed.error.flatten() });
    return;
  }

  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const user = await getOrCreateUser(uid, email, name);
    const result = await createOrderForUser(user.id, parsed.data);
    res.status(201).json(result);
  } catch (error) {
    console.error('POST /api/orders failed:', error);
    const message = error instanceof Error ? error.message : 'Unable to save order.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/usability-sessions', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid usability session payload.' });
    return;
  }

  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const user = await getOrCreateUser(uid, email, name);
    const session = await recordUsabilitySession({
      userId: user.id,
      ...parsed.data,
    });
    res.status(201).json({ session });
  } catch (error) {
    console.error('POST /api/usability-sessions failed:', error);
    const message = error instanceof Error ? error.message : 'Unable to save session.';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/usability-sessions/:id', requireAuth, async (req: AuthRequest, res) => {
  const sessionId = Number(req.params.id);
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    res.status(400).json({ error: 'Invalid session id.' });
    return;
  }

  try {
    const deleted = await deleteUserSession(req.user!.uid, sessionId);
    if (!deleted) {
      res.status(404).json({ error: 'Session not found.' });
      return;
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('DELETE /api/usability-sessions/:id failed:', error);
    res.status(500).json({ error: 'Unable to delete session.' });
  }
});

app.post('/api/feedback', requireAuth, async (req: AuthRequest, res) => {
  const parsed = createFeedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid UX feedback ratings.' });
    return;
  }

  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const user = await getOrCreateUser(uid, email, name);
    const sus = calculateSusScore({
      learnability: parsed.data.learnabilityScore,
      efficiency: parsed.data.efficiencyScore,
      memorability: parsed.data.memorabilityScore,
      errorPrevention: parsed.data.errorPreventionScore,
      satisfaction: parsed.data.satisfactionScore,
    });

    const entry = await recordUxFeedback({
      userId: user.id,
      ...parsed.data,
      susScore: sus.score,
    });
    res.status(201).json({ feedback: entry, sus });
  } catch (error) {
    console.error('POST /api/feedback failed:', error);
    res.status(500).json({ error: 'Unable to save UX feedback.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT ?? 3000);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
