import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db/pool.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { config, isGoogleConfigured } from '../config.js';
import { ApiError, clean, isEmail } from '../utils/http.js';
import { mergeGuestCart } from '../services/cart.js';

const router = Router();

const publicUser = (row) => ({
  id: Number(row.id),
  name: row.name,
  email: row.email,
  phone: row.phone,
  role: row.role,
  createdAt: row.created_at,
});

router.post('/register', async (req, res) => {
  const name = clean(req.body?.name, 80);
  const email = clean(req.body?.email, 160).toLowerCase();
  const password = String(req.body?.password || '');
  const phone = clean(req.body?.phone, 20);

  if (name.length < 3) throw ApiError.badRequest('اكتب اسمك الكامل');
  if (!isEmail(email)) throw ApiError.badRequest('البريد الإلكتروني مش صحيح');
  if (password.length < 8) throw ApiError.badRequest('الباسورد لازم 8 حروف على الأقل');

  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount) throw ApiError.conflict('فيه حساب مسجل بالبريد ده، جرّب تسجيل الدخول');

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await query(
    `INSERT INTO users (email, password_hash, name, phone) VALUES ($1,$2,$3,$4) RETURNING *`,
    [email, hash, name, phone || null],
  );
  const user = rows[0];
  await mergeGuestCart(Number(user.id), req.headers['x-guest-token']);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const email = clean(req.body?.email, 160).toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) throw ApiError.badRequest('اكتب البريد والباسورد');

  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw ApiError.unauthorized('البريد أو الباسورد مش صح');

  await mergeGuestCart(Number(user.id), req.headers['x-guest-token']);
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/providers', (_req, res) => {
  res.json({ google: isGoogleConfigured() && config.google.enabled });
});

const googleRedirectUri = () => `${config.publicBaseUrl}/api/auth/google/callback`;

router.get('/google', (_req, res) => {
  if (!isGoogleConfigured() || !config.google.enabled) {
    throw ApiError.badRequest('الدخول بجوجل لسه مش متاح، استخدم الإيميل والباسورد');
  }
  const state = jwt.sign({ n: crypto.randomUUID() }, config.jwtSecret, { expiresIn: '10m' });
  const params = new URLSearchParams({
    client_id: config.google.clientId,
    redirect_uri: googleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    state,
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get('/google/callback', async (req, res) => {
  const code = String(req.query.code || '');
  const state = String(req.query.state || '');
  if (!code) return res.redirect('/login?error=google');
  try {
    jwt.verify(state, config.jwtSecret);
  } catch {
    return res.redirect('/login?error=state');
  }

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.google.clientId,
      client_secret: config.google.clientSecret,
      redirect_uri: googleRedirectUri(),
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenResponse.ok) {
    console.error('[auth] google token exchange failed', tokenResponse.status);
    return res.redirect('/login?error=google');
  }
  const tokens = await tokenResponse.json();
  const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!profileResponse.ok) return res.redirect('/login?error=google');
  const profile = await profileResponse.json();
  const email = String(profile.email || '').toLowerCase();
  if (!email) return res.redirect('/login?error=google');

  const existing = await query('SELECT * FROM users WHERE email = $1', [email]);
  let user = existing.rows[0];
  if (!user) {
    const randomHash = await bcrypt.hash(crypto.randomUUID(), 10);
    const created = await query(
      `INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,'customer') RETURNING *`,
      [email, randomHash, profile.name || email.split('@')[0]],
    );
    user = created.rows[0];
  }
  await mergeGuestCart(Number(user.id), req.headers['x-guest-token']);
  const token = signToken(user);
  res.redirect(`/account?token=${encodeURIComponent(token)}`);
});

router.get('/me', requireAuth, async (req, res) => {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [req.user.id]);
  if (!rows.length) throw ApiError.unauthorized();
  res.json({ user: publicUser(rows[0]) });
});

router.patch('/me', requireAuth, async (req, res) => {
  const name = clean(req.body?.name, 80);
  const phone = clean(req.body?.phone, 20);
  const { rows } = await query(
    `UPDATE users SET name = COALESCE(NULLIF($2,''), name), phone = COALESCE(NULLIF($3,''), phone)
     WHERE id = $1 RETURNING *`,
    [req.user.id, name, phone],
  );
  res.json({ user: publicUser(rows[0]) });
});

export default router;
