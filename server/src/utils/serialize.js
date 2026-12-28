export const serializeProduct = (row) => ({
  id: Number(row.id),
  slug: row.slug,
  name: row.name,
  subtitle: row.subtitle,
  description: row.description,
  priceCents: Number(row.price_cents),
  compareAtCents: row.compare_at_cents === null ? null : Number(row.compare_at_cents),
  currency: 'EGP',
  stock: Number(row.stock),
  inStock: Number(row.stock) > 0,
  specs: row.specs || [],
  badge: row.badge,
  featured: row.featured,
  isNew: row.is_new,
  bestseller: row.bestseller,
  visible: row.visible,
  sold: Number(row.sold_count || 0),
  rating: Number(row.rating_avg || 0),
  ratingCount: Number(row.rating_count || 0),
  category: row.category_slug
    ? { slug: row.category_slug, name: row.category_name, icon: row.category_icon, accent: row.category_accent }
    : null,
  brand: row.brand_slug ? { slug: row.brand_slug, name: row.brand_name } : null,
  createdAt: row.created_at,
});

export const PRODUCT_COLUMNS = `
  p.id, p.slug, p.name, p.subtitle, p.description, p.price_cents, p.compare_at_cents, p.stock,
  p.specs, p.badge, p.featured, p.is_new, p.bestseller, p.visible, p.sold_count, p.rating_avg,
  p.rating_count, p.created_at,
  c.slug AS category_slug, c.name AS category_name, c.icon AS category_icon, c.accent AS category_accent,
  b.slug AS brand_slug, b.name AS brand_name
`;

export const PRODUCT_FROM = `
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN brands b ON b.id = p.brand_id
`;

export const serializeOrder = (row, items = []) => ({
  id: Number(row.id),
  reference: row.reference,
  status: row.status,
  paymentMethod: row.payment_method,
  paymentStatus: row.payment_status,
  customer: {
    name: row.customer_name,
    email: row.email,
    phone: row.phone,
    addressLine: row.address_line,
    city: row.city,
    governorate: row.governorate,
  },
  notes: row.notes,
  subtotalCents: Number(row.subtotal_cents),
  shippingCents: Number(row.shipping_cents),
  discountCents: Number(row.discount_cents),
  totalCents: Number(row.total_cents),
  currency: row.currency,
  couponCode: row.coupon_code,
  paidAt: row.paid_at,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  items: items.map((item) => ({
    id: Number(item.id),
    productId: item.product_id ? Number(item.product_id) : null,
    name: item.name,
    slug: item.slug,
    unitPriceCents: Number(item.unit_price_cents),
    quantity: Number(item.quantity),
    lineTotalCents: Number(item.line_total_cents),
  })),
});
