const TOKEN_KEY = 'raff.token';
const GUEST_KEY = 'raff.guest';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (token) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY));

export const guestToken = () => {
  let token = localStorage.getItem(GUEST_KEY);
  if (!token) {
    token = `g-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    localStorage.setItem(GUEST_KEY, token);
  }
  return token;
};

export async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'X-Guest-Token': guestToken() };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const error = new Error(data.error || 'حدث خطأ، حاول تاني');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const money = (cents) => `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round((cents || 0) / 100))} ج.م`;
export const shortDate = (value) =>
  value ? new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value)) : '';
export const discountPercent = (price, compareAt) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
