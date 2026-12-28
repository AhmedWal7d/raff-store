import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { pool, query, withTransaction } from './pool.js';
import { categories, brands, products, reviewAuthors, reviewBodies } from '../data/catalogue.js';

const reviewCount = (index) => 2 + ((index * 7) % 3);
const reviewRating = (productIndex, reviewIndex) => {
  const seed = (productIndex * 13 + reviewIndex * 5) % 10;
  if (seed < 5) return 5;
  if (seed < 8) return 4;
  return 3;
};

export async function seed({ log = console.log } = {}) {
  await withTransaction(async (client) => {
    for (const [index, category] of categories.entries()) {
      await client.query(
        `INSERT INTO categories (slug, name, tagline, icon, accent, sort)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, tagline = EXCLUDED.tagline,
           icon = EXCLUDED.icon, accent = EXCLUDED.accent, sort = EXCLUDED.sort`,
        [category.slug, category.name, category.tagline, category.icon, category.accent, index],
      );
    }

    for (const brand of brands) {
      await client.query(
        `INSERT INTO brands (slug, name) VALUES ($1,$2)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name`,
        [brand.slug, brand.name],
      );
    }

    const categoryRows = await client.query('SELECT id, slug, name FROM categories');
    const categoryMap = new Map(categoryRows.rows.map((row) => [row.slug, row]));
    const brandRows = await client.query('SELECT id, slug, name FROM brands');
    const brandMap = new Map(brandRows.rows.map((row) => [row.slug, row]));

    for (const [index, product] of products.entries()) {
      const category = categoryMap.get(product.cat);
      const brand = brandMap.get(product.brand);
      if (!category || !brand) continue;
      const blurb = categories.find((entry) => entry.slug === product.cat)?.blurb || '';
      const description = `${product.sub}. ${blurb}`;
      const specs = product.specs
        ? [...product.specs, ['الضمان', '12 شهر'], ['التوصيل', '2 إلى 4 أيام عمل']]
        : [
            ['الماركة', brand.name],
            ['القسم', category.name],
            ['الضمان', '12 شهر'],
            ['التوصيل', '2 إلى 4 أيام عمل'],
          ];
      await client.query(
        `INSERT INTO products
           (slug, name, subtitle, description, category_id, brand_id, price_cents, compare_at_cents,
            stock, specs, badge, featured, is_new, bestseller, sold_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15)
         ON CONFLICT (slug) DO NOTHING`,
        [
          product.slug,
          product.name,
          product.sub,
          description,
          category.id,
          brand.id,
          Math.round(product.price * 100),
          product.was ? Math.round(product.was * 100) : null,
          product.stock,
          JSON.stringify(specs),
          product.badge || null,
          Boolean(product.f),
          Boolean(product.n),
          Boolean(product.b),
          40 + ((index * 37) % 260),
        ],
      );
    }

    const productRows = await client.query('SELECT id, slug FROM products ORDER BY id');
    const reviewed = new Set(
      (await client.query('SELECT DISTINCT product_id FROM reviews')).rows.map((row) => Number(row.product_id)),
    );
    for (const [index, product] of productRows.rows.entries()) {
      if (reviewed.has(Number(product.id))) continue;
      const count = reviewCount(index);
      for (let i = 0; i < count; i += 1) {
        await client.query(
          `INSERT INTO reviews (product_id, author_name, rating, title, body, created_at)
           VALUES ($1,$2,$3,$4,$5, now() - ($6 || ' days')::interval)`,
          [
            product.id,
            reviewAuthors[(index + i * 3) % reviewAuthors.length],
            reviewRating(index, i),
            i === 0 ? 'تجربة شراء مريحة' : null,
            reviewBodies[(index + i * 2) % reviewBodies.length],
            String(3 + ((index * 5 + i * 11) % 60)),
          ],
        );
      }
    }

    await client.query(`
      UPDATE products p SET
        rating_avg = COALESCE(stats.avg_rating, 0),
        rating_count = COALESCE(stats.total, 0)
      FROM (
        SELECT product_id, ROUND(AVG(rating)::numeric, 1) AS avg_rating, COUNT(*)::int AS total
        FROM reviews WHERE status = 'published' GROUP BY product_id
      ) AS stats
      WHERE p.id = stats.product_id
    `);

    const coupons = [
      ['RAF10', 'percent', 10, 0, null],
      ['WELCOME50', 'fixed', 5000, 50000, null],
      ['RAF20', 'percent', 20, 150000, 200],
    ];
    for (const [code, kind, value, min, maxUses] of coupons) {
      await client.query(
        `INSERT INTO coupons (code, kind, value, min_subtotal_cents, max_uses)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (code) DO NOTHING`,
        [code, kind, value, min, maxUses],
      );
    }

    if (config.admin.password) {
      const existing = await client.query('SELECT id FROM users WHERE email = $1', [config.admin.email]);
      if (existing.rowCount === 0) {
        const hash = await bcrypt.hash(config.admin.password, 10);
        await client.query(
          `INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,'admin')`,
          [config.admin.email, hash, config.admin.name],
        );
        log(`[seed] admin created: ${config.admin.email}`);
      }
    }

    const demo = await client.query('SELECT id FROM users WHERE email = $1', ['menna@raff.store']);
    if (demo.rowCount === 0) {
      const hash = await bcrypt.hash('Raff@2026', 10);
      await client.query(
        `INSERT INTO users (email, password_hash, name, phone, role)
         VALUES ($1,$2,$3,$4,'customer')`,
        ['menna@raff.store', hash, 'منة إبراهيم', '01001234567'],
      );
    }
  });

  const { rows } = await query('SELECT count(*)::int AS products FROM products');
  log(`[seed] catalogue ready: ${rows[0].products} products`);
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seed()
    .then(() => pool.end())
    .catch((err) => {
      console.error('[seed] failed:', err.message);
      process.exit(1);
    });
}
