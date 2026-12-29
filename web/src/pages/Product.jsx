import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, discountPercent, money, shortDate } from '../api.js';
import { useAuth, useCart, useToast } from '../store.jsx';
import { Glyph, ProductArt, ProductCard, SectionHead, Spinner, Stars } from '../ui.jsx';

export default function Product() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState('desc');
  const [form, setForm] = useState({ rating: 5, title: '', body: '' });
  const { add } = useCart();
  const { user } = useAuth();
  const { push } = useToast();

  const load = () => {
    setLoading(true);
    api(`/catalog/products/${slug}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };
  useEffect(load, [slug]);
  useEffect(() => setQuantity(1), [slug]);

  const wishlist = async () => {
    if (!user) return push('سجّل الدخول الأول عشان تضيف للمفضلة', 'warn');
    try {
      await api(`/wishlist/${data.product.id}`, { method: 'POST' });
      push('تمت الإضافة للمفضلة');
    } catch (error) {
      push(error.message, 'warn');
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    try {
      await api(`/products/${slug}/reviews`, { method: 'POST', body: form });
      push('شكرًا، تقييمك اتنشر');
      setForm({ rating: 5, title: '', body: '' });
      load();
    } catch (error) {
      push(error.message, 'warn');
    }
  };

  if (loading) return <div className="wrap section"><Spinner /></div>;
  if (!data) return <div className="wrap section"><h2>المنتج مش موجود</h2><Link to="/shop" className="btn btn--ghost">رجوع للمتجر</Link></div>;

  const { product, reviews, related } = data;
  const off = discountPercent(product.priceCents, product.compareAtCents);

  return (
    <div className="wrap product-page">
      <nav className="crumbs">
        <Link to="/">الرئيسية</Link><span>/</span>
        <Link to={`/category/${product.category.slug}`}>{product.category.name}</Link><span>/</span>
        <b>{product.name}</b>
      </nav>

      <div className="pdp">
        <div className="pdp__media">
          <ProductArt product={product} size="pdp" />
          <div className="pdp__thumbs">
            {[0, 1, 2].map((index) => (
              <ProductArt key={index} product={{ ...product, id: product.id + index * 7 }} size="thumb" label={false} />
            ))}
          </div>
        </div>

        <div className="pdp__info">
          <div className="pdp__meta">
            <Link to={`/category/${product.category.slug}`} className="chip chip--cat">{product.category.name}</Link>
            {product.brand && <span className="muted">ماركة {product.brand.name}</span>}
          </div>
          <h1>{product.name}</h1>
          <p className="pdp__sub">{product.subtitle}</p>
          <div className="pdp__rating">
            <Stars value={product.rating} count={product.ratingCount} />
            <span className="muted">· اتباع {product.sold} مرة</span>
          </div>

          <div className="pdp__price">
            <strong>{money(product.priceCents)}</strong>
            {product.compareAtCents > product.priceCents && (
              <>
                <s>{money(product.compareAtCents)}</s>
                <span className="chip chip--hot">وفّر {off}%</span>
              </>
            )}
          </div>

          <div className={`stock ${product.inStock ? 'stock--ok' : 'stock--out'}`}>
            <Glyph name={product.inStock ? 'shield' : 'box'} size={16} />
            {product.inStock ? `متاح · ${product.stock} قطعة في المخزون` : 'خلص من المخزون حاليًا'}
          </div>

          <div className="pdp__buy">
            <div className="qty qty--lg">
              <button onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((value) => Math.min(product.stock || 1, value + 1))}>+</button>
            </div>
            <button className="btn btn--primary btn--lg" disabled={!product.inStock} onClick={() => add(product, quantity)}>
              أضف للسلة
            </button>
            <button className="btn btn--ghost" onClick={wishlist}><Glyph name="sparkle" size={18} /></button>
          </div>

          <ul className="pdp__perks">
            <li><Glyph name="truck" size={16} /> توصيل 2-4 أيام · مجاني فوق {money(80000)}</li>
            <li><Glyph name="card" size={16} /> دفع بالكارت أو عند الاستلام</li>
            <li><Glyph name="refresh" size={16} /> استرجاع خلال 14 يوم</li>
          </ul>
        </div>
      </div>

      <div className="tabs">
        <div className="tabs__head">
          {[['desc', 'الوصف'], ['specs', 'المواصفات'], ['reviews', `التقييمات (${reviews.length})`]].map(([key, label]) => (
            <button key={key} className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>
        <div className="tabs__body">
          {tab === 'desc' && (
            <div className="prose">
              <p>{product.subtitle}</p>
              <p className="muted">{product.description?.startsWith(`${product.subtitle}. `)
                ? product.description.slice(product.subtitle.length + 2)
                : product.description}</p>
              <ul>
                <li>منتج أصلي بضمان سنة من رَفّ.</li>
                <li>بيتشحن من مخزننا في القاهرة خلال 24 ساعة من تأكيد الطلب.</li>
                <li>لو مش عاجبك، استرجاع كامل خلال 14 يوم بشرط السلامة.</li>
              </ul>
            </div>
          )}
          {tab === 'specs' && (
            <table className="specs">
              <tbody>
                {(product.specs || []).map(([key, value]) => (
                  <tr key={key}><th>{key}</th><td>{value}</td></tr>
                ))}
                <tr><th>القسم</th><td>{product.category.name}</td></tr>
                {product.brand && <tr><th>الماركة</th><td>{product.brand.name}</td></tr>}
              </tbody>
            </table>
          )}
          {tab === 'reviews' && (
            <div className="reviews">
              {reviews.length === 0 && <p className="muted">مفيش تقييمات لسه. كن أول واحد يقيّم المنتج.</p>}
              {reviews.map((review) => (
                <article key={review.id} className="review">
                  <header>
                    <b>{review.author}</b>
                    <Stars value={review.rating} compact />
                    <small>{shortDate(review.createdAt)}</small>
                  </header>
                  {review.title && <h4>{review.title}</h4>}
                  <p>{review.body}</p>
                </article>
              ))}
              {user ? (
                <form className="review-form" onSubmit={submitReview}>
                  <h4>اكتب تقييمك</h4>
                  <div className="stars-input">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" className={star <= form.rating ? 'on' : ''} onClick={() => setForm({ ...form, rating: star })}>★</button>
                    ))}
                  </div>
                  <input placeholder="عنوان التقييم (اختياري)" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
                  <textarea rows={3} placeholder="قولنا تجربتك مع المنتج" value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} />
                  <button className="btn btn--primary" type="submit">انشر التقييم</button>
                </form>
              ) : (
                <p className="muted"><Link to="/login">سجّل الدخول</Link> عشان تكتب تقييم.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <SectionHead eyebrow="ممكن يعجبك" title="من نفس القسم" />
          <div className="pgrid">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
