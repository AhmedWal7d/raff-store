import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { toInt } from '../utils/http.js';
import { serializeProduct, PRODUCT_COLUMNS, PRODUCT_FROM } from '../utils/serialize.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const { rows } = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM}
     JOIN wishlist_items w ON w.product_id = p.id AND w.user_id = $1
     ORDER BY w.created_at DESC`,
    [req.user.id],
  );
  res.json({ products: rows.map(serializeProduct) });
});

router.post('/:productId', requireAuth, async (req, res) => {
  await query('INSERT INTO wishlist_items (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [
    req.user.id,
    toInt(req.params.productId, 0),
  ]);
  res.status(201).json({ ok: true });
});

router.delete('/:productId', requireAuth, async (req, res) => {
  await query('DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2', [
    req.user.id,
    toInt(req.params.productId, 0),
  ]);
  res.json({ ok: true });
});

export default router;
