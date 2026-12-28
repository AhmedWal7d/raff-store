import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems((list) => [...list, { id, message, tone }]);
    setTimeout(() => setItems((list) => list.filter((item) => item.id !== id)), 3200);
  }, []);
  const value = useMemo(() => ({ push }), [push]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toasts">
        {items.map((item) => (
          <div key={item.id} className={`toast toast--${item.tone}`}>{item.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const incoming = params.get('token');
    if (incoming) {
      setToken(incoming);
      params.delete('token');
      const rest = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${rest ? `?${rest}` : ''}`);
    }
    if (!getToken()) {
      setReady(true);
      return;
    }
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setToken(''))
      .finally(() => setReady(true));
  }, []);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };
  const register = async (payload) => {
    const data = await api('/auth/register', { method: 'POST', body: payload });
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };
  const logout = () => {
    setToken('');
    setUser(null);
  };

  const value = useMemo(() => ({ user, ready, login, register, logout, setUser }), [user, ready]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const empty = { items: [], itemCount: 0, subtotalCents: 0, shippingCents: 0, discountCents: 0, totalCents: 0, coupon: null };

export function CartProvider({ children }) {
  const [cart, setCart] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const { push } = useToast();

  const refresh = useCallback(async () => {
    try {
      const data = await api('/cart');
      setCart(data.cart);
    } catch {
      setCart(empty);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const add = async (product, quantity = 1) => {
    const data = await api('/cart/items', { method: 'POST', body: { productId: product.id, quantity } });
    setCart(data.cart);
    setDrawer(true);
    push(`تمت إضافة ${product.name} للسلة`);
  };
  const setQuantity = async (itemId, quantity) => {
    const data = await api(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } });
    setCart(data.cart);
  };
  const remove = async (itemId) => {
    const data = await api(`/cart/items/${itemId}`, { method: 'DELETE' });
    setCart(data.cart);
  };
  const applyCoupon = async (code) => {
    const data = await api('/cart/coupon', { method: 'POST', body: { code } });
    setCart(data.cart);
    if (data.cart.couponError) push(data.cart.couponError, 'warn');
    else if (data.cart.coupon) push(`تم تطبيق كوبون ${data.cart.coupon.code}`);
  };
  const clearCoupon = async () => {
    const data = await api('/cart/coupon', { method: 'DELETE' });
    setCart(data.cart);
  };

  const value = useMemo(
    () => ({ cart, loading, add, setQuantity, remove, refresh, applyCoupon, clearCoupon, drawer, setDrawer }),
    [cart, loading, drawer],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
