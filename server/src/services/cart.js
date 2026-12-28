import { query, withTransaction } from '../db/pool.js';
import { config } from '../config.js';
import { ApiError } from '../utils/http.js';

export const emptyCart = () => ({
  id: null,
  items: [],
  itemCount: 0,
  subtotalCents: 0,
  shippingCents: 0,
  discountCents: 0,
  totalCents: 0,
  coupon: null,
  couponError: null,
  freeShippingOverCents: config.shipping.freeOverCents,
  freeShippingRemainingCents: config.shipping.freeOverCents,
});

export async function getOrCreateCart({ userId, guestToken }) {
  if (userId) {
    const found = await query('SELECT * FROM carts WHERE user_id = $1', [userId]);
    if (found.rowCount) return found.rows[0];
    const created = await query('INSERT INTO carts (user_id) VALUES ($1) RETURNING *', [userId]);
    return created.rows[0];
  }
  if (!guestToken) throw ApiError.badRequest('السلة غير متاحة، حدّث الصفحة');
  const found = await query('SELECT * FROM carts WHERE guest_token = $1', [guestToken]);
  if (found.rowCount) return found.rows[0];
  const created = await query('INSERT INTO carts (guest_token) VALUES ($1) RETURNING *', [guestToken]);
  return created.rows[0];
}

const findCoupon = async (code) => {
  if (!code) return null;
  const { rows } = await query('SELECT * FROM coupons WHERE code = $1', [String(code).trim().toUpperCase()]);
  return rows[0] || null;
};

export function evaluateCoupon(coupon, subtotalCents) {
  if (!coupon) return { coupon: null, discountCents: 0, error: null };
  if (!coupon.active) return { coupon: null, discountCents: 0, error: 'الكوبون مش مفعّل' };
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date())
    return { coupon: null, discountCents: 0, error: 'الكوبون انتهت صلاحيته' };
  if (coupon.max_uses && coupon.used_count >= coupon.max_uses)
    return { coupon: null, discountCents: 0, error: 'الكوبون خلص عدد مراته' };
  if (subtotalCents < coupon.min_subtotal_cents)
    return {
      coupon: null,
      discountCents: 0,
      error: `الكوبون يحتاج حد أدنى ${Math.round(coupon.min_subtotal_cents / 100)} ج.م`,
    };
  const discount =
    coupon.kind === 'percent'
      ? Math.round((subtotalCents * coupon.value) / 100)
      : Math.min(coupon.value, subtotalCents);
  return { coupon, discountCents: discount, error: null };
}

export async function cartPayload(cart) {
  if (!cart) return emptyCart();
  const { rows } = await query(
    `SELECT ci.id, ci.quantity, p.id AS product_id, p.slug, p.name, p.subtitle, p.price_cents,
            p.compare_at_cents, p.stock, p.visible,
            c.slug AS category_slug, c.name AS category_name, c.icon AS category_icon, c.accent AS category_accent,
            b.name AS brand_name
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN brands b ON b.id = p.brand_id
     WHERE ci.cart_id = $1
     ORDER BY ci.id`,
    [cart.id],
  );

  const items = rows.map((row) => ({
    id: Number(row.id),
    productId: Number(row.product_id),
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    priceCents: Number(row.price_cents),
    compareAtCents: row.compare_at_cents === null ? null : Number(row.compare_at_cents),
    quantity: Number(row.quantity),
    lineTotalCents: Number(row.price_cents) * Number(row.quantity),
    stock: Number(row.stock),
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryAccent: row.category_accent,
    brandName: row.brand_name,
  }));

  const subtotalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const couponRow = await findCoupon(cart.coupon_code);
  const { coupon, discountCents, error } = evaluateCoupon(couponRow, subtotalCents);
  const shippingCents =
    subtotalCents === 0 || subtotalCents >= config.shipping.freeOverCents ? 0 : config.shipping.flatCents;
  const totalCents = Math.max(0, subtotalCents - discountCents) + shippingCents;

  return {
    id: Number(cart.id),
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotalCents,
    shippingCents,
    discountCents,
    totalCents,
    coupon: coupon ? { code: coupon.code, kind: coupon.kind, value: coupon.value } : null,
    couponError: error,
    freeShippingOverCents: config.shipping.freeOverCents,
    freeShippingRemainingCents: Math.max(0, config.shipping.freeOverCents - subtotalCents),
  };
}

export async function mergeGuestCart(userId, guestToken) {
  if (!guestToken) return;
  const guest = await query('SELECT * FROM carts WHERE guest_token = $1', [guestToken]);
  if (!guest.rowCount) return;
  const guestCart = guest.rows[0];
  const userCart = await getOrCreateCart({ userId });
  if (guestCart.id === userCart.id) return;

  await withTransaction(async (client) => {
    const items = await client.query('SELECT product_id, quantity FROM cart_items WHERE cart_id = $1', [guestCart.id]);
    for (const item of items.rows) {
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1,$2,$3)
         ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
        [userCart.id, item.product_id, item.quantity],
      );
    }
    await client.query('UPDATE carts SET coupon_code = COALESCE(coupon_code, $2) WHERE id = $1', [
      userCart.id,
      guestCart.coupon_code,
    ]);
    await client.query('DELETE FROM carts WHERE id = $1', [guestCart.id]);
  });
}
