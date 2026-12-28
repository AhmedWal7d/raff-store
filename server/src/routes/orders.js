import { Router } from 'express';
import { query, withTransaction } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError, clean, isEmail, toInt } from '../utils/http.js';
import { serializeOrder } from '../utils/serialize.js';
import { getOrCreateCart, cartPayload, evaluateCoupon } from '../services/cart.js';

const router = Router();

const reference = () => {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const random = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RF-${stamp}${random}`;
};

const loadOrder = async (ref) => {
  const { rows } = await query('SELECT * FROM orders WHERE reference = $1', [ref]);
  if (!rows.length) return null;
  const items = await query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [rows[0].id]);
  return serializeOrder(rows[0], items.rows);
};

router.post('/orders', async (req, res) => {
  const body = req.body || {};
  const customer = body.customer || {};
  const name = clean(customer.name, 80);
  const email = clean(customer.email, 160).toLowerCase();
  const phone = clean(customer.phone, 20);
  const addressLine = clean(customer.addressLine, 240);
  const city = clean(customer.city, 80);
  const governorate = clean(customer.governorate, 80);
  const notes = clean(body.notes, 400);
  const paymentMethod = body.paymentMethod === 'card' ? 'card' : 'cod';

  if (name.length < 3) throw ApiError.badRequest('اكتب اسم المستلم');
  if (!isEmail(email)) throw ApiError.badRequest('البريد الإلكتروني مش صحيح');
  if (!/^0?1\d{9}$/.test(phone.replace(/\s/g, ''))) throw ApiError.badRequest('اكتب رقم موبايل مصري صحيح');
  if (addressLine.length < 8) throw ApiError.badRequest('اكتب العنوان بالتفصيل');
  if (!city) throw ApiError.badRequest('اكتب المدينة');
  if (!governorate) throw ApiError.badRequest('اختار المحافظة');

  const cart = await getOrCreateCart({
    userId: req.user?.id || null,
    guestToken: req.headers['x-guest-token'] || null,
  });
  const payload = await cartPayload(cart);
  if (!payload.items.length) throw ApiError.badRequest('السلة فاضية');

  const created = await withTransaction(async (client) => {
    const productIds = payload.items.map((item) => item.productId);
    const stockRows = await client.query('SELECT id, stock FROM products WHERE id = ANY($1) FOR UPDATE', [productIds]);
    const stockMap = new Map(stockRows.rows.map((row) => [Number(row.id), Number(row.stock)]));
    for (const item of payload.items) {
      if ((stockMap.get(item.productId) ?? 0) < item.quantity)
        throw ApiError.badRequest(`الكمية المتاحة من "${item.name}" أقل من المطلوب`);
    }

    const couponRow = cart.coupon_code
      ? (await client.query('SELECT * FROM coupons WHERE code = $1', [cart.coupon_code])).rows[0]
      : null;
    const { coupon, discountCents } = evaluateCoupon(couponRow, payload.subtotalCents);
    const shippingCents = payload.shippingCents;
    const totalCents = Math.max(0, payload.subtotalCents - discountCents) + shippingCents;

    const orderRow = await client.query(
      `INSERT INTO orders (reference, user_id, customer_name, email, phone, address_line, city, governorate,
         notes, subtotal_cents, shipping_cents, discount_cents, total_cents, coupon_code, payment_method, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'pending') RETURNING *`,
      [
        reference(), req.user?.id || null, name, email, phone, addressLine, city, governorate, notes || null,
        payload.subtotalCents, shippingCents, discountCents, totalCents, coupon?.code || null, paymentMethod,
      ],
    );
    const order = orderRow.rows[0];

    for (const item of payload.items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, slug, unit_price_cents, quantity, line_total_cents)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [order.id, item.productId, item.name, item.slug, item.priceCents, item.quantity, item.lineTotalCents],
      );
      await client.query('UPDATE products SET stock = stock - $1, sold_count = sold_count + $1 WHERE id = $2', [
        item.quantity,
        item.productId,
      ]);
    }

    if (coupon) await client.query('UPDATE coupons SET used_count = used_count + 1 WHERE id = $1', [coupon.id]);

    await client.query(`INSERT INTO order_events (order_id, status, note) VALUES ($1,'pending',$2)`, [
      order.id,
      paymentMethod === 'card' ? 'تم إنشاء الطلب، في انتظار الدفع' : 'تم إنشاء الطلب، الدفع عند الاستلام',
    ]);

    await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cart.id]);
    await client.query('UPDATE carts SET coupon_code = NULL WHERE id = $1', [cart.id]);

    return order;
  });

  const order = await loadOrder(created.reference);
  res.status(201).json({ order });
});

router.get('/orders', requireAuth, async (req, res) => {
  const { rows } = await query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50', [
    req.user.id,
  ]);
  const items = rows.length
    ? await query('SELECT * FROM order_items WHERE order_id = ANY($1)', [rows.map((row) => row.id)])
    : { rows: [] };
  const grouped = new Map();
  for (const item of items.rows) {
    if (!grouped.has(Number(item.order_id))) grouped.set(Number(item.order_id), []);
    grouped.get(Number(item.order_id)).push(item);
  }
  res.json({ orders: rows.map((row) => serializeOrder(row, grouped.get(Number(row.id)) || [])) });
});

router.get('/orders/:reference', async (req, res) => {
  const ref = req.params.reference.toUpperCase();
  const order = await loadOrder(ref);
  if (!order) throw ApiError.notFound('مفيش طلب بالرقم ده');
  if (req.user?.role === 'admin') return res.json({ order, events: [] });
  const { rows } = await query('SELECT user_id FROM orders WHERE reference = $1', [ref]);
  const ownerId = rows[0]?.user_id ? Number(rows[0].user_id) : null;
  if (ownerId && ownerId !== req.user?.id) throw ApiError.forbidden('الطلب ده مش تابع لحسابك');
  const events = await query(
    'SELECT status, note, created_at FROM order_events WHERE order_id = $1 ORDER BY created_at',
    [order.id],
  );
  res.json({ order, events: events.rows });
});

export default router;
