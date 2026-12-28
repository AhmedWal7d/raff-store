import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api.js';
import { useToast } from '../store.jsx';
import { Glyph, ProductCard, ProductArt, Rail, SectionHead, Stars } from '../ui.jsx';

const TRUST = [
  { icon: 'truck', title: 'توصيل لكل المحافظات', note: 'مجاني فوق 800 ج.م' },
  { icon: 'shield', title: 'دفع آمن', note: 'كارت عبر Paymob أو كاش' },
  { icon: 'refresh', title: 'استرجاع 14 يوم', note: 'من غير أسئلة' },
  { icon: 'card', title: 'ضمان سنة', note: 'على الإلكترونيات' },
];

const HERO_PHOTOS = ['home-1', 'kitchen-2', 'electronics-1', 'lighting-3'];

const HOTSPOTS = [
  { label: 'سماعات لاسلكية', to: '/category/audio', top: '26%', start: '16%' },
  { label: 'إضاءة ولمبات', to: '/category/lighting', top: '52%', start: '34%' },
  { label: 'أدوات مطبخ', to: '/category/kitchen', top: '38%', start: '58%' },
];

const SLIDES = [
  {
    eyebrow: 'متجر مصري · 12 قسم · +120 منتج',
    title: ['كل حاجة ليها', 'رَفّ', 'في مكان واحد'],
    text: 'من الشاحن اللي بتنساه للفازة اللي بتغيّر شكل الأوضة. منتجات مختارة، أسعار واضحة، وتوصيل لباب البيت في 2-4 أيام.',
    primary: { label: 'تسوّق دلوقتي', to: '/shop' },
    secondary: { label: 'شوف العروض', to: '/shop?onSale=true' },
  },
  {
    eyebrow: 'جهاز العروسة',
    title: ['جهاز كامل', 'على رفّ', 'واحد'],
    text: 'أطقم مطبخ وأدوات منزل وقطع ديكور — اختار القطع وحدها، أو خد الطقم كامل بسعر واحد وتوصيل مجاني.',
    primary: { label: 'شوف جهاز العروسة', to: '/bride' },
    secondary: { label: 'أدوات المطبخ', to: '/category/kitchen' },
  },
  {
    eyebrow: 'عروض الأسبوع',
    title: ['خصومات', 'لحد 20%', 'على مختارات'],
    text: 'عروض بتتغير كل أسبوع على الإلكترونيات وأدوات المنزل، والكميات محدودة.',
    primary: { label: 'كل العروض', to: '/shop?onSale=true' },
    secondary: { label: 'الأكثر مبيعًا', to: '/shop?sort=popular' },
  },
];

const TESTIMONIALS = [
  { name: 'سارة م.', city: 'المعادي', text: 'طلبت 3 حاجات وصلوا في يومين والتغليف كان نضيف جدًا. أول مرة أطلب أونلاين وأحس إن في حد بيهتم.', rating: 5 },
  { name: 'أحمد ع.', city: 'سموحة', text: 'الأسعار أحسن من المحلات اللي في المول، ونفس الموديل بالظبط. هطلب تاني أكيد.', rating: 5 },
  { name: 'منة إ.', city: 'مدينة نصر', text: 'خدمة العملاء ردت عليّ في دقايق على الواتساب وساعدتني أختار المقاس.', rating: 4 },
];

const RAILS = [
  { slug: 'kitchen', title: 'الأفضل في المطبخ' },
  { slug: 'electronics', title: 'الأفضل في الإلكترونيات' },
  { slug: 'audio', title: 'الأفضل في الصوتيات' },
  { slug: 'home', title: 'الأفضل في المنزل والديكور' },
  { slug: 'lighting', title: 'الأفضل في الإضاءة' },
  { slug: 'fitness', title: 'الأفضل في الرياضة' },
];

function CategoryRail({ slug, title }) {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    let alive = true;
    api(`/catalog/products?category=${slug}&perPage=8&sort=popular`)
      .then((result) => { if (alive) setProducts(result.products || []); })
      .catch(() => {});
    return () => { alive = false; };
  }, [slug]);
  if (!products.length) return null;
  return (
    <section className="wrap section">
      <SectionHead eyebrow="من رفّ واحد" title={title} action="عرض الكل" href={`/category/${slug}`} />
      <Rail>
        {products.slice(0, 8).map((product) => <ProductCard key={product.id} product={product} compact />)}
      </Rail>
    </section>
  );
}

function Countdown({ endsAt }) {
  const [left, setLeft] = useState(endsAt - Date.now());
  useEffect(() => {
    const timer = setInterval(() => setLeft(endsAt - Date.now()), 1000);
    return () => clearInterval(timer);
  }, [endsAt]);
  const total = Math.max(0, left);
  const hours = String(Math.floor(total / 3600000)).padStart(2, '0');
  const minutes = String(Math.floor((total % 3600000) / 60000)).padStart(2, '0');
  const seconds = String(Math.floor((total % 60000) / 1000)).padStart(2, '0');
  return (
    <div className="countdown">
      {[['ساعة', hours], ['دقيقة', minutes], ['ثانية', seconds]].map(([label, value]) => (
        <span key={label}><b>{value}</b><small>{label}</small></span>
      ))}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const { push } = useToast();
  const [endsAt] = useState(() => Date.now() + 1000 * 60 * 60 * 9);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSlide((index) => (index + 1) % SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let alive = true;
    api('/catalog/home')
      .then((payload) => { if (alive) setData(payload); })
      .catch(async () => {
        try {
          const response = await fetch('/data/home-fallback.json');
          const snapshot = await response.json();
          if (alive) setData(snapshot);
        } catch { /* keep the skeletons */ }
      });
    api('/catalog/categories').then((result) => { if (alive) setCategories(result.categories); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  const subscribe = async (event) => {
    event.preventDefault();
    try {
      const result = await api('/newsletter', { method: 'POST', body: { email } });
      push(result.message);
      setEmail('');
    } catch (error) {
      push(error.message, 'warn');
    }
  };

  const deal = data?.deal;

  return (
    <div className="home">
      <section className="hero">
        <div className="wrap">
          <div className="hero__frame">
            <img className="hero__photo" src={`/img/p/${HERO_PHOTOS[slide]}.jpg`} alt="مجموعة منتجات رَفّ" />
            <div className="hero__hotspots">
              {HOTSPOTS.map((spot) => (
                <Link key={spot.label} to={spot.to} className="hero__hotspot" style={{ top: spot.top, insetInlineStart: spot.start }}>
                  <span className="hero__hotspot-dot">+</span>
                  <em>{spot.label}</em>
                </Link>
              ))}
            </div>
            <div className="hero__panel">
              <span className="hero__kicker">{SLIDES[slide].eyebrow}</span>
              <h1>{SLIDES[slide].title[0]} <span>{SLIDES[slide].title[1]}</span> {SLIDES[slide].title[2]}</h1>
              <p>{SLIDES[slide].text}</p>
              <form className="hero__search" onSubmit={submitSearch}>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="دوّر على منتج، ماركة، أو قسم…"
                  aria-label="بحث في رَفّ"
                />
                <button type="submit">ابحث</button>
              </form>
              <div className="hero__actions">
                <Link to={SLIDES[slide].primary.to} className="btn btn--primary">{SLIDES[slide].primary.label}</Link>
                <Link to={SLIDES[slide].secondary.to} className="btn btn--ghost">{SLIDES[slide].secondary.label}</Link>
              </div>
              <div className="hero__dots">
                {SLIDES.map((entry, index) => (
                  <button key={entry.eyebrow} type="button" className={index === slide ? 'is-active' : ''} onClick={() => setSlide(index)} aria-label={`سلايد ${index + 1}`} />
                ))}
              </div>
              <div className="hero__stats">
                <div><b>{data?.stats?.products ?? 132}</b><small>منتج متاح</small></div>
                <div><b>{data?.stats?.categories ?? 12}</b><small>قسم</small></div>
                <div><b>4.8</b><small>تقييم العملاء</small></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust">
        <div className="wrap trust__grid">
          {TRUST.map((item) => (
            <div key={item.title} className="trust__item">
              <span className="trust__icon"><Glyph name={item.icon} size={22} /></span>
              <div><b>{item.title}</b><small>{item.note}</small></div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="اتفرج على الأقسام" title="تسوّق حسب التصنيف" action="عرض الكل" href="/shop" />
        <div className="catgrid">
          {categories.map((category) => (
            <Link key={category.slug} to={`/category/${category.slug}`} className="catcard" style={{ '--accent': category.accent }}>
              <img className="catcard__img" src={`/img/p/${category.slug}-1.jpg`} alt={category.name} loading="lazy" />
              <div className="catcard__body">
                <b>{category.name}</b>
                <small>{category.productCount} منتج</small>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {deal && (
        <section className="wrap section">
          <SectionHead eyebrow="عروض لفترة محدودة" title="عرض اليوم" action="كل العروض" href="/shop?onSale=true" />
          <div className="deal">
            <div className="deal__art"><ProductArt product={deal} size="deal" label={false} /></div>
            <div className="deal__copy">
              <span className="eyebrow eyebrow--light">ينتهي قريب</span>
              <h2>{deal.name}</h2>
              <p>{deal.subtitle}</p>
              <div className="deal__price">
                <strong>{money(deal.priceCents)}</strong>
                {deal.compareAtCents > deal.priceCents && <s>{money(deal.compareAtCents)}</s>}
              </div>
              <Countdown endsAt={endsAt} />
              <Link to={`/product/${deal.slug}`} className="btn btn--primary">اشترِ العرض</Link>
            </div>
          </div>
        </section>
      )}

      <section className="wrap section">
        <SectionHead eyebrow="مختار ليك" title="الأكثر مبيعًا" action="عرض الكل" href="/shop?sort=popular" />
        {data ? (
          <Rail>{data.bestsellers.slice(0, 12).map((product) => <ProductCard key={product.id} product={product} />)}</Rail>
        ) : (
          <div className="pgrid">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="pcard pcard--skeleton" />)}</div>
        )}
      </section>

      <section className="wrap section">
        <div className="banner">
          <div className="banner__mark"><Glyph name="home" size={30} /></div>
          <div className="banner__copy">
            <h2>رَفّ — كل حاجة ليها مكان</h2>
            <p>أكتر من 130 منتج مختار في 12 قسم، وتوصيل مجاني لأي طلب فوق ٨٠٠ ج.م.</p>
          </div>
          <Link to="/shop" className="btn btn--primary">اتفرج على كل حاجة</Link>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="وصل حديثًا" title="أحدث الإضافات" action="عرض الكل" href="/shop?sort=newest" />
        <Rail>{(data?.newArrivals || []).slice(0, 12).map((product) => <ProductCard key={product.id} product={product} />)}</Rail>
      </section>

      {RAILS.slice(0, 3).map((rail) => <CategoryRail key={rail.slug} slug={rail.slug} title={rail.title} />)}

      <section className="wrap section">
        <div className="midbanner">
          <div className="midbanner__media">
            <img src="/img/p/kitchen-3.jpg" alt="جهاز العروسة من رَفّ" loading="lazy" />
            <span className="chip chip--hot">خصم حتى 20%</span>
          </div>
          <div className="midbanner__copy">
            <span className="eyebrow">جهاز العروسة</span>
            <h2>جهاز كامل على رَفّ واحد</h2>
            <p>أطقم مطبخ وأدوات منزل وقطع ديكور مختارة — خد الطقم كامل بسعر واحد وتوصيل مجاني.</p>
            <div className="midbanner__actions">
              <Link to="/bride" className="btn btn--primary">شوف جهاز العروسة</Link>
              <Link to="/shop?onSale=true" className="btn btn--ghost">كل العروض</Link>
            </div>
          </div>
        </div>
      </section>

      {RAILS.slice(3).map((rail) => <CategoryRail key={rail.slug} slug={rail.slug} title={rail.title} />)}

      <section className="wrap section">
        <SectionHead eyebrow="آراء العملاء" title="بيقولوا إيه عن رَفّ" action="كل التقييمات" href="/shop?rating=4" />
        <div className="quotes">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className="quote">
              <Stars value={item.rating} />
              <blockquote>{item.text}</blockquote>
              <figcaption><b>{item.name}</b><small>{item.city}</small></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="newsletter">
          <div>
            <h2>خد عروض الأسبوع قبل الناس</h2>
            <p>رسالة واحدة كل أسبوع: خصومات، منتجات جديدة، ونصايح شراء. من غير سبام.</p>
          </div>
          <form onSubmit={subscribe}>
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="بريدك الإلكتروني" />
            <button className="btn btn--primary" type="submit">اشترك</button>
          </form>
        </div>
      </section>
    </div>
  );
}
