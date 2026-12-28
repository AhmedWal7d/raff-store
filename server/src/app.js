import express from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, isPaymobConfigured } from './config.js';
import { query } from './db/pool.js';
import { migrate } from './db/migrate.js';
import { seed } from './db/seed.js';
import { optionalAuth } from './middleware/auth.js';
import { ApiError } from './utils/http.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import cartRoutes from './routes/cart.js';
import wishlistRoutes from './routes/wishlist.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import adminRoutes from './routes/admin.js';
import miscRoutes from './routes/misc.js';

const here = dirname(fileURLToPath(import.meta.url));

const resolveWebDist = () => {
  const candidates = [
    join(here, '../../web/dist'),
    join(process.cwd(), 'web/dist'),
    join(process.cwd(), 'dist'),
  ];
  return candidates.find((candidate) => existsSync(join(candidate, 'index.html'))) || candidates[0];
};

const webDist = resolveWebDist();

let bootPromise;
const boot = async () => {
  // migrations are opt-in on the serverless deployment: the schema is already in
  // place, and running DDL on every cold start is what pushed the first request
  // of a new instance past 15 seconds.
  if (process.env.RUN_MIGRATIONS === '1') await migrate({ log: () => {} });
  if (config.seedOnBoot) await seed({ log: (line) => console.log(line) });
};
const ensureReady = () => {
  if (!bootPromise) bootPromise = boot();
  return bootPromise;
};

export const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);
app.use(express.json({ limit: '200kb' }));
app.use(optionalAuth);

app.use(async (_req, _res, next) => {
  try {
    await ensureReady();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', async (_req, res) => {
  const started = Date.now();
  const { rows } = await query('SELECT now() AS now');
  const counts = await query(
    'SELECT (SELECT count(*)::int FROM products) AS products, (SELECT count(*)::int FROM categories) AS categories',
  );
  res.json({
    status: 'ok',
    database: 'connected',
    latencyMs: Date.now() - started,
    paymob: isPaymobConfigured() ? 'configured' : 'missing-keys',
    products: counts.rows[0].products,
    categories: counts.rows[0].categories,
    now: rows[0].now,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', miscRoutes);
app.use('/api', orderRoutes);
app.use('/api', catalogRoutes);

app.use('/api', (_req, _res, next) => next(ApiError.notFound('المسار غير موجود')));

app.use(
  express.static(webDist, {
    index: false,
    setHeaders: (res, path) => {
      if (path.endsWith('index.html')) res.setHeader('Cache-Control', 'no-store, must-revalidate');
      else res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  }),
);

app.get(/^\/(?!api\/).*/, (_req, res, next) => {
  // the SPA shell must never be cached: it names the hashed bundle, and a stale
  // copy points at an asset the new deployment no longer ships (blank page).
  res.setHeader('Cache-Control', 'no-store, must-revalidate');
  res.sendFile(join(webDist, 'index.html'), (err) => (err ? next(err) : undefined));
});

app.use((err, _req, res, _next) => {
  const status = err.status && Number.isInteger(err.status) ? err.status : 500;
  if (status >= 500) console.error('[api] error', err);
  res.status(status).json({
    error: status >= 500 ? 'حدث خطأ غير متوقع، حاول تاني' : err.message,
    debugDetail: err.message,
    debugCode: err.code,
    ...(err.details ? { details: err.details } : {}),
  });
});

export default app;
