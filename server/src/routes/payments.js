import { Router } from 'express';
import { config } from '../config.js';
import { query } from '../db/pool.js';
import { ApiError, clean } from '../utils/http.js';
import { createIntention, hmacFromCallback, hmacFromRedirect, safeEqual, isPaymobConfigured } from '../services/paymob.js';

const router = Router();

router.get('/payments/config', (_req, res) => {
  res.json({ cardEnabled: isPaymobConfigured(), codEnabled: true, currency: 'EGP' });
});

router.post('/payments/paymob/intent', async (req, res) => {
  const ref = clean(req.body?.reference, 40).toUpperCase();
  const { rows } = await query('SELECT * FROM orders WHERE reference = $1', [ref]);
  const order = rows[0];
  if (!order) throw ApiError.notFound('مفيش طلب بالرقم ده');
  if (order.payment_status === 'paid') throw ApiError.badRequest('الطلب ده مدفوع بالفعل');
  if (order.payment_method !== 'card') throw ApiError.badRequest('الطلب ده دفع عند الاستلام');

  const intention = await createIntention({
    order,
    returnUrl: config.publicBaseUrl,
    notificationUrl: config.publicBaseUrl,
  });
  await query('UPDATE orders SET paymob_intention = $1, updated_at = now() WHERE id = $2', [
    intention.intentionId,
    order.id,
  ]);
  res.json({ checkoutUrl: intention.checkoutUrl });
});

const markPaid = async (ref, note) => {
  const { rows } = await query(
    `UPDATE orders SET status = CASE WHEN status = 'pending' THEN 'paid' ELSE status END,
       payment_status = 'paid', paid_at = COALESCE(paid_at, now()), updated_at = now()
     WHERE reference = $1 RETURNING id, status`,
    [ref],
  );
  if (rows.length) {
    await query(`INSERT INTO order_events (order_id, status, note) VALUES ($1,'paid',$2)`, [
      rows[0].id,
      note || 'تم تأكيد الدفع',
    ]);
  }
  return rows[0];
};

const markFailed = async (ref, note) => {
  const { rows } = await query(
    `UPDATE orders SET payment_status = 'failed', updated_at = now() WHERE reference = $1 RETURNING id`,
    [ref],
  );
  if (rows.length) {
    await query(`INSERT INTO order_events (order_id, status, note) VALUES ($1,'failed',$2)`, [
      rows[0].id,
      note || 'فشلت عملية الدفع',
    ]);
  }
};

router.get('/payments/paymob/return', async (req, res) => {
  const ref = String(req.query.ref || req.query.merchant_order_id || '').toUpperCase();
  const params = req.query || {};
  const valid = safeEqual(hmacFromRedirect(params), params.hmac);
  const success = String(params.success) === 'true';
  let state = 'failed';
  if (valid && success && ref) {
    await markPaid(ref, `Paymob transaction ${params.id || ''}`.trim());
    state = 'paid';
  } else if (ref) {
    await markFailed(ref, valid ? 'الدفع لم ينجح' : 'توقيع الدفع غير صالح');
  }
  res.redirect(`/checkout/result?ref=${encodeURIComponent(ref)}&state=${state}`);
});

router.post('/payments/paymob/webhook', async (req, res) => {
  const params = req.query || {};
  const transaction = req.body?.obj || {};
  const valid = safeEqual(hmacFromCallback(transaction), params.hmac);
  const ref = transaction.order?.merchant_order_id || transaction.special_reference;
  if (!valid) {
    console.warn('[paymob] webhook hmac mismatch');
    return res.status(401).json({ ok: false });
  }
  if (ref && transaction.success === true) {
    await markPaid(ref, `Paymob transaction ${transaction.id || ''}`.trim());
  } else if (ref && transaction.success === false) {
    await markFailed(ref);
  }
  res.json({ ok: true });
});

export default router;
