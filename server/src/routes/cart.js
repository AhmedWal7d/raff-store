import { Router } from 'express';
import { query } from '../db/pool.js';
import { ApiError, toInt } from '../utils/http.js';
import { getOrCreateCart, cartPayload, mergeGuestCart } from '../services/cart.js';

const router = Router();

const cartFor = (req) =>
  getOrCreateCart({
    userId: req.user?.id || null,
    guestToken: req.headers['x-guest-token'] || null,
  });

router.get('/', async (req, res) => {
  const cart = await cartFor(req);
  res.json({ cart: await cartPayload(cart) });
});

router.post('/items', async (req, res) => {
  const productId = toInt(req.body?.productId, 0);
  const quantity = Math.max(1, Math.min(20, toInt(req.body?.quantity, 1)));
  if (!productId) throw ApiError.badRequest('المنتج مطلوب');

  const product = await query('SELECT id, stock, visible FROM products WHERE id = $1', [productId]);
  if (!product.rowCount || !product.rows[0].visible) throw ApiError.notFound('المنتج مش موجود');
  if (product.rows[0].stock <= 0) throw ApiError.badRequest('المنتج خلص من المخزون');

  const cart = await cartFor(req);
  await query(
    `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1,$2,$3)
     ON CONFLICT (cart_id, product_id) DO UPDATE
     SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, $4)`,
    [cart.id, productId, quantity, product.rows[0].stock],
  );
  await query('UPDATE carts SET updated_at = now() WHERE id = $1', [cart.id]);
  res.status(201).json({ cart: await cartPayload(cart) });
});

router.patch('/items/:id', async (req, res) => {
  const itemId = toInt(req.params.id, 0);
  const quantity = toInt(req.body?.quantity, 0);
  const cart = await cartFor(req);
  if (quantity <= 0) {
    await query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [itemId, cart.id]);
  } else {
    const product = await query(
      'SELECT p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = $1 AND ci.cart_id = $2',
      [itemId, cart.id],
    );
    if (!product.rowCount) throw ApiError.notFound('العنصر مش في السلة');
    const capped = Math.min(quantity, product.rows[0].stock, 20);
    await query('UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3', [capped, itemId, cart.id]);
  }
  res.json({ cart: await cartPayload(cart) });
});

router.delete('/items/:id', async (req, res) => {
  const cart = await cartFor(req);
  await query('DELETE FROM cart_items WHERE id = $1 AND cart_id = $2', [toInt(req.params.id, 0), cart.id]);
  res.json({ cart: await cartPayload(cart) });
});

router.post('/coupon', async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const cart = await cartFor(req);
  if (!code) {
    await query('UPDATE carts SET coupon_code = NULL WHERE id = $1', [cart.id]);
    return res.json({ cart: await cartPayload(cart) });
  }
  const found = await query('SELECT code FROM coupons WHERE code = $1', [code]);
  if (!found.rowCount) throw ApiError.badRequest('الكوبون غير صحيح');
  await query('UPDATE carts SET coupon_code = $1 WHERE id = $2', [code, cart.id]);
  const updated = await query('SELECT * FROM carts WHERE id = $1', [cart.id]);
  res.json({ cart: await cartPayload(updated.rows[0]) });
});

router.delete('/coupon', async (req, res) => {
  const cart = await cartFor(req);
  await query('UPDATE carts SET coupon_code = NULL WHERE id = $1', [cart.id]);
  const updated = await query('SELECT * FROM carts WHERE id = $1', [cart.id]);
  res.json({ cart: await cartPayload(updated.rows[0]) });
});

router.post('/merge', async (req, res) => {
  if (!req.user) throw ApiError.unauthorized();
  await mergeGuestCart(req.user.id, req.headers['x-guest-token']);
  const cart = await cartFor(req);
  res.json({ cart: await cartPayload(cart) });
});

router.delete('/', async (req, res) => {
  const cart = await cartFor(req);
  await query('DELETE FROM cart_items WHERE cart_id = $1', [cart.id]);
  await query('UPDATE carts SET coupon_code = NULL WHERE id = $1', [cart.id]);
  res.json({ cart: await cartPayload(cart) });
});

export default router;
