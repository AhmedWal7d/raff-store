import { Router } from 'express';
import { query } from '../db/pool.js';
import { ApiError, clean, isEmail } from '../utils/http.js';

const router = Router();

router.post('/newsletter', async (req, res) => {
  const email = clean(req.body?.email, 160).toLowerCase();
  if (!isEmail(email)) throw ApiError.badRequest('اكتب بريد إلكتروني صحيح');
  await query('INSERT INTO newsletter_subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
  res.status(201).json({ ok: true, message: 'تم الاشتراك. أول رسالة توصلك مع عروض الأسبوع.' });
});

router.post('/contact', async (req, res) => {
  const name = clean(req.body?.name, 80);
  const email = clean(req.body?.email, 160).toLowerCase();
  const subject = clean(req.body?.subject, 140);
  const body = clean(req.body?.body, 2000);
  if (name.length < 3) throw ApiError.badRequest('اكتب اسمك');
  if (!isEmail(email)) throw ApiError.badRequest('اكتب بريد إلكتروني صحيح');
  if (body.length < 10) throw ApiError.badRequest('اكتب رسالتك');
  await query('INSERT INTO contact_messages (name, email, subject, body) VALUES ($1,$2,$3,$4)', [
    name,
    email,
    subject || null,
    body,
  ]);
  res.status(201).json({ ok: true, message: 'وصلتنا رسالتك، هنرد عليك في أقرب وقت.' });
});

export default router;
