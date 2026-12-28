import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import { ApiError, clean, toInt } from '../utils/http.js';
import { serializeProduct, PRODUCT_COLUMNS, PRODUCT_FROM, serializeOrder } from '../utils/serialize.js';

const router = Router();
router.use(requireAdmin);

router.get('/stats', async (_req, res) => {
  const [totals, statuses, revenue, top, lowStock, recent, extras] = await Promise.all([
    query(`SELECT
             (SELECT count(*)::int FROM orders) AS orders,
             (SELECT count(*)::int FROM products WHERE visible) AS products,
             (SELECT count(*)::int FROM users WHERE role = 'customer') AS customers,
             (SELECT COALESCE(sum(total_cents),0)::bigint FROM orders WHERE payment_status = 'paid') AS revenue_cents`),
    query(`SELECT status, count(*)::int AS count FROM orders GROUP BY status`),
    query(`SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
                  COALESCE(sum(o.total_cents),0)::bigint AS revenue_cents,
                  count(o.id)::int AS orders
           FROM generate_series(current_date - interval '13 days', current_date, interval '1 day') AS d(day)
           LEFT JOIN orders o ON date_trunc('day', o.created_at) = d.day AND o.payment_status = 'paid'
           GROUP BY d.day ORDER BY d.day`),
    query(`SELECT id, slug, name, price_cents, stock, sold_count, rating_avg FROM products ORDER BY sold_count DESC LIMIT 6`),
    query(`SELECT id, slug, name, stock FROM products WHERE stock <= 15 AND visible ORDER BY stock LIMIT 8`),
    query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 6`),
    query(`SELECT (SELECT count(*)::int FROM newsletter_subscribers) AS subscribers,
                  (SELECT count(*)::int FROM contact_messages) AS messages,
                  (SELECT count(*)::int FROM reviews WHERE status = 'published') AS reviews,
                  (SELECT count(*)::int FROM products WHERE stock = 0 AND visible) AS out_of_stock`),
  ]);

  res.json({
    totals: {
      orders: totals.rows[0].orders,
      products: totals.rows[0].products,
      customers: totals.rows[0].customers,
      revenueCents: Number(totals.rows[0].revenue_cents),
    },
    statuses: statuses.rows,
    revenueByDay: revenue.rows.map((row) => ({
      day: row.day,
      revenueCents: Number(row.revenue_cents),
      orders: row.orders,
    })),
    topProducts: top.rows.map((row) => ({
      id: Number(row.id),
      slug: row.slug,
      name: row.name,
      priceCents: Number(row.price_cents),
      stock: row.stock,
      sold: row.sold_count,
      rating: Number(row.rating_avg),
    })),
    lowStock: lowStock.rows.map((row) => ({ id: Number(row.id), slug: row.slug, name: row.name, stock: row.stock })),
    recentOrders: recent.rows.map((row) => serializeOrder(row)),
    extras: extras.rows[0],
  });
});

router.get('/products', async (req, res) => {
  const params = [];
  const where = [];
  if (req.query.q) {
    params.push(`%${clean(req.query.q, 60)}%`);
    where.push(`(p.name ILIKE $${params.length} OR p.slug ILIKE $${params.length})`);
  }
  if (req.query.category) {
    params.push(String(req.query.category));
    where.push(`c.slug = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const { rows } = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} ${whereSql} ORDER BY p.id DESC LIMIT 200`,
    params,
  );
  res.json({ products: rows.map(serializeProduct) });
});

const productInput = async (body, existing = null) => {
  const name = clean(body.name, 120) || existing?.name;
  if (!name) throw ApiError.badRequest('اسم المنتج مطلوب');
  const categorySlug = clean(body.categorySlug, 60) || existing?.category_slug;
  const category = await query('SELECT id FROM categories WHERE slug = $1', [categorySlug]);
  if (!category.rowCount) throw ApiError.badRequest('القسم مش موجود');
  const brandSlug = clean(body.brandSlug, 60) || existing?.brand_slug;
  const brand = brandSlug ? await query('SELECT id FROM brands WHERE slug = $1', [brandSlug]) : { rows: [] };
  const priceCents = body.priceCents !== undefined ? toInt(body.priceCents, 0) : existing?.price_cents;
  if (!Number.isFinite(Number(priceCents)) || Number(priceCents) <= 0) throw ApiError.badRequest('السعر لازم يكون أكبر من صفر');
  const compareAt = body.compareAtCents === null || body.compareAtCents === '' ? null : toInt(body.compareAtCents, 0) || null;
  const stock = body.stock !== undefined ? Math.max(0, toInt(body.stock, 0)) : existing?.stock ?? 0;
  const slug = clean(body.slug, 80) || existing?.slug || `product-${Date.now().toString(36)}`;
  const specs = Array.isArray(body.specs) ? body.specs.slice(0, 12) : existing?.specs || [];

  return {
    slug,
    name,
    subtitle: clean(body.subtitle, 200) || existing?.subtitle || null,
    description: clean(body.description, 1200) || existing?.description || null,
    categoryId: category.rows[0].id,
    brandId: brand.rows[0]?.id || null,
    priceCents: Number(priceCents),
    compareAtCents: compareAt,
    stock,
    specs: JSON.stringify(specs),
    badge: clean(body.badge, 40) || null,
    featured: body.featured !== undefined ? Boolean(body.featured) : Boolean(existing?.featured),
    isNew: body.isNew !== undefined ? Boolean(body.isNew) : Boolean(existing?.is_new),
    bestseller: body.bestseller !== undefined ? Boolean(body.bestseller) : Boolean(existing?.bestseller),
    visible: body.visible !== undefined ? Boolean(body.visible) : existing ? existing.visible : true,
  };
};

router.post('/products', async (req, res) => {
  const input = await productInput(req.body || {});
  const { rows } = await query(
    `INSERT INTO products (slug, name, subtitle, description, category_id, brand_id, price_cents,
       compare_at_cents, stock, specs, badge, featured, is_new, bestseller, visible)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15)
     RETURNING id`,
    [input.slug, input.name, input.subtitle, input.description, input.categoryId, input.brandId,
     input.priceCents, input.compareAtCents, input.stock, input.specs, input.badge, input.featured,
     input.isNew, input.bestseller, input.visible],
  );
  const { rows: created } = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.id = $1`,
    [rows[0].id],
  );
  res.status(201).json({ product: serializeProduct(created[0]) });
});

router.patch('/products/:id', async (req, res) => {
  const id = toInt(req.params.id, 0);
  const { rows: current } = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.id = $1`,
    [id],
  );
  if (!current.length) throw ApiError.notFound('المنتج مش موجود');
  const input = await productInput(req.body || {}, current[0]);
  await query(
    `UPDATE products SET slug=$2, name=$3, subtitle=$4, description=$5, category_id=$6, brand_id=$7,
       price_cents=$8, compare_at_cents=$9, stock=$10, specs=$11::jsonb, badge=$12, featured=$13,
       is_new=$14, bestseller=$15, visible=$16 WHERE id = $1`,
    [id, input.slug, input.name, input.subtitle, input.description, input.categoryId, input.brandId,
     input.priceCents, input.compareAtCents, input.stock, input.specs, input.badge, input.featured,
     input.isNew, input.bestseller, input.visible],
  );
  const { rows } = await query(`SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.id = $1`, [id]);
  res.json({ product: serializeProduct(rows[0]) });
});

router.delete('/products/:id', async (req, res) => {
  await query('UPDATE products SET visible = false WHERE id = $1', [toInt(req.params.id, 0)]);
  res.json({ ok: true });
});

router.get('/orders', async (req, res) => {
  const params = [];
  const where = [];
  if (req.query.status) {
    params.push(String(req.query.status));
    where.push(`status = $${params.length}`);
  }
  if (req.query.q) {
    params.push(`%${clean(req.query.q, 60)}%`);
    where.push(`(reference ILIKE $${params.length} OR customer_name ILIKE $${params.length} OR email ILIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const { rows } = await query(`SELECT * FROM orders ${whereSql} ORDER BY created_at DESC LIMIT 100`, params);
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

router.patch('/orders/:id', async (req, res) => {
  const id = toInt(req.params.id, 0);
  const status = clean(req.body?.status, 20);
  const allowed = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) throw ApiError.badRequest('حالة الطلب غير معروفة');
  const note = clean(req.body?.note, 200);
  const { rows } = await query(
    'UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 RETURNING *',
    [status, id],
  );
  if (!rows.length) throw ApiError.notFound('الطلب مش موجود');
  await query('INSERT INTO order_events (order_id, status, note) VALUES ($1,$2,$3)', [
    id,
    status,
    note || `تم تحديث الحالة إلى ${status}`,
  ]);
  const items = await query('SELECT * FROM order_items WHERE order_id = $1', [id]);
  res.json({ order: serializeOrder(rows[0], items.rows) });
});

router.get('/coupons', async (_req, res) => {
  const { rows } = await query('SELECT * FROM coupons ORDER BY id DESC');
  res.json({ coupons: rows });
});

router.post('/coupons', async (req, res) => {
  const code = clean(req.body?.code, 24).toUpperCase();
  const kind = req.body?.kind === 'fixed' ? 'fixed' : 'percent';
  const value = toInt(req.body?.value, 0);
  if (!code) throw ApiError.badRequest('كود الكوبون مطلوب');
  if (value <= 0) throw ApiError.badRequest('قيمة الخصم لازم تكون أكبر من صفر');
  const { rows } = await query(
    `INSERT INTO coupons (code, kind, value, min_subtotal_cents, max_uses)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [code, kind, value, toInt(req.body?.minSubtotalCents, 0) || 0, toInt(req.body?.maxUses, 0) || null],
  );
  res.status(201).json({ coupon: rows[0] });
});

router.patch('/coupons/:id', async (req, res) => {
  const id = toInt(req.params.id, 0);
  const active = req.body?.active === undefined ? null : Boolean(req.body.active);
  const { rows } = await query(
    'UPDATE coupons SET active = COALESCE($1, active) WHERE id = $2 RETURNING *',
    [active, id],
  );
  if (!rows.length) throw ApiError.notFound('الكوبون مش موجود');
  res.json({ coupon: rows[0] });
});

router.delete('/coupons/:id', async (req, res) => {
  await query('DELETE FROM coupons WHERE id = $1', [toInt(req.params.id, 0)]);
  res.json({ ok: true });
});

router.get('/reviews', async (_req, res) => {
  const { rows } = await query(
    `SELECT r.*, p.name AS product_name, p.slug AS product_slug FROM reviews r
     JOIN products p ON p.id = r.product_id ORDER BY r.created_at DESC LIMIT 60`,
  );
  res.json({ reviews: rows });
});

router.patch('/reviews/:id', async (req, res) => {
  const status = req.body?.status === 'hidden' ? 'hidden' : 'published';
  const id = toInt(req.params.id, 0);
  const { rows } = await query('UPDATE reviews SET status = $1 WHERE id = $2 RETURNING product_id', [status, id]);
  if (!rows.length) throw ApiError.notFound('التقييم مش موجود');
  await query(
    `UPDATE products p SET
       rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric,1) FROM reviews WHERE product_id = p.id AND status='published'),0),
       rating_count = (SELECT count(*) FROM reviews WHERE product_id = p.id AND status='published')
     WHERE p.id = $1`,
    [rows[0].product_id],
  );
  res.json({ ok: true });
});

router.get('/customers', async (_req, res) => {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.created_at,
            count(o.id)::int AS orders,
            COALESCE(sum(o.total_cents) FILTER (WHERE o.payment_status = 'paid'), 0)::bigint AS spent_cents
     FROM users u LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id ORDER BY u.created_at DESC LIMIT 100`,
  );
  res.json({ customers: rows });
});

router.get('/messages', async (_req, res) => {
  const { rows } = await query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 50');
  res.json({ messages: rows });
});

export default router;
