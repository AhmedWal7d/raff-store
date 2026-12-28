import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, money } from '../api.js';
import { Empty, Glyph, ProductCard, SectionHead, Spinner } from '../ui.jsx';

const SORTS = [
  ['featured', 'المميز'],
  ['popular', 'الأكثر مبيعًا'],
  ['newest', 'الأحدث'],
  ['price_asc', 'الأرخص أولًا'],
  ['price_desc', 'الأغلى أولًا'],
  ['rating', 'الأعلى تقييمًا'],
  ['discount', 'أكبر خصم'],
];

let subnavPromise = null;
const loadSubnav = () => {
  if (!subnavPromise) subnavPromise = api('/catalog/subnav').catch(() => ({ groups: [] }));
  return subnavPromise;
};

export default function Shop({ mode }) {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [subnav, setSubnav] = useState([]);

  const query = params.toString();
  const category = mode === 'category' ? slug : params.get('category') || '';

  useEffect(() => {
    api('/catalog/categories').then((result) => setCategories(result.categories)).catch(() => {});
    loadSubnav().then((result) => setSubnav(result.groups || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const search = new URLSearchParams(params);
    if (mode === 'category' && slug) search.set('category', slug);
    api(`/catalog/products?${search.toString()}`)
      .then((result) => setData(result))
      .catch(() => setData({ products: [], total: 0, facets: { brands: [] } }))
      .finally(() => setLoading(false));
  }, [query, slug, mode]);

  const activeCategory = useMemo(
    () => categories.find((entry) => entry.slug === category),
    [categories, category],
  );

  const subParam = params.get('sub') || '';
  const subSlug = subParam.includes(':') ? subParam.split(':')[1] : subParam;
  const subGroup = useMemo(() => subnav.find((group) => group.slug === category) || null, [subnav, category]);
  const activeSub = useMemo(
    () => (subGroup && subSlug ? subGroup.subs.find((sub) => sub.slug === subSlug) : null),
    [subGroup, subSlug],
  );

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined) next.delete(key);
    else next.set(key, value);
    if (key === 'category') next.delete('sub');
    next.delete('page');
    setParams(next, { replace: true });
  };

  const toggleBrand = (brandSlug) => {
    const current = (params.get('brand') || '').split(',').filter(Boolean);
    const next = current.includes(brandSlug) ? current.filter((entry) => entry !== brandSlug) : [...current, brandSlug];
    setParam('brand', next.join(','));
  };

  const brands = (params.get('brand') || '').split(',').filter(Boolean);
  const page = Number(params.get('page') || 1);

  return (
    <div className="wrap shop">
      <nav className="crumbs">
        <Link to="/">الرئيسية</Link><span>/</span>
        {activeCategory ? <b>{activeCategory.name}{activeSub ? ` / ${activeSub.name}` : ''}</b> : <b>{params.get('q') ? `نتائج البحث عن "${params.get('q')}"` : 'كل المنتجات'}</b>}
      </nav>

      <SectionHead
        eyebrow={activeCategory ? `${activeCategory.productCount} منتج` : 'المتجر'}
        title={activeSub && activeCategory ? `${activeCategory.name} · ${activeSub.name}` : activeCategory?.name || (params.get('q') ? `بحث: ${params.get('q')}` : 'كل المنتجات')}
      />

      <div className="shop__layout">
        <aside className={`filters ${filtersOpen ? 'is-open' : ''}`}>
          <div className="filters__group">
            <h4>الأقسام</h4>
            <button className={`filters__link ${!category ? 'is-active' : ''}`} onClick={() => setParam('category', '')}>كل الأقسام</button>
            {categories.map((entry) => (
              <button
                key={entry.slug}
                className={`filters__link ${category === entry.slug ? 'is-active' : ''}`}
                onClick={() => setParam('category', entry.slug)}
              >
                <Glyph name={entry.icon} size={16} /> {entry.name}
                <small>{entry.productCount}</small>
              </button>
            ))}
          </div>

          {subGroup?.subs?.length ? (
            <div className="filters__group">
              <h4>تحت {subGroup.name}</h4>
              <button className={`filters__link ${!subSlug ? 'is-active' : ''}`} onClick={() => setParam('sub', '')}>كل {subGroup.name}</button>
              {subGroup.subs.map((sub) => (
                <button
                  key={sub.slug}
                  className={`filters__link ${subSlug === sub.slug ? 'is-active' : ''}`}
                  onClick={() => setParam('sub', `${category}:${sub.slug}`)}
                >
                  <span>{sub.name}</span>
                  <small>{sub.count}</small>
                </button>
              ))}
            </div>
          ) : null}

          <div className="filters__group">
            <h4>الماركة</h4>
            {(data?.facets?.brands || []).map((brand) => (
              <label key={brand.slug} className="check">
                <input type="checkbox" checked={brands.includes(brand.slug)} onChange={() => toggleBrand(brand.slug)} />
                <span>{brand.name}</span><small>{brand.count}</small>
              </label>
            ))}
          </div>

          <div className="filters__group">
            <h4>السعر</h4>
            <div className="range">
              <input
                type="number" placeholder="من" min="0"
                value={params.get('minPrice') ? Number(params.get('minPrice')) / 1 : ''}
                onChange={(event) => setParam('minPrice', event.target.value)}
              />
              <span>—</span>
              <input
                type="number" placeholder="لـ"
                value={params.get('maxPrice') ? Number(params.get('maxPrice')) : ''}
                onChange={(event) => setParam('maxPrice', event.target.value)}
              />
            </div>
            <small className="muted">الأسعار بالجنيه المصري</small>
          </div>

          <div className="filters__group">
            <h4>خيارات</h4>
            <label className="check">
              <input type="checkbox" checked={params.get('inStock') === 'true'} onChange={(event) => setParam('inStock', event.target.checked ? 'true' : '')} />
              <span>المتوفر بس</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={params.get('onSale') === 'true'} onChange={(event) => setParam('onSale', event.target.checked ? 'true' : '')} />
              <span>عليه خصم</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={params.get('rating') === '4'} onChange={(event) => setParam('rating', event.target.checked ? '4' : '')} />
              <span>4 نجوم وأعلى</span>
            </label>
          </div>
        </aside>

        <section className="shop__main">
          <div className="shop__bar">
            <button className="btn btn--ghost btn--sm filters-toggle" onClick={() => setFiltersOpen((v) => !v)}>الفلاتر</button>
            <span className="muted">{data?.total ?? 0} منتج</span>
            <select value={params.get('sort') || 'featured'} onChange={(event) => setParam('sort', event.target.value)}>
              {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>

          {loading ? (
            <Spinner label="بنجهّز المنتجات…" />
          ) : data?.products?.length ? (
            <>
              <div className="pgrid">
                {data.products.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              {data.pages > 1 && (
                <div className="pager">
                  {Array.from({ length: data.pages }, (_, index) => index + 1).map((number) => (
                    <button
                      key={number}
                      className={number === page ? 'is-active' : ''}
                      onClick={() => setParam('page', String(number))}
                    >
                      {number}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <Empty title="مفيش نتائج" note="جرّب تشيل بعض الفلاتر أو تدوّر بكلمة تانية." action={<button className="btn btn--ghost" onClick={() => setParams(new URLSearchParams())}>مسح الفلاتر</button>} />
          )}
        </section>
      </div>
    </div>
  );
}
