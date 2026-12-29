import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, money } from './api.js';
import { useAuth, useCart } from './store.jsx';
import { BackToTop, Glyph, ProductArt, TopProgress } from './ui.jsx';

const STATIC_LINKS = [
  { to: '/about', label: 'عن رَفّ' },
  { to: '/shipping', label: 'الشحن والاسترجاع' },
  { to: '/contact', label: 'اتصل بنا' },
];

const CLOSE_DELAY = 260;

export default function Layout({ children }) {
  const [categories, setCategories] = useState([]);
  const [subnav, setSubnav] = useState({ groups: [], offers: null, bride: null });
  const [query, setQuery] = useState('');
  const [suggest, setSuggest] = useState({ products: [], categories: [], total: 0 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [openNav, setOpenNav] = useState(null);
  const [menu, setMenu] = useState(false);
  const closeTimer = useRef(null);
  const searchBox = useRef(null);
  const { user, logout } = useAuth();
  const { cart, drawer, setDrawer, setQuantity, remove } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api('/catalog/categories').then((data) => setCategories(data.categories)).catch(() => {});
    api('/catalog/subnav').then((data) => setSubnav(data)).catch(() => {});
  }, []);

  useEffect(() => {
    setDrawer(false);
    setMenu(false);
    setOpenNav(null);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname, location.search]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // --- type-ahead ---------------------------------------------------------
  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggest({ products: [], categories: [], total: 0 });
      setSearching(false);
      return undefined;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      api(`/catalog/suggest?q=${encodeURIComponent(term)}`)
        .then((data) => setSuggest({ products: data.products || [], categories: data.categories || [], total: data.total || 0 }))
        .catch(() => setSuggest({ products: [], categories: [], total: 0 }))
        .finally(() => setSearching(false));
    }, 140);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setCursor(-1);
  }, [suggest]);

  useEffect(() => {
    const onDown = (event) => {
      if (searchBox.current && !searchBox.current.contains(event.target)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const rows = useMemo(
    () => [
      ...suggest.categories.map((category) => ({ kind: 'category', key: `c-${category.slug}`, to: `/category/${category.slug}`, data: category })),
      ...suggest.products.map((product) => ({ kind: 'product', key: `p-${product.id}`, to: `/product/${product.slug}`, data: product })),
    ],
    [suggest],
  );

  const goTo = (to) => {
    setSearchOpen(false);
    setQuery('');
    setSuggest({ products: [], categories: [], total: 0 });
    navigate(to);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    if (cursor >= 0 && rows[cursor]) {
      goTo(rows[cursor].to);
      return;
    }
    goTo(`/search?q=${encodeURIComponent(term)}`);
  };

  const onSearchKey = (event) => {
    if (event.key === 'Escape') {
      setSearchOpen(false);
      return;
    }
    if (!rows.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setCursor((value) => (value + 1) % rows.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setCursor((value) => (value <= 0 ? rows.length - 1 : value - 1));
    }
  };

  // --- nav hover ----------------------------------------------------------
  const openMenu = (key) => {
    clearTimeout(closeTimer.current);
    setOpenNav(key);
  };
  const closeMenuSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenNav(null), CLOSE_DELAY);
  };

  const navItems = useMemo(() => {
    const groupFor = (slug) => subnav.groups.find((group) => group.slug === slug) || null;
    const items = categories.slice(0, 8).map((category) => ({
      key: category.slug,
      label: category.name,
      to: `/category/${category.slug}`,
      group: groupFor(category.slug),
      categorySlug: category.slug,
    }));
    items.push({ key: 'offers', label: 'العروض', to: '/shop?onSale=true', group: subnav.offers, danger: true });
    items.push({ key: 'bride', label: 'جهاز العروسة', to: '/bride', group: subnav.bride });
    items.push({ key: 'about', label: 'من نحن', to: '/about' });
    items.push({ key: 'contact', label: 'تواصل معنا', to: '/contact' });
    return items;
  }, [categories, subnav]);

  const subHref = (item, sub) => {
    if (item.key === 'offers') return sub.href;
    if (item.key === 'bride') return `/shop?category=${sub.category}`;
    return `/shop?category=${item.categorySlug}&sub=${item.categorySlug}:${sub.slug}`;
  };

  const renderPanel = (item) => {
    if (!item.group || !item.group.subs || item.group.subs.length === 0) return null;
    return (
      <div className="subpanel" onMouseEnter={() => openMenu(item.key)}>
        <div className="subpanel__card">
          <div className="subpanel__head">
            <b>{item.group.name}</b>
            <span>{item.group.total ? `${item.group.total} منتج` : ''}</span>
          </div>
          <div className="subpanel__list">
            {item.group.subs.map((sub) => (
              <Link key={sub.slug} to={subHref(item, sub)} onClick={() => setOpenNav(null)}>
                <span>{sub.name}</span>
                {sub.count ? <small>{sub.count}</small> : null}
              </Link>
            ))}
          </div>
          <Link className="subpanel__all" to={item.to} onClick={() => setOpenNav(null)}>
            كل {item.group.name} ←
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      <TopProgress />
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

          <form className={`search ${searchOpen ? 'is-open' : ''}`} onSubmit={submitSearch} ref={searchBox}>
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={onSearchKey}
              placeholder="دوّر على منتج، ماركة، أو قسم…"
              aria-label="بحث"
              autoComplete="off"
              role="combobox"
              aria-expanded={searchOpen}
              aria-controls="search-suggest"
            />
            <button type="submit" aria-label="ابحث"><Glyph name="search" size={18} /></button>

            {searchOpen && query.trim().length >= 2 && (
              <div className="suggest" id="search-suggest" role="listbox">
                {rows.length === 0 ? (
                  <p className="suggest__empty">
                    {searching ? 'بندوّر…' : `مفيش نتائج لـ "${query.trim()}"، جرّب كلمة تانية.`}
                  </p>
                ) : (
                  <>
                    {suggest.categories.length > 0 && (
                      <div className="suggest__cats">
                        {suggest.categories.map((category, index) => (
                          <button
                            key={category.slug}
                            type="button"
                            className={`suggest__chip ${cursor === index ? 'is-active' : ''}`}
                            onMouseEnter={() => setCursor(index)}
                            onClick={() => goTo(`/category/${category.slug}`)}
                          >
                            <Glyph name={category.icon} size={14} /> {category.name}
                            <small>{category.productCount}</small>
                          </button>
                        ))}
                      </div>
                    )}
                    {suggest.products.map((product, index) => {
                      const position = suggest.categories.length + index;
                      return (
                        <button
                          key={product.id}
                          type="button"
                          role="option"
                          aria-selected={cursor === position}
                          className={`suggest__item ${cursor === position ? 'is-active' : ''}`}
                          onMouseEnter={() => setCursor(position)}
                          onClick={() => goTo(`/product/${product.slug}`)}
                        >
                          <ProductArt product={product} size="thumb" label={false} />
                          <span className="suggest__text">
                            <span>{product.name}</span>
                            <small>{product.category?.name}{product.inStock ? '' : ' · خلص'}</small>
                          </span>
                          <b>{money(product.priceCents)}</b>
                        </button>
                      );
                    })}
                    <button type="button" className="suggest__all" onClick={() => goTo(`/search?q=${encodeURIComponent(query.trim())}`)}>
                      شوف كل النتائج {suggest.total ? `(${suggest.total})` : ''} ←
                    </button>
                  </>
                )}
              </div>
            )}
          </form>

          <nav className="header__actions">
            <Link to="/wishlist" className="header__action"><Glyph name="sparkle" size={19} /><span>المفضلة</span></Link>
            {user ? (
              <div className="account-menu">
                <Link to="/account" className="header__action"><Glyph name="pen" size={19} /><span>حسابي</span></Link>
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
              <Glyph name="bag" size={19} />
              <span className="cart-btn__label">السلة</span>
              {cart.itemCount > 0 && <b>{cart.itemCount}</b>}
            </button>
          </nav>
        </div>

        <div className="catnav" onMouseLeave={closeMenuSoon}>
          <div className="wrap catnav__inner">
            <div className="catnav__item" onMouseEnter={() => openMenu('all')}>
              <button
                type="button"
                className={`catnav__all ${openNav === 'all' ? 'is-open' : ''}`}
                onClick={() => setOpenNav((value) => (value === 'all' ? null : 'all'))}
                aria-expanded={openNav === 'all'}
              >
                <Glyph name="box" size={16} /> كل الأقسام <Glyph name="chev" size={13} />
              </button>
              {openNav === 'all' && (
                <div className="subpanel" onMouseEnter={() => openMenu('all')}>
                  <div className="subpanel__card subpanel__card--mega">
                    <div className="catnav__panel-head">
                      <b>كل الأقسام</b>
                      <Link to="/shop" onClick={() => setOpenNav(null)}>كل المنتجات ←</Link>
                    </div>
                    <div className="catnav__list">
                      {categories.map((category) => (
                        <Link key={category.slug} to={`/category/${category.slug}`} onClick={() => setOpenNav(null)}>
                          <Glyph name={category.icon} size={15} />
                          <span>{category.name}</span>
                          <small>{category.productCount}</small>
                        </Link>
                      ))}
                    </div>
                    <div className="catnav__panel-foot">
                      <Link to="/shop?onSale=true" onClick={() => setOpenNav(null)}>العروض</Link>
                      <Link to="/bride" onClick={() => setOpenNav(null)}>جهاز العروسة</Link>
                      <Link to="/shop?sort=newest" onClick={() => setOpenNav(null)}>وصل حديثًا</Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {navItems.map((item) => (
              <div
                key={item.key}
                className="catnav__item"
                onMouseEnter={() => (item.group && item.group.subs?.length ? openMenu(item.key) : closeMenuSoon())}
              >
                <NavLink
                  to={item.to}
                  className={`catnav__link ${openNav === item.key ? 'is-open' : ''}`}
                  style={item.danger ? { color: 'var(--danger)' } : undefined}
                  onClick={() => setOpenNav(null)}
                >
                  {item.label}
                  {item.group && item.group.subs?.length ? <Glyph name="chev" size={12} className="catnav__caret" /> : null}
                </NavLink>
                {openNav === item.key && renderPanel(item)}
              </div>
            ))}
          </div>
        </div>

        {menu && (
          <div className="wrap mobile-menu">
            {categories.map((category) => {
              const group = subnav.groups.find((entry) => entry.slug === category.slug);
              return (
                <div key={category.slug} className="mobile-menu__group">
                  <Link to={`/category/${category.slug}`}>{category.name}</Link>
                  {group?.subs?.length ? (
                    <div className="mobile-menu__subs">
                      {group.subs.map((sub) => (
                        <Link key={sub.slug} to={`/shop?category=${category.slug}&sub=${category.slug}:${sub.slug}`}>{sub.name}</Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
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
          <span>© {new Date().getFullYear()} رَفّ. كل الحقوق محفوظة.</span>
          <span className="footer__contact">
            <span>القاهرة، مصر</span>
            <i aria-hidden="true">·</i>
            <a href="tel:+201126303082" dir="ltr">011 2630 3082</a>
            <i aria-hidden="true">·</i>
            <a href="mailto:ahmedwal7ed@gmail.com">ahmedwal7ed@gmail.com</a>
          </span>
        </div>
      </footer>

      <BackToTop />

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
                    <ProductArt product={{ id: item.productId, category: { slug: item.categorySlug, accent: item.categoryAccent, icon: item.categoryIcon }, brand: { name: item.brandName } }} size="thumb" label={false} />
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
