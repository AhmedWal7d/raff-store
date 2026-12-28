import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, money } from './api.js';
import { useAuth, useCart } from './store.jsx';
import { Glyph, ProductArt } from './ui.jsx';

const STATIC_LINKS = [
  { to: '/about', label: 'عن رَفّ' },
  { to: '/shipping', label: 'الشحن والاسترجاع' },
  { to: '/contact', label: 'اتصل بنا' },
];

export default function Layout({ children }) {
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [suggest, setSuggest] = useState({ products: [], categories: [] });
  const [openMega, setOpenMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const { user, logout } = useAuth();
  const { cart, drawer, setDrawer, setQuantity, remove } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api('/catalog/categories').then((data) => setCategories(data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setDrawer(false);
    setMenu(false);
    setOpenMega(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggest({ products: [], categories: [] });
      return;
    }
    const timer = setTimeout(() => {
      api(`/catalog/suggest?q=${encodeURIComponent(query.trim())}`).then(setSuggest).catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
    setSuggest({ products: [], categories: [] });
  };

  return (
    <>
      <div className="announce">
        <div className="wrap announce__inner">
          <span>توصيل مجاني للطلبات فوق {money(80000)}</span>
          <span className="announce__sep">•</span>
          <span>استرجاع خلال 14 يوم</span>
          <span className="announce__sep">•</span>
          <span>كوبون <b>RAF10</b> يخصم 10%</span>
        </div>
      </div>

      <header className="header">
        <div className="wrap header__inner">
          <button className="icon-btn header__burger" onClick={() => setMenu((v) => !v)} aria-label="القائمة">
            <span /><span /><span />
          </button>

          <Link to="/" className="logo">
            <span className="logo__mark"><Glyph name="home" size={20} /></span>
            <span className="logo__text">رَفّ<em>Raff</em></span>
          </Link>

          <form className="search" onSubmit={submitSearch}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="دوّر على منتج، ماركة، أو قسم…"
              aria-label="بحث"
            />
            <button type="submit" aria-label="ابحث"><Glyph name="box" size={18} /></button>
            {suggest.products.length > 0 && (
              <div className="suggest">
                {suggest.categories.map((category) => (
                  <Link key={category.slug} to={`/category/${category.slug}`} className="suggest__cat">
                    <Glyph name={category.icon} size={16} /> {category.name}
                  </Link>
                ))}
                {suggest.products.map((product) => (
                  <Link key={product.id} to={`/product/${product.slug}`} className="suggest__item">
                    <ProductArt product={product} size="thumb" label={false} />
                    <span>{product.name}</span>
                    <b>{money(product.priceCents)}</b>
                  </Link>
                ))}
              </div>
            )}
          </form>

          <nav className="header__actions">
            <Link to="/wishlist" className="icon-btn" aria-label="المفضلة"><Glyph name="sparkle" size={20} /></Link>
            {user ? (
              <div className="account-menu">
                <Link to="/account" className="icon-btn" aria-label="حسابي"><Glyph name="pen" size={20} /></Link>
                <div className="account-menu__pop">
                  <strong>{user.name}</strong>
                  <Link to="/account">حسابي وطلباتي</Link>
                  {user.role === 'admin' && <Link to="/admin">لوحة التحكم</Link>}
                  <button type="button" onClick={() => { logout(); navigate('/'); }}>تسجيل خروج</button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="btn btn--ghost btn--sm">دخول</Link>
            )}
            <button className="cart-btn" onClick={() => setDrawer(true)} aria-label="السلة">
              <Glyph name="bag" size={20} />
              {cart.itemCount > 0 && <b>{cart.itemCount}</b>}
            </button>
          </nav>
        </div>

        <div className="navbar">
          <div className="wrap navbar__inner">
            <button className={`nav-pill ${openMega ? 'is-open' : ''}`} onClick={() => setOpenMega((v) => !v)}>
              <Glyph name="box" size={16} /> كل الأقسام
            </button>
            {categories.slice(0, 7).map((category) => (
              <NavLink key={category.slug} to={`/category/${category.slug}`} className="nav-link">
                {category.name}
              </NavLink>
            ))}
            <Link to="/shop?onSale=true" className="nav-link nav-link--hot">العروض</Link>
            <Link to="/shop?sort=newest" className="nav-link">وصل حديثًا</Link>
          </div>
          {openMega && (
            <div className="mega">
              <div className="wrap mega__grid">
                {categories.map((category) => (
                  <Link key={category.slug} to={`/category/${category.slug}`} className="mega__item" style={{ '--accent': category.accent }}>
                    <span className="mega__icon"><Glyph name={category.icon} size={22} /></span>
                    <span>
                      <b>{category.name}</b>
                      <small>{category.productCount} منتج</small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {menu && (
          <div className="wrap mobile-menu">
            {categories.map((category) => (
              <Link key={category.slug} to={`/category/${category.slug}`}>{category.name}</Link>
            ))}
            {STATIC_LINKS.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="wrap footer__top">
          <div className="footer__brand">
            <Link to="/" className="logo logo--light">
              <span className="logo__mark"><Glyph name="home" size={20} /></span>
              <span className="logo__text">رَفّ<em>Raff</em></span>
            </Link>
            <p>متجر مصري شامل: إلكترونيات، صوتيات، منزل، مطبخ، رياضة وأكتر. بنختار كل حاجة على رفّ واحد ونوصلها لباب البيت.</p>
            <div className="footer__pay">
              <span>الدفع عند الاستلام</span>
              <span>كارت عبر Paymob</span>
            </div>
          </div>
          <div>
            <h4>تسوّق</h4>
            {categories.slice(0, 6).map((category) => (
              <Link key={category.slug} to={`/category/${category.slug}`}>{category.name}</Link>
            ))}
          </div>
          <div>
            <h4>حسابي</h4>
            <Link to="/account">طلباتي</Link>
            <Link to="/wishlist">المفضلة</Link>
            <Link to="/track">تتبع طلب</Link>
            <Link to="/login">تسجيل الدخول</Link>
          </div>
          <div>
            <h4>المتجر</h4>
            {STATIC_LINKS.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}
            <Link to="/faq">أسئلة شائعة</Link>
          </div>
        </div>
        <div className="wrap footer__bottom">
          <span>© 2027 رَفّ. كل الحقوق محفوظة.</span>
          <span>القاهرة، مصر · support@raff.store</span>
        </div>
      </footer>

      {drawer && (
        <div className="drawer">
          <div className="drawer__scrim" onClick={() => setDrawer(false)} />
          <aside className="drawer__panel">
            <header>
              <h3>السلة ({cart.itemCount})</h3>
              <button className="icon-btn" onClick={() => setDrawer(false)}>✕</button>
            </header>
            {cart.items.length === 0 ? (
              <p className="drawer__empty">السلة فاضية، ابدأ من الأقسام فوق.</p>
            ) : (
              <ul className="drawer__list">
                {cart.items.map((item) => (
                  <li key={item.id}>
                    <ProductArt product={{ id: item.productId, category: { accent: item.categoryAccent, icon: item.categoryIcon }, brand: { name: item.brandName } }} size="thumb" label={false} />
                    <div>
                      <Link to={`/product/${item.slug}`} onClick={() => setDrawer(false)}>{item.name}</Link>
                      <small>{money(item.priceCents)}</small>
                      <div className="qty">
                        <button onClick={() => setQuantity(item.id, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => setQuantity(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                    <button className="link-danger" onClick={() => remove(item.id)}>حذف</button>
                  </li>
                ))}
              </ul>
            )}
            <footer>
              <div className="row"><span>الإجمالي</span><b>{money(cart.totalCents)}</b></div>
              <Link to="/cart" className="btn btn--block" onClick={() => setDrawer(false)}>إتمام الطلب</Link>
            </footer>
          </aside>
        </div>
      )}
    </>
  );
}
