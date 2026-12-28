import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, shortDate } from '../api.js';
import { useAuth, useToast } from '../store.jsx';
import { Empty, Field, Glyph, Spinner } from '../ui.jsx';

const TABS = [['dash', 'نظرة عامة'], ['products', 'المنتجات'], ['orders', 'الطلبات'], ['coupons', 'الكوبونات']];
const STATUS = { pending: 'قيد المراجعة', paid: 'مدفوع', processing: 'بيتجهّز', shipped: 'اتشحن', delivered: 'اتسلّم', cancelled: 'ملغي' };

export default function Admin() {
  const { user, ready, login } = useAuth();
  const { push } = useToast();
  const [tab, setTab] = useState('dash');
  const [creds, setCreds] = useState({ email: 'admin@raff.store', password: '' });
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [search, setSearch] = useState('');

  const loadAll = async () => {
    const [statsData, productsData, ordersData, couponsData] = await Promise.all([
      api('/admin/stats').catch(() => null),
      api('/admin/products').catch(() => ({ products: [] })),
      api('/admin/orders').catch(() => ({ orders: [] })),
      api('/admin/coupons').catch(() => ({ coupons: [] })),
    ]);
    setStats(statsData);
    setProducts(productsData.products);
    setOrders(ordersData.orders);
    setCoupons(couponsData.coupons);
  };

  useEffect(() => {
    if (user?.role === 'admin') loadAll();
  }, [user]);

  if (!ready) return <div className="wrap section"><Spinner /></div>;

  if (!user || user.role !== 'admin') {
    return (
      <div className="admin-gate">
        <form
          className="panel auth__card"
          onSubmit={async (event) => {
            event.preventDefault();
            try {
              const account = await login(creds.email, creds.password);
              if (account.role !== 'admin') push('الحساب ده مش حساب مشرف', 'warn');
            } catch (error) {
              push(error.message, 'warn');
            }
          }}
        >
          <h1>لوحة تحكم رَفّ</h1>
          <p className="muted">الدخول للمشرفين بس.</p>
          <Field label="البريد"><input value={creds.email} onChange={(event) => setCreds({ ...creds, email: event.target.value })} /></Field>
          <Field label="الباسورد"><input type="password" value={creds.password} onChange={(event) => setCreds({ ...creds, password: event.target.value })} /></Field>
          <button className="btn btn--primary btn--block">دخول</button>
          <Link to="/" className="muted">رجوع للمتجر</Link>
        </form>
      </div>
    );
  }

  const setStatus = async (orderId, status) => {
    const result = await api(`/admin/orders/${orderId}`, { method: 'PATCH', body: { status } });
    setOrders((list) => list.map((order) => (order.id === result.order.id ? result.order : order)));
    push('تم تحديث حالة الطلب');
  };

  const patchProduct = async (product, patch) => {
    const result = await api(`/admin/products/${product.id}`, { method: 'PATCH', body: patch });
    setProducts((list) => list.map((entry) => (entry.id === result.product.id ? result.product : entry)));
    push('تم الحفظ');
  };

  const filtered = products.filter((product) => product.name.includes(search) || product.slug.includes(search));

  return (
    <div className="admin">
      <aside className="admin__side">
        <Link to="/" className="logo logo--light"><span className="logo__mark"><Glyph name="home" size={20} /></span><span className="logo__text">رَفّ<em>admin</em></span></Link>
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? 'is-active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
        <Link to="/" className="admin__back">← المتجر</Link>
      </aside>

      <main className="admin__main">
        <header className="admin__top">
          <h1>{TABS.find(([key]) => key === tab)?.[1]}</h1>
          <span className="muted">{user.name}</span>
        </header>

        {tab === 'dash' && stats && (
          <>
            <div className="kpis">
              <div className="kpi"><small>إجمالي المبيعات</small><b>{money(stats.totals.revenueCents)}</b></div>
              <div className="kpi"><small>الطلبات</small><b>{stats.totals.orders}</b></div>
              <div className="kpi"><small>العملاء</small><b>{stats.totals.customers}</b></div>
              <div className="kpi"><small>منتجات معروضة</small><b>{stats.totals.products}</b></div>
            </div>

            <div className="admin__cols">
              <section className="panel">
                <h3>المبيعات آخر 14 يوم</h3>
                <div className="bars">
                  {stats.revenueByDay.map((day) => {
                    const max = Math.max(...stats.revenueByDay.map((entry) => entry.revenueCents), 1);
                    return <div key={day.day} className="bars__bar" style={{ height: `${Math.max(4, (day.revenueCents / max) * 100)}%` }} title={`${day.day}: ${money(day.revenueCents)}`} />;
                  })}
                </div>
              </section>
              <section className="panel">
                <h3>الأكثر مبيعًا</h3>
                <ul className="mini-list">
                  {stats.topProducts.map((product) => <li key={product.id}><span>{product.name}</span><b>{product.sold}</b></li>)}
                </ul>
              </section>
            </div>

            <section className="panel">
              <h3>أحدث الطلبات</h3>
              <table className="table">
                <thead><tr><th>الطلب</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th><th>التاريخ</th></tr></thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id}><td>{order.reference}</td><td>{order.customer.name}</td><td>{money(order.totalCents)}</td><td>{STATUS[order.status]}</td><td>{shortDate(order.createdAt)}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {tab === 'products' && (
          <section className="panel">
            <div className="admin__toolbar">
              <input placeholder="ابحث بالاسم أو الـ slug" value={search} onChange={(event) => setSearch(event.target.value)} />
              <span className="muted">{filtered.length} منتج</span>
            </div>
            <table className="table">
              <thead><tr><th>المنتج</th><th>القسم</th><th>السعر</th><th>المخزون</th><th>مبيعات</th><th>ظاهر</th></tr></thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td><b>{product.name}</b><small className="muted"> {product.slug}</small></td>
                    <td>{product.category?.name}</td>
                    <td>
                      <input
                        className="inline-input" type="number" defaultValue={Math.round(product.priceCents / 100)}
                        onBlur={(event) => {
                          const value = Math.round(Number(event.target.value) * 100);
                          if (value && value !== product.priceCents) patchProduct(product, { priceCents: value });
                        }}
                      /> ج.م
                    </td>
                    <td>
                      <input
                        className="inline-input" type="number" defaultValue={product.stock}
                        onBlur={(event) => {
                          const value = Number(event.target.value);
                          if (value !== product.stock) patchProduct(product, { stock: value });
                        }}
                      />
                    </td>
                    <td>{product.sold}</td>
                    <td><input type="checkbox" checked={product.visible} onChange={(event) => patchProduct(product, { visible: event.target.checked })} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'orders' && (
          <section className="panel">
            <table className="table">
              <thead><tr><th>الطلب</th><th>العميل</th><th>المحافظة</th><th>الدفع</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.reference}<small className="muted"> {shortDate(order.createdAt)}</small></td>
                    <td>{order.customer.name}<small className="muted"> {order.customer.phone}</small></td>
                    <td>{order.customer.governorate}</td>
                    <td>{order.paymentMethod === 'card' ? 'كارت' : 'كاش'} · {order.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</td>
                    <td>{money(order.totalCents)}</td>
                    <td>
                      <select value={order.status} onChange={(event) => setStatus(order.id, event.target.value)}>
                        {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <Empty title="مفيش طلبات" />}
          </section>
        )}

        {tab === 'coupons' && (
          <section className="panel">
            <table className="table">
              <thead><tr><th>الكود</th><th>النوع</th><th>القيمة</th><th>الحد الأدنى</th><th>استخدام</th><th>مفعّل</th></tr></thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td><b>{coupon.code}</b></td>
                    <td>{coupon.kind === 'percent' ? 'نسبة' : 'مبلغ'}</td>
                    <td>{coupon.kind === 'percent' ? `${coupon.value}%` : money(coupon.value)}</td>
                    <td>{money(coupon.min_subtotal_cents)}</td>
                    <td>{coupon.used_count}{coupon.max_uses ? ` / ${coupon.max_uses}` : ''}</td>
                    <td>
                      <input
                        type="checkbox" checked={coupon.active}
                        onChange={async (event) => {
                          const result = await api(`/admin/coupons/${coupon.id}`, { method: 'PATCH', body: { active: event.target.checked } });
                          setCoupons((list) => list.map((entry) => (entry.id === coupon.id ? result.coupon : entry)));
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
