import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, discountPercent, money, subscribeLoading } from './api.js';
import { useCart } from './store.jsx';

export const GLYPHS = {
  chip: 'M8 8h8v8H8zM12 3v5M12 16v5M3 12h5M16 12h5',
  audio: 'M4 14v-2a8 8 0 0116 0v2M4 14a2 2 0 012 2v2a2 2 0 01-4 0v-2a2 2 0 012-2zM20 14a2 2 0 012 2v2a2 2 0 01-4 0v-2a2 2 0 012-2z',
  watch: 'M12 7a5 5 0 100 10 5 5 0 000-10zM9 7l.5-3h5l.5 3M9 17l.5 3h5l.5-3',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-3 11v2h6v-2a6 6 0 00-3-11z',
  pot: 'M4 9h16v6a5 5 0 01-5 5H9a5 5 0 01-5-5V9zM2 9h20M9 6V4M15 6V4',
  home: 'M4 11l8-7 8 7v9a1 1 0 01-1 1h-5v-6H10v6H5a1 1 0 01-1-1v-9z',
  bag: 'M6 8h12l1 12H5L6 8zM9 8V6a3 3 0 016 0v2',
  dumbbell: 'M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6zM19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z',
  pen: 'M4 20l4-1 10-10a2 2 0 10-3-3L5 16l-1 4zM14 7l3 3',
  teddy: 'M7 9a2 2 0 100-4 2 2 0 000 4zM17 9a2 2 0 100-4 2 2 0 000 4zM12 20a6 6 0 006-6v-1a6 6 0 10-12 0v1a6 6 0 006 6zM10 13h.01M14 13h.01',
  paw: 'M8 8a2 2 0 100-4 2 2 0 000 4zM16 8a2 2 0 100-4 2 2 0 000 4zM5 13a2 2 0 100-4 2 2 0 000 4zM19 13a2 2 0 100-4 2 2 0 000 4zM12 21c3 0 5-2 5-4s-2-3-5-3-5 1-5 3 2 4 5 4z',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4V8zM4 8l8 4 8-4M12 12v8',
  truck: 'M3 7h10v8H3zM13 10h4l3 3v2h-7zM7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4',
  refresh: 'M4 12a8 8 0 0113-6M20 12a8 8 0 01-13 6M17 3v3h-3M7 21v-3h3',
  card: 'M3 7h18v10H3zM3 11h18M6 15h4',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16.6 16.6L21 21',
  chev: 'M6 9l6 6 6-6',
  up: 'M12 19V5M6 11l6-6 6 6',
  phone: 'M6 3h3l2 5-2.5 1.6a12 12 0 006 6L16 13l5 2v3a2 2 0 01-2 2A16 16 0 014 6a2 2 0 012-3z',
};

export function Glyph({ name = 'box', size = 24, stroke = 1.7, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={GLYPHS[name] || GLYPHS.box} />
    </svg>
  );
}

export function photoSrc(product, index = 0) {
  const slug = product?.category?.slug || 'home';
  const base = ((Number(product?.id || 1) * 3) % 8) + 1;
  const variant = ((base - 1 + index) % 8) + 1;
  return `/img/p/${slug}-${variant}.jpg`;
}

export function ProductArt({ product, size = 'card', label = false }) {
  const src = photoSrc(product, 0);
  return (
    <div className={`art art--${size}`}>
      <img src={src} alt={product?.name || 'صورة المنتج'} loading="lazy" decoding="async" onError={(event) => { const node = event.currentTarget; if (node.dataset.fallback) return; node.dataset.fallback = '1'; node.src = '/img/p/home-1.jpg'; }} />
      {label && product?.brand?.name ? <span className="art__tag">{product.brand.name}</span> : null}
    </div>
  );
}

export function Stars({ value = 0, count, compact = false }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={`stars ${compact ? 'stars--compact' : ''}`} title={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rounded ? 'on' : star - 0.5 === rounded ? 'half' : ''}>★</span>
      ))}
      {count !== undefined && <em>({count})</em>}
    </span>
  );
}

const SWATCHES = ['#1F2937', '#8B5E3C', '#B9C3CE', '#0F6B5A'];

export function Rail({ children, className = '' }) {
  const ref = useRef(null);
  const nudge = (direction) => () => {
    const node = ref.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.85, behavior: 'smooth' });
  };
  return (
    <div className="railwrap">
      <button type="button" className="railarrow railarrow--start" onClick={nudge(1)} aria-label="اسحب لليمين">‹</button>
      <div className={`rail rail--cards ${className}`} ref={ref}>{children}</div>
      <button type="button" className="railarrow railarrow--end" onClick={nudge(-1)} aria-label="اسحب للشمال">›</button>
    </div>
  );
}

export function ProductCard({ product, compact = false }) {
  const { add } = useCart();
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [hover, setHover] = useState(false);
  const [saved, setSaved] = useState(false);
  const off = discountPercent(product.priceCents, product.compareAtCents);
  const shots = [0, 1, 2, 3];
  const step = (direction) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    setSlide((index) => (index + direction + shots.length) % shots.length);
  };
  const wish = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const token = localStorage.getItem('raff.token');
    if (!token) {
      navigate('/login');
      return;
    }
    const next = !saved;
    setSaved(next);
    try {
      await api(`/wishlist/${product.id}`, { method: next ? 'POST' : 'DELETE' });
    } catch {
      setSaved(!next);
    }
  };
  const swatches = [0, 1, 2].map((index) => SWATCHES[(Number(product.id || 1) + index) % SWATCHES.length]);
  return (
    <article
      className={`pcard ${compact ? 'pcard--compact' : ''} ${hover ? 'is-hover' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="pcard__mediawrap">
        <Link to={`/product/${product.slug}`} className="pcard__media">
          <div className="pcard__shots">
            {shots.map((index) => (
              <img
                key={index}
                className={`pcard__shot ${index === slide ? 'is-active' : ''}`}
                src={photoSrc(product, index)}
                alt={product.name}
                onError={(event) => { const node = event.currentTarget; if (node.dataset.fallback) return; node.dataset.fallback = '1'; node.src = '/img/p/home-1.jpg'; }}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
          <span className="pcard__badges">
            {off > 0 && <span className="chip chip--hot">خصم {off}%</span>}
            {!off && product.isNew && <span className="chip chip--new">جديد</span>}
            {!product.inStock && <span className="chip chip--out">خلص</span>}
          </span>
          <span className="pcard__swatchrow">
            {swatches.map((color, index) => <i key={index} style={{ background: color }} />)}
            <em>+{3 + (Number(product.id || 1) % 4)}</em>
          </span>
          <span className="pcard__count" dir="ltr">{slide + 1}/{shots.length}</span>
          <span className="pcard__arrows">
            <button type="button" className="pcard__arrow" onClick={step(-1)} aria-label="الصورة السابقة">‹</button>
            <button type="button" className="pcard__arrow" onClick={step(1)} aria-label="الصورة التالية">›</button>
          </span>
        </Link>
        <button type="button" className={`pcard__wish ${saved ? 'is-on' : ''}`} onClick={wish} aria-label="أضف للمفضلة">
          {saved ? '♥' : '♡'}
        </button>
      </div>
      <div className="pcard__body">
        <Link to={`/product/${product.slug}`} className="pcard__name">{product.name}</Link>
        <div className="pcard__rating">
          <Stars value={product.rating} compact />
          <em>({product.ratingCount || 0})</em>
        </div>
        <div className="pcard__buy">
          <div className="price">
            <strong>{money(product.priceCents)}</strong>
            {product.compareAtCents > product.priceCents && <s>{money(product.compareAtCents)}</s>}
          </div>
          <button className="pcard__cartbtn" type="button" onClick={() => add(product)} disabled={!product.inStock} aria-label="أضف للسلة">
            <Glyph name="bag" size={17} />
          </button>
        </div>
      </div>
    </article>
  );
}

export function SectionHead({ eyebrow, title, action, href }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {action && href && <Link className="link-arrow" to={href}>{action} ←</Link>}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Spinner({ label = 'بنجهّز الصفحة…' }) {
  return (
    <div className="spinner" role="status" aria-live="polite">
      <span className="spinner__dots"><i /><i /><i /></span>
      <em>{label}</em>
    </div>
  );
}

export function SkeletonRail({ count = 6 }) {
  return (
    <div className="rail rail--cards">
      {Array.from({ length: count }).map((_, index) => <div key={index} className="pcard pcard--skeleton" />)}
    </div>
  );
}

// One thin bar at the top of the page for anything loading, so a slow fetch never
// looks like a broken page.
export function TopProgress() {
  const [active, setActive] = useState(false);
  useEffect(() => subscribeLoading((count) => setActive(count > 0)), []);
  return <div className={`topbar ${active ? 'is-on' : ''}`} aria-hidden="true"><span /></div>;
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button
      type="button"
      className={`totop ${show ? 'is-on' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="رجوع لفوق"
      tabIndex={show ? 0 : -1}
    >
      <Glyph name="up" size={19} />
    </button>
  );
}

export function Empty({ title, note, action }) {
  return (
    <div className="empty">
      <Glyph name="box" size={42} />
      <h3>{title}</h3>
      {note && <p>{note}</p>}
      {action}
    </div>
  );
}
