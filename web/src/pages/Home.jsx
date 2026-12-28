import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api.js';
import { useToast } from '../store.jsx';
import { Glyph, ProductCard, ProductArt, SectionHead, Stars } from '../ui.jsx';

const TRUST = [
  { icon: 'truck', title: 'توصيل لكل المحافظات', note: 'مجاني فوق 800 ج.م' },
  { icon: 'shield', title: 'دفع آمن', note: 'كارت عبر Paymob أو كاش' },
  { icon: 'refresh', title: 'استرجاع 14 يوم', note: 'من غير أسئلة' },
  { icon: 'card', title: 'ضمان سنة', note: 'على الإلكترونيات' },
];

const TESTIMONIALS = [
  { name: 'سارة م.', city: 'المعادي', text: 'طلبت 3 حاجات وصلوا في يومين والتغليف كان نضيف جدًا. أول مرة أطلب أونلاين وأحس إن في حد بيهتم.', rating: 5 },
  { name: 'أحمد ع.', city: 'سموحة', text: 'الأسعار أحسن من المحلات اللي في المول، ونفس الموديل بالظبط. هطلب تاني أكيد.', rating: 5 },
  { name: 'منة إ.', city: 'مدينة نصر', text: 'خدمة العملاء ردت عليّ في دقايق على الواتساب وساعدتني أختار المقاس.', rating: 4 },
];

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
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const { push } = useToast();
  const [endsAt] = useState(() => Date.now() + 1000 * 60 * 60 * 9);

  useEffect(() => {
    api('/catalog/home').then(setData).catch(() => {});
    api('/catalog/categories').then((result) => setCategories(result.categories)).catch(() => {});
  }, []);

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
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <span className="eyebrow eyebrow--light">متجر مصري · 12 قسم · +70 منتج</span>
            <h1>كل حاجة ليها <span>رَفّ</span> في مكان واحد</h1>
            <p>من الشاحن اللي بتنساه للفازة اللي بتغيّر شكل الأوضة. منتجات مختارة، أسعار واضحة، وتوصيل لباب البيت في 2-4 أيام.</p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn--primary">تسوّق دلوقتي</Link>
              <Link to="/shop?onSale=true" className="btn btn--ghost btn--light">شوف العروض</Link>
            </div>
            <div className="hero__stats">
              <div><b>{data?.stats?.products ?? 72}</b><small>منتج متاح</small></div>
              <div><b>{data?.stats?.categories ?? 12}</b><small>قسم</small></div>
              <div><b>4.8</b><small>تقييم العملاء</small></div>
            </div>
          </div>
          <div className="hero__visual">
            <div className="hero__card hero__card--a">
              <ProductArt product={data?.featured?.[0]} size="hero" />
              <div className="hero__cardbody">
                <strong>{data?.featured?.[0]?.name || 'منتجات مختارة'}</strong>
                <span>{money(data?.featured?.[0]?.priceCents || 129000)}</span>
              </div>
            </div>
            <div className="hero__card hero__card--b">
              <ProductArt product={data?.newArrivals?.[1]} size="hero" />
            </div>
            <div className="hero__card hero__card--c">
              <ProductArt product={data?.bestsellers?.[2]} size="hero" />
            </div>
            <div className="hero__float">
              <Glyph name="truck" size={18} />
              <div><b>توصيل مجاني</b><small>فوق 800 ج.م</small></div>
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
        <SectionHead eyebrow="مختار ليك" title="الأكثر مبيعًا" action="شوف الكل" href="/shop?sort=popular" />
        <div className="pgrid">
          {(data?.bestsellers || []).slice(0, 8).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="اتفرج على الأقسام" title="اختار رفّك" action="كل المنتجات" href="/shop" />
        <div className="catgrid">
          {categories.map((category) => (
            <Link key={category.slug} to={`/category/${category.slug}`} className="catcard" style={{ '--accent': category.accent }}>
              <span className="catcard__icon"><Glyph name={category.icon} size={26} /></span>
              <b>{category.name}</b>
              <small>{category.productCount} منتج</small>
              <span className="catcard__arrow">←</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="الأكثر بحثًا" title="الناس بتدوّر على إيه" />
        <div className="chips">
          {['سماعات لاسلكية', 'لمبة ذكية', 'شنطة ظهر', 'طقم مطبخ', 'ساعة رياضية', 'سيروم', 'مكبر صوت', 'لعبة أطفال'].map((term) => (
            <Link key={term} to={`/search?q=${encodeURIComponent(term)}`}>{term}</Link>
          ))}
        </div>
      </section>

      {deal && (
        <section className="wrap section">
          <div className="deal">
            <div className="deal__art"><ProductArt product={deal} size="deal" label={false} /></div>
            <div className="deal__copy">
              <span className="eyebrow eyebrow--light">عرض اليوم</span>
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
        <SectionHead eyebrow="وصل حديثًا" title="أحدث الإضافات" action="شوف الكل" href="/shop?sort=newest" />
        <div className="rail">
          {(data?.newArrivals || []).map((product) => <ProductCard key={product.id} product={product} compact />)}
        </div>
      </section>

      <section className="band">
        <div className="wrap band__grid">
          <div>
            <span className="eyebrow eyebrow--light">من نحن</span>
            <h2>بنختار الحاجة قبل ما نعرضها</h2>
            <p>رَفّ بدأ من فكرة بسيطة: إن الشراء أونلاين في مصر يستاهل تجربة أنضف. كل منتج بنجيبه بنجرّبه، بنقارن سعره بالسوق، وبنكتب مواصفاته بصراحة — من غير مبالغة ولا حاجات مش موجودة.</p>
            <div className="band__points">
              <span><Glyph name="shield" size={18} /> ضمان حقيقي على كل قطعة</span>
              <span><Glyph name="truck" size={18} /> مخزون فعلي في القاهرة</span>
              <span><Glyph name="refresh" size={18} /> استرجاع سهل خلال 14 يوم</span>
            </div>
          </div>
          <div className="band__numbers">
            <div><b>+70</b><small>منتج مختار</small></div>
            <div><b>12</b><small>قسم رئيسي</small></div>
            <div><b>2-4</b><small>أيام توصيل</small></div>
            <div><b>4.8/5</b><small>متوسط التقييم</small></div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <SectionHead eyebrow="آراء العملاء" title="بيقولوا إيه عن رَفّ" />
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
