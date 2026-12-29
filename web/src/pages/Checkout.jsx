import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, money, shortDate } from '../api.js';
import { useAuth, useCart, useToast } from '../store.jsx';
import { Empty, Field, Glyph, ProductArt, ProductCard, SectionHead, Spinner } from '../ui.jsx';

const GOVERNORATES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'المنوفية', 'الغربية', 'كفر الشيخ', 'البحيرة', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح', 'الوادي الجديد'];

export function CartPage() {
  const { cart, setQuantity, remove, applyCoupon, clearCoupon } = useCart();
  const [code, setCode] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    api('/catalog/home').then((data) => setSuggestions(data.bestsellers?.slice(0, 4) || [])).catch(() => {});
  }, []);

  const progress = Math.min(100, Math.round((cart.subtotalCents / (cart.freeShippingOverCents || 80000)) * 100));

  return (
    <div className="wrap section cart-page">
      <div className="cart-page__head">
        <div>
          <h1>سلة الشراء</h1>
          <p className="muted">{cart.itemCount === 1 ? 'قطعة واحدة' : `${cart.itemCount} قطع`} في السلة · {cart.items.length === 1 ? 'منتج واحد' : `${cart.items.length} منتجات`}</p>
        </div>
        <Link to="/shop" className="btn btn--ghost btn--sm">كمّل تسوق</Link>
      </div>

      {cart.items.length === 0 ? (
        <div className="panel cart-empty">
          <Empty title="السلة فاضية" note="لسه مضفتش حاجة. ابدأ من الأكثر مبيعًا تحت." />
          <div className="pgrid">
            {suggestions.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>
      ) : (
        <div className="cart-page__grid">
          <div className="cart-list">
            {cart.items.map((item) => (
              <div key={item.id} className="cart-row">
                <Link to={`/product/${item.slug}`} className="cart-row__art">
                  <ProductArt product={{ id: item.productId, category: { slug: item.categorySlug, accent: item.categoryAccent, icon: item.categoryIcon }, brand: { name: item.brandName } }} size="thumb" label={false} />
                </Link>
                <div className="cart-row__info">
                  <Link to={`/product/${item.slug}`} className="cart-row__name">{item.name}</Link>
                  <small>{item.categoryName}{item.brandName ? ` · ${item.brandName}` : ''}</small>
                  <span className="cart-row__unit">{money(item.priceCents)} للقطعة</span>
                </div>
                <div className="qty">
                  <button type="button" onClick={() => setQuantity(item.id, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => setQuantity(item.id, Math.min(item.stock, item.quantity + 1))}>+</button>
                </div>
                <b className="cart-row__total">{money(item.lineTotalCents)}</b>
                <button className="link-danger" onClick={() => remove(item.id)}>حذف</button>
              </div>
            ))}

            <div className="coupon">
              <input placeholder="كود الخصم (مثال RAF10)" value={code} onChange={(event) => setCode(event.target.value)} />
              <button className="btn btn--ghost btn--sm" onClick={async () => { await applyCoupon(code); setCode(''); }}>تطبيق</button>
              {cart.coupon && (
                <button className="coupon__applied" onClick={clearCoupon}>
                  {cart.coupon.code} مطبّق ✓ <span>إلغاء</span>
                </button>
              )}
            </div>
          </div>

          <aside className="summary">
            <h3>ملخص الطلب</h3>
            <div className="row"><span>الإجمالي الفرعي</span><b>{money(cart.subtotalCents)}</b></div>
            {cart.discountCents > 0 && <div className="row row--ok"><span>خصم {cart.coupon?.code}</span><b>−{money(cart.discountCents)}</b></div>}
            <div className="row"><span>الشحن</span><b>{cart.shippingCents === 0 ? 'مجاني' : money(cart.shippingCents)}</b></div>

            <div className="shipbar">
              <div className="shipbar__track"><span style={{ width: `${progress}%` }} /></div>
              <small>{cart.freeShippingRemainingCents > 0 ? `فاضل ${money(cart.freeShippingRemainingCents)} وتوصيلك يبقى مجاني` : 'توصيلك مجاني ✓'}</small>
            </div>

            <div className="row row--total"><span>الإجمالي</span><b>{money(cart.totalCents)}</b></div>
            <Link to="/checkout" className="btn btn--primary btn--block">إتمام الطلب</Link>
            <ul className="summary__perks">
              <li><Glyph name="shield" size={15} /> دفع آمن — كارت أو عند الاستلام</li>
              <li><Glyph name="truck" size={15} /> توصيل 2-4 أيام لكل المحافظات</li>
              <li><Glyph name="refresh" size={15} /> استرجاع خلال 14 يوم</li>
            </ul>
          </aside>
        </div>
      )}

      {cart.items.length > 0 && suggestions.length > 0 && (
        <section className="section">
          <SectionHead eyebrow="ممكن يعجبك" title="أضف مع طلبك" action="كل المنتجات" href="/shop" />
          <div className="pgrid">
            {suggestions.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [config, setConfig] = useState({ cardEnabled: false });
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
    addressLine: '', city: '', governorate: '', notes: '', paymentMethod: 'cod',
  });

  useEffect(() => {
    api('/payments/config').then(setConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) setForm((current) => ({ ...current, name: current.name || user.name, email: current.email || user.email, phone: current.phone || user.phone || '' }));
  }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await api('/orders', { method: 'POST', body: { customer: form, paymentMethod: form.paymentMethod, notes: form.notes } });
      await refresh();
      if (form.paymentMethod === 'card') {
        const payment = await api('/payments/paymob/intent', { method: 'POST', body: { reference: result.order.reference } });
        window.location.href = payment.checkoutUrl;
        return;
      }
      navigate(`/checkout/result?ref=${result.order.reference}&state=cod`);
    } catch (error) {
      push(error.message, 'warn');
    } finally {
      setBusy(false);
    }
  };

  if (cart.items.length === 0) return <div className="wrap section"><Empty title="السلة فاضية" action={<Link to="/shop" className="btn btn--primary">اختار منتجات</Link>} /></div>;

  return (
    <div className="wrap section">
      <h1>إتمام الطلب</h1>
      <form className="checkout" onSubmit={submit}>
        <div className="checkout__form">
          <section className="panel">
            <h3>بيانات المستلم</h3>
            <div className="grid-2">
              <Field label="الاسم بالكامل"><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
              <Field label="رقم الموبايل"><input required placeholder="01xxxxxxxxx" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
              <Field label="البريد الإلكتروني"><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
              <Field label="المحافظة">
                <select required value={form.governorate} onChange={(event) => setForm({ ...form, governorate: event.target.value })}>
                  <option value="">اختار المحافظة</option>
                  {GOVERNORATES.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
                </select>
              </Field>
              <Field label="المدينة / المنطقة"><input required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></Field>
              <Field label="العنوان بالتفصيل"><input required value={form.addressLine} onChange={(event) => setForm({ ...form, addressLine: event.target.value })} placeholder="شارع، رقم عمارة، الدور، علامة مميزة" /></Field>
            </div>
            <Field label="ملاحظات للطلب (اختياري)"><textarea rows={2} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></Field>
          </section>

          <section className="panel">
            <h3>طريقة الدفع</h3>
            <div className="pay-options">
              <label className={`pay-option ${form.paymentMethod === 'cod' ? 'is-active' : ''}`}>
                <input type="radio" name="pay" checked={form.paymentMethod === 'cod'} onChange={() => setForm({ ...form, paymentMethod: 'cod' })} />
                <span className="pay-option__icon"><Glyph name="truck" size={20} /></span>
                <span><b>الدفع عند الاستلام</b><small>تدفع كاش للمندوب</small></span>
              </label>
              <label className={`pay-option ${form.paymentMethod === 'card' ? 'is-active' : ''} ${!config.cardEnabled ? 'is-disabled' : ''}`}>
                <input type="radio" name="pay" disabled={!config.cardEnabled} checked={form.paymentMethod === 'card'} onChange={() => setForm({ ...form, paymentMethod: 'card' })} />
                <span className="pay-option__icon"><Glyph name="card" size={20} /></span>
                <span><b>كارت بنكي</b><small>{config.cardEnabled ? 'دفع آمن عبر Paymob' : 'غير متاح حاليًا'}</small></span>
              </label>
            </div>
          </section>
        </div>

        <aside className="summary">
          <h3>طلبك ({cart.itemCount})</h3>
          <ul className="summary__items">
            {cart.items.map((item) => (
              <li key={item.id}>
                <ProductArt product={{ id: item.productId, category: { slug: item.categorySlug, accent: item.categoryAccent, icon: item.categoryIcon }, brand: { name: item.brandName } }} size="thumb" label={false} />
                <span>{item.name}<small>× {item.quantity}</small></span>
                <b>{money(item.lineTotalCents)}</b>
              </li>
            ))}
          </ul>
          <div className="row"><span>الإجمالي الفرعي</span><b>{money(cart.subtotalCents)}</b></div>
          {cart.discountCents > 0 && <div className="row row--ok"><span>خصم</span><b>−{money(cart.discountCents)}</b></div>}
          <div className="row"><span>الشحن</span><b>{cart.shippingCents === 0 ? 'مجاني' : money(cart.shippingCents)}</b></div>
          <div className="row row--total"><span>الإجمالي</span><b>{money(cart.totalCents)}</b></div>
          <button className="btn btn--primary btn--block" type="submit" disabled={busy}>{busy ? 'بننفّذ الطلب…' : form.paymentMethod === 'card' ? 'ادفع بالكارت' : 'أكّد الطلب'}</button>
          <p className="hint">بتأكيدك للطلب انت موافق على سياسة الاسترجاع.</p>
        </aside>
      </form>
    </div>
  );
}

const STATUS_LABEL = {
  pending: 'قيد المراجعة',
  paid: 'مدفوع',
  processing: 'بيتجهّز',
  shipped: 'اتشحن',
  delivered: 'اتسلّم',
  cancelled: 'ملغي',
};

export function ResultPage() {
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const ref = params.get('ref') || '';
  const state = params.get('state');

  useEffect(() => {
    if (!ref) return;
    api(`/orders/${ref}`).then((data) => setOrder(data.order)).catch((err) => setError(err.message));
  }, [ref]);

  if (error) return <div className="wrap section"><Empty title="مفيش طلب بالرقم ده" note={error} action={<Link to="/shop" className="btn btn--primary">رجوع للمتجر</Link>} /></div>;
  if (!order) return <div className="wrap section"><Spinner label="بنجيب تفاصيل الطلب…" /></div>;

  const paid = order.paymentStatus === 'paid' || state === 'paid';

  return (
    <div className="wrap section result">
      <div className={`result__badge ${paid ? 'is-ok' : ''}`}><Glyph name={paid ? 'shield' : 'truck'} size={34} /></div>
      <h1>{paid ? 'تم الدفع بنجاح' : state === 'cod' ? 'تم استلام طلبك' : 'الطلب اتسجل'}</h1>
      <p className="muted">رقم الطلب <b>{order.reference}</b> · {shortDate(order.createdAt)}</p>

      <div className="panel result__panel">
        <div className="row"><span>الحالة</span><b>{STATUS_LABEL[order.status] || order.status}</b></div>
        <div className="row"><span>الدفع</span><b>{order.paymentMethod === 'card' ? 'كارت' : 'عند الاستلام'} · {order.paymentStatus === 'paid' ? 'مدفوع' : 'غير مدفوع'}</b></div>
        <div className="row"><span>التوصيل</span><b>{order.customer.governorate} · {order.customer.city}</b></div>
        <ul className="summary__items">
          {order.items.map((item) => (
            <li key={item.id}><span>{item.name}<small>× {item.quantity}</small></span><b>{money(item.lineTotalCents)}</b></li>
          ))}
        </ul>
        <div className="row row--total"><span>الإجمالي</span><b>{money(order.totalCents)}</b></div>
      </div>

      <div className="result__actions">
        <Link to="/account" className="btn btn--primary">طلباتي</Link>
        <Link to="/shop" className="btn btn--ghost">كمّل تسوق</Link>
      </div>
    </div>
  );
}
