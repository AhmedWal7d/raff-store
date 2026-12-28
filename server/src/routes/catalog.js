import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';
import { ApiError, clean, toInt } from '../utils/http.js';
import { serializeProduct, PRODUCT_COLUMNS, PRODUCT_FROM } from '../utils/serialize.js';

const router = Router();

// catalogue reads are identical for every visitor: let the edge answer them so a
// cold function or a sleeping database never leaves the home page without products.
router.use((req, res, next) => {
  if (req.method === 'GET' && req.path.startsWith('/catalog/')) {
    res.set('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=900');
  }
  next();
});

router.get('/catalog/categories', async (_req, res) => {
  const { rows } = await query(
    `SELECT c.*, count(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id AND p.visible
     WHERE c.visible
     GROUP BY c.id
     ORDER BY c.sort, c.id`,
  );
  res.json({
    categories: rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      tagline: row.tagline,
      icon: row.icon,
      accent: row.accent,
      productCount: Number(row.product_count),
    })),
  });
});

router.get('/catalog/brands', async (_req, res) => {
  const { rows } = await query(
    `SELECT b.slug, b.name, count(p.id)::int AS product_count
     FROM brands b LEFT JOIN products p ON p.brand_id = b.id AND p.visible
     GROUP BY b.id ORDER BY b.name`,
  );
  res.json({ brands: rows.map((row) => ({ ...row, productCount: Number(row.product_count) })) });
});

router.get('/catalog/products', async (req, res) => {
  const page = Math.max(1, toInt(req.query.page, 1));
  const perPage = Math.min(48, Math.max(4, toInt(req.query.perPage, 12)));
  const params = [];
  const where = ['p.visible'];

  const push = (value) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (req.query.category) {
    const list = String(req.query.category).split(',').map((value) => value.trim()).filter(Boolean);
    where.push(`c.slug = ANY(${push(list)})`);
  }
  if (req.query.brand) {
    const list = String(req.query.brand).split(',').map((value) => value.trim()).filter(Boolean);
    where.push(`b.slug = ANY(${push(list)})`);
  }
  if (req.query.q) {
    const term = push(`%${clean(req.query.q, 80)}%`);
    where.push(`(p.name ILIKE ${term} OR p.subtitle ILIKE ${term} OR p.description ILIKE ${term} OR c.name ILIKE ${term} OR b.name ILIKE ${term})`);
  }
  if (req.query.minPrice) where.push(`p.price_cents >= ${push(Math.round(Number(req.query.minPrice) * 100))}`);
  if (req.query.maxPrice) where.push(`p.price_cents <= ${push(Math.round(Number(req.query.maxPrice) * 100))}`);
  if (req.query.rating) where.push(`p.rating_avg >= ${push(Number(req.query.rating))}`);
  if (req.query.inStock === 'true') where.push('p.stock > 0');
  if (req.query.onSale === 'true') where.push('p.compare_at_cents IS NOT NULL AND p.compare_at_cents > p.price_cents');

  const sorts = {
    newest: 'p.is_new DESC, p.created_at DESC',
    price_asc: 'p.price_cents ASC',
    price_desc: 'p.price_cents DESC',
    rating: 'p.rating_avg DESC, p.rating_count DESC',
    popular: 'p.sold_count DESC',
    discount: 'COALESCE(p.compare_at_cents - p.price_cents, 0) DESC',
  };
  const orderBy = sorts[String(req.query.sort || '')] || 'p.featured DESC, p.sold_count DESC';

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const totalResult = await query(
    `SELECT count(*)::int AS total ${PRODUCT_FROM} ${whereSql}`,
    params,
  );
  const total = totalResult.rows[0].total;
  const offset = (page - 1) * perPage;
  const { rows } = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} ${whereSql}
     ORDER BY ${orderBy} LIMIT ${perPage} OFFSET ${offset}`,
    params,
  );

  const facetParams = [];
  const facetWhere = ['p.visible'];
  if (req.query.category) {
    facetParams.push(String(req.query.category).split(',').map((value) => value.trim()));
    facetWhere.push(`c.slug = ANY($${facetParams.length})`);
  }
  const brandFacets = await query(
    `SELECT b.slug, b.name, count(p.id)::int AS count
     FROM products p JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id
     WHERE ${facetWhere.join(' AND ')} AND b.id IS NOT NULL
     GROUP BY b.slug, b.name ORDER BY b.name`,
    facetParams,
  );
  const priceFacets = await query(
    `SELECT min(p.price_cents)::int AS min_price, max(p.price_cents)::int AS max_price
     FROM products p JOIN categories c ON c.id = p.category_id
     WHERE ${facetWhere.join(' AND ')}`,
    facetParams,
  );

  res.json({
    products: rows.map(serializeProduct),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    facets: {
      brands: brandFacets.rows.map((row) => ({ ...row, count: Number(row.count) })),
      minPriceCents: priceFacets.rows[0]?.min_price || 0,
      maxPriceCents: priceFacets.rows[0]?.max_price || 0,
    },
  });
});

router.get('/catalog/suggest', async (req, res) => {
  const term = clean(req.query.q, 60);
  if (term.length < 2) return res.json({ products: [], categories: [] });
  const like = `%${term}%`;
  const products = await query(
    `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM}
     WHERE p.visible AND (p.name ILIKE $1 OR p.subtitle ILIKE $1 OR c.name ILIKE $1)
     ORDER BY p.sold_count DESC LIMIT 6`,
    [like],
  );
  const categories = await query(
    `SELECT slug, name, icon FROM categories WHERE visible AND name ILIKE $1 LIMIT 4`,
    [like],
  );
  res.json({ products: products.rows.map(serializeProduct), categories: categories.rows });
});

router.get('/catalog/home', async (_req, res) => {
  const [featured, fresh, best, deal, stats] = await Promise.all([
    query(`SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.visible AND p.featured ORDER BY p.sold_count DESC LIMIT 12`),
    query(`SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.visible AND p.is_new ORDER BY p.created_at DESC LIMIT 12`),
    query(`SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM} WHERE p.visible AND p.bestseller ORDER BY p.sold_count DESC LIMIT 12`),
    query(
      `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM}
       WHERE p.visible AND p.compare_at_cents > p.price_cents
       ORDER BY (p.compare_at_cents - p.price_cents)::numeric / p.compare_at_cents DESC LIMIT 1`,
    ),
    query(`SELECT (SELECT count(*)::int FROM products WHERE visible) AS products,
                  (SELECT count(*)::int FROM categories WHERE visible) AS categories,
                  (SELECT count(*)::int FROM orders) AS orders`),
  ]);

  res.json({
    featured: featured.rows.map(serializeProduct),
    newArrivals: fresh.rows.map(serializeProduct),
    bestsellers: best.rows.map(serializeProduct),
    deal: deal.rows[0] ? serializeProduct(deal.rows[0]) : null,
    stats: stats.rows[0],
  });
});

router.get('/catalog/products/:slug', async (req, res) => {
  const { rows } = await query(
    `SELECT ${PRODUCT_COLUMNS}, p.category_id ${PRODUCT_FROM} WHERE p.slug = $1 AND p.visible`,
    [req.params.slug],
  );
  if (!rows.length) throw ApiError.notFound('المنتج مش موجود');
  const product = rows[0];

  const [reviews, related] = await Promise.all([
    query(
      `SELECT id, author_name, rating, title, body, created_at FROM reviews
       WHERE product_id = $1 AND status = 'published' ORDER BY created_at DESC LIMIT 12`,
      [product.id],
    ),
    query(
      `SELECT ${PRODUCT_COLUMNS} ${PRODUCT_FROM}
       WHERE p.visible AND p.category_id = $1 AND p.id <> $2
       ORDER BY p.sold_count DESC LIMIT 4`,
      [product.category_id, product.id],
    ),
  ]);

  res.json({
    product: serializeProduct(product),
    reviews: reviews.rows.map((row) => ({
      id: Number(row.id),
      author: row.author_name,
      rating: row.rating,
      title: row.title,
      body: row.body,
      createdAt: row.created_at,
    })),
    related: related.rows.map(serializeProduct),
  });
});

router.post('/products/:slug/reviews', requireAuth, async (req, res) => {
  const rating = toInt(req.body?.rating, 0);
  const body = clean(req.body?.body, 1200);
  const title = clean(req.body?.title, 120);
  if (rating < 1 || rating > 5) throw ApiError.badRequest('اختر تقييم من 1 إلى 5');
  if (body.length < 10) throw ApiError.badRequest('اكتب رأيك في سطرين على الأقل');

  const product = await query('SELECT id FROM products WHERE slug = $1 AND visible', [req.params.slug]);
  if (!product.rowCount) throw ApiError.notFound('المنتج مش موجود');

  const existing = await query('SELECT id FROM reviews WHERE product_id = $1 AND user_id = $2', [
    product.rows[0].id,
    req.user.id,
  ]);
  if (existing.rowCount) throw ApiError.conflict('انت قيّمت المنتج ده قبل كده');

  await query(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, body)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [product.rows[0].id, req.user.id, req.user.name || 'عميل', rating, title || null, body],
  );
  await query(
    `UPDATE products p SET
       rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric,1) FROM reviews WHERE product_id = p.id AND status='published'),0),
       rating_count = (SELECT count(*) FROM reviews WHERE product_id = p.id AND status='published')
     WHERE p.id = $1`,
    [product.rows[0].id],
  );
  res.status(201).json({ ok: true });
});

export default router;
