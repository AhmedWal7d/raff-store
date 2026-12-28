// Every request reports in and out so the app can show one honest loading state.
const loadingListeners = new Set();
let inflight = 0;
const notifyLoading = () => loadingListeners.forEach((fn) => fn(inflight));
export const subscribeLoading = (fn) => {
  loadingListeners.add(fn);
  fn(inflight);
  return () => loadingListeners.delete(fn);
};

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

async function send(path, { method = 'GET', body } = {}) {
  const headers = { 'X-Guest-Token': guestToken() };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let response;
  inflight += 1;
  notifyLoading();
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (cause) {
    const error = new Error('الاتصال بطيء، جرّب تاني');
    error.status = 0;
    throw error;
  } finally {
    clearTimeout(timer);
    inflight = Math.max(0, inflight - 1);
    notifyLoading();
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      const error = new Error('الخدمة مش متاحة دلوقتي، جرّب تاني');
      error.status = response.status >= 500 ? response.status : 503;
      throw error;
    }
  }
  if (!response.ok) {
    const error = new Error(data.error || 'حدث خطأ، حاول تاني');
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function api(path, options = {}) {
  const method = options.method || 'GET';
  if (method !== 'GET') return send(path, options);
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await send(path, options);
    } catch (error) {
      lastError = error;
      const status = error.status || 0;
      const retriable = status === 0 || status === 429 || status >= 500;
      if (!retriable) throw error;
      await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
    }
  }
  throw lastError;
}

export const money = (cents) => `${new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round((cents || 0) / 100))} ج.م`;
export const shortDate = (value) =>
  value ? new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value)) : '';
export const discountPercent = (price, compareAt) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
