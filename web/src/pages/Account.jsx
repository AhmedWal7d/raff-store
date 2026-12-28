import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money, shortDate } from '../api.js';
import { useAuth, useToast } from '../store.jsx';
import { Empty, Field, ProductCard, Spinner } from '../ui.jsx';

const STATUS = {
  pending: 'قيد المراجعة', paid: 'مدفوع', processing: 'بيتجهّز', shipped: 'اتشحن', delivered: 'اتسلّم', cancelled: 'ملغي',
};

export function LoginPage() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      push(`أهلًا بيك ${user.name}`);
      navigate(user.role === 'admin' ? '/admin' : '/account');
    } catch (error) {
      push(error.message, 'warn');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap section auth">
      <form className="panel auth__card" onSubmit={submit}>
        <h1>تسجيل الدخول</h1>
        <p className="muted">ادخل عشان تتابع طلباتك وتحفظ مفضلتك.</p>
        <Field label="البريد الإلكتروني"><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <Field label="الباسورد"><input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? '…' : 'دخول'}</button>
        <p className="muted">معندكش حساب؟ <Link to="/register">اعمل حساب جديد</Link></p>
      </form>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await register(form);
      push('تم إنشاء الحساب');
      navigate('/account');
    } catch (error) {
      push(error.message, 'warn');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap section auth">
      <form className="panel auth__card" onSubmit={submit}>
        <h1>حساب جديد</h1>
        <Field label="الاسم"><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="البريد الإلكتروني"><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <Field label="الموبايل"><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="01xxxxxxxxx" /></Field>
        <Field label="الباسورد" hint="8 حروف على الأقل"><input type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? '…' : 'إنشاء الحساب'}</button>
        <p className="muted">عندك حساب؟ <Link to="/login">ادخل</Link></p>
      </form>
    </div>
  );
}

export function AccountPage() {
  const { user, ready } = useAuth();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (!user) return;
    api('/orders').then((data) => setOrders(data.orders)).catch(() => setOrders([]));
  }, [user]);

  if (ready && !user) return <div className="wrap section"><Empty title="سجّل الدخول" note="محتاجين حسابك عشان نعرض طلباتك." action={<Link to="/login" className="btn btn--primary">دخول</Link>} /></div>;
  if (!orders) return <div className="wrap section"><Spinner /></div>;

  return (
    <div className="wrap section">
      <div className="account-head">
        <div>
          <h1>أهلًا {user.name}</h1>
          <p className="muted">{user.email} {user.phone ? `· ${user.phone}` : ''}</p>
        </div>
        {user.role === 'admin' && <Link to="/admin" className="btn btn--ghost">لوحة التحكم</Link>}
      </div>

      <h2 className="sub">طلباتي</h2>
      {orders.length === 0 ? (
        <Empty title="مفيش طلبات لسه" note="أول ما تطلب حاجة هتلاقيها هنا." action={<Link to="/shop" className="btn btn--primary">ابدأ التسوق</Link>} />
      ) : (
        <div className="orders">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <header>
                <div><b>{order.reference}</b><small>{shortDate(order.createdAt)}</small></div>
                <span className={`status status--${order.status}`}>{STATUS[order.status] || order.status}</span>
              </header>
              <ul>
                {order.items.map((item) => <li key={item.id}><span>{item.name} × {item.quantity}</span><b>{money(item.lineTotalCents)}</b></li>)}
              </ul>
              <footer>
                <span>{order.paymentMethod === 'card' ? 'كارت' : 'عند الاستلام'} · {order.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</span>
                <b>{money(order.totalCents)}</b>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState(null);

  useEffect(() => {
    if (!user) return;
    api('/wishlist').then((data) => setProducts(data.products)).catch(() => setProducts([]));
  }, [user]);

  if (!user) return <div className="wrap section"><Empty title="المفضلة لحسابك" note="سجّل الدخول عشان نحفظ اللي عجبك." action={<Link to="/login" className="btn btn--primary">دخول</Link>} /></div>;
  if (!products) return <div className="wrap section"><Spinner /></div>;

  return (
    <div className="wrap section">
      <h1>المفضلة</h1>
      {products.length === 0 ? <Empty title="مفيش حاجة في المفضلة" action={<Link to="/shop" className="btn btn--primary">تسوّق</Link>} /> : (
        <div className="pgrid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      )}
    </div>
  );
}

export function TrackPage() {
  const [ref, setRef] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const { push } = useToast();

  const lookup = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const data = await api(`/orders/${ref.trim().toUpperCase()}`);
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
      setOrder(null);
    }
  };

  return (
    <div className="wrap section">
      <h1>تتبع طلب</h1>
      <form className="panel track" onSubmit={lookup}>
        <Field label="رقم الطلب"><input value={ref} onChange={(event) => setRef(event.target.value)} placeholder="RF-XXXXXXX" /></Field>
        <button className="btn btn--primary">اعرض الحالة</button>
      </form>
      {error && <p className="warn-text">{error}</p>}
      {order && (
        <div className="panel">
          <div className="row"><span>الطلب</span><b>{order.reference}</b></div>
          <div className="row"><span>الحالة</span><b>{STATUS[order.status] || order.status}</b></div>
          <div className="row"><span>الإجمالي</span><b>{money(order.totalCents)}</b></div>
        </div>
      )}
    </div>
  );
}
