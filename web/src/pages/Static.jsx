import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ProductCard } from '../ui.jsx';
import { useToast } from '../store.jsx';
import { Field, Glyph } from '../ui.jsx';

export function AboutPage() {
  return (
    <div>
      <section className="about-hero">
        <img className="about-hero__photo" src="/img/p/home-1.jpg" alt="منتجات رَفّ للبيت" />
        <div className="wrap about-hero__inner">
          <span className="eyebrow">عن رَفّ</span>
          <h1>رفّ واحد لكل حاجة في البيت</h1>
          <p>إلكترونيات، صوتيات، مطبخ، ديكور، رياضة وعناية — بنختارها قطعة قطعة، ونوصلها لباب البيت.</p>
        </div>
      </section>
      <div className="wrap section">
        <div className="prose-page about-body">
      <div className="stats-row">
        <div><b>132</b><small>منتج</small></div>
        <div><b>12</b><small>قسم</small></div>
        <div><b>2-4</b><small>أيام توصيل</small></div>
        <div><b>14</b><small>يوم استرجاع</small></div>
      </div>
      <h2>إزاي بنختار المنتجات</h2>
      <p>كل منتج بنقيسه على 3 حاجات: جودة تستحمل الاستخدام اليومي، سعر عادل مقارنة بالسوق، وخدمة ما بعد البيع. اللي مش بيعدّي التلاتة مش بيتعرض.</p>
      <h2>الشحن</h2>
      <p>بنشحن من مخزننا في القاهرة لكل المحافظات. الشحن 50 ج.م، ومجاني لأي طلب فوق 800 ج.م. التوصيل عادة 2-4 أيام عمل.</p>
      <h2>الدفع</h2>
      <p>تقدر تدفع عند الاستلام أو بالكارت عبر Paymob. بيانات الكارت مش بتوصلنا أبدًا — بتتدخل على صفحة البنك مباشرة.</p>
        </div>
      </div>
    </div>
  );
}

export function ShippingPage() {
  return (
    <div className="wrap section prose-page">
      <h1>الشحن والاسترجاع</h1>
      <h2>مواعيد الشحن</h2>
      <p>الطلبات اللي بتتوصل قبل 3 العصر بتتشحن نفس اليوم، والباقي تاني يوم. الجمعة والسبت بنجهّز الطلبات بس الشحن بيبدأ الأحد.</p>
      <h2>التكلفة</h2>
      <ul><li>القاهرة والجيزة: 50 ج.م (مجاني فوق 800 ج.م)</li><li>باقي المحافظات: 50 ج.م (مجاني فوق 800 ج.م)</li></ul>
      <h2>الاسترجاع</h2>
      <p>عندك 14 يوم من الاستلام ترجّع أي منتج بحالته الأصلية وبتغليفه. المنتجات الشخصية (مستحضرات العناية المفتوحة) مش بترجع لأسباب صحية.</p>
    </div>
  );
}

export function FaqPage() {
  const items = [
    ['الشحن بياخد قد إيه؟', 'من 2 لـ 4 أيام عمل حسب المحافظة. القاهرة والجيزة غالبًا يومين.'],
    ['أقدر أدفع عند الاستلام؟', 'أيوه، لكل المحافظات. وفي كارت بنكي عبر Paymob.'],
    ['إزاي أرجّع منتج؟', 'ابعتلنا من صفحة اتصل بنا أو على ahmedwal7ed@gmail.com برقم الطلب، وهنبعتلك مندوب يستلمه.'],
    ['في ضمان؟', 'سنة على الإلكترونيات والصوتيات، و14 يوم استرجاع على كل الأقسام.'],
    ['بتوصلوا بره مصر؟', 'حاليًا جوه مصر بس.'],
  ];
  return (
    <div className="wrap section prose-page">
      <h1>أسئلة شائعة</h1>
      {items.map(([question, answer]) => (
        <details key={question} className="faq"><summary>{question}</summary><p>{answer}</p></details>
      ))}
    </div>
  );
}

export function ContactPage() {
  const { push } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', body: '' });
  const submit = async (event) => {
    event.preventDefault();
    try {
      const result = await api('/contact', { method: 'POST', body: form });
      push(result.message);
      setForm({ name: '', email: '', subject: '', body: '' });
    } catch (error) {
      push(error.message, 'warn');
    }
  };
  return (
    <section className="contact-band">
    <div className="wrap contact">
      <div>
        <h1>اتصل بنا</h1>
        <p className="muted">ابعتلنا من الفورم أو على الإيميل، وبنرد في نفس اليوم من 10 الصبح لـ 8 بالليل، السبت للخميس.</p>
        <ul className="contact__list">
          <li><Glyph name="card" size={18} /> <a href="mailto:ahmedwal7ed@gmail.com">ahmedwal7ed@gmail.com</a></li>
          <li><Glyph name="phone" size={18} /> <a href="tel:+201126303082" dir="ltr">011 2630 3082</a></li>
          <li><Glyph name="home" size={18} /> القاهرة، مصر</li>
        </ul>
      </div>
      <form className="panel" onSubmit={submit}>
        <div className="grid-2">
          <Field label="الاسم"><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
          <Field label="البريد"><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        </div>
        <Field label="الموضوع"><input value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} /></Field>
        <Field label="رسالتك"><textarea rows={5} required value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} /></Field>
        <button className="btn btn--primary">ابعت الرسالة</button>
      </form>
    </div>
    </section>
  );
}

export function BridePage() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api('/catalog/products?category=kitchen,home,lighting&perPage=24&sort=popular')
      .then((data) => setProducts(data.products))
      .catch(() => setProducts([]));
  }, []);
  return (
    <div>
      <section className="bride-hero">
        <div className="wrap">
          <span className="eyebrow eyebrow--light">جهاز العروسة</span>
          <h1>جهاز كامل على رفّ واحد</h1>
          <p>أطقم مطبخ، أدوات منزل، وإضاءة — اختار اللي يناسبك أو خد الطقم كامل. توصيل مجاني على طلبات الجهاز فوق ٨٠٠ ج.م.</p>
          <div className="hero__actions">
            <a href="/shop?category=kitchen" className="btn btn--primary">أدوات المطبخ</a>
            <a href="/shop?category=home" className="btn btn--ghost btn--light">أدوات المنزل</a>
          </div>
        </div>
      </section>
      <div className="wrap section">
        <h2>مختارات الجهاز</h2>
        <div className="pgrid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="wrap section" style={{ textAlign: 'center' }}>
      <h1>الصفحة مش موجودة</h1>
      <p className="muted">يمكن اللينك قديم أو فيه غلطة.</p>
      <Link to="/" className="btn btn--primary">رجوع للرئيسية</Link>
    </div>
  );
}
