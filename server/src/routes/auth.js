import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { signToken, requireAuth } from '../middleware/auth.js';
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
