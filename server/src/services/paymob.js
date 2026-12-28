import crypto from 'node:crypto';
import { config, isPaymobConfigured } from '../config.js';
import { ApiError } from '../utils/http.js';

const CALLBACK_FIELDS = [
  'amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction',
  'obj.id', 'integration_id', 'is_3d_secure', 'is_auth', 'is_capture', 'is_refunded',
  'is_standalone_payment', 'is_voided', 'order.id', 'owner', 'pending', 'source_data.pan',
  'source_data.sub_type', 'source_data.type', 'success',
];

const REDIRECT_FIELDS = [
  'amount_cents', 'created_at', 'currency', 'error_occured', 'has_parent_transaction', 'id',
  'integration_id', 'is_3d_secure', 'is_auth', 'is_capture', 'is_refunded',
  'is_standalone_payment', 'is_voided', 'order_id', 'owner', 'pending', 'source_data.pan',
  'source_data.sub_type', 'source_data.type', 'success',
];

const pick = (source, path) =>
  path.split('.').reduce((value, key) => (value === null || value === undefined ? value : value[key]), source);

const asHmacValue = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return String(value);
};

const sha512Hex = (payload) =>
  crypto.createHmac('sha512', config.paymob.hmacSecret).update(payload, 'utf8').digest('hex');

export const hmacFromCallback = (transaction) =>
  sha512Hex(CALLBACK_FIELDS.map((field) => asHmacValue(pick(transaction, field))).join(''));

export const hmacFromRedirect = (params) =>
  sha512Hex(
    REDIRECT_FIELDS.map((field) => {
      if (field === 'order_id') return asHmacValue(params.order_id ?? params.order);
      return asHmacValue(params[field]);
    }).join(''),
  );

export const safeEqual = (expected, received) => {
  if (!expected || !received) return false;
  const a = Buffer.from(String(expected), 'utf8');
  const b = Buffer.from(String(received), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

const splitName = (fullName) => {
  const parts = String(fullName || '').trim().split(/\s+/);
  return { first: parts[0] || 'Customer', last: parts.slice(1).join(' ') || 'Raff' };
};

const cleanPhone = (value) => String(value || '01000000000').replace(/[^\d+]/g, '');

export async function createIntention({ order, returnUrl, notificationUrl }) {
  if (!isPaymobConfigured()) throw new ApiError(503, 'الدفع بالكارت مش متاح حاليًا، اختار الدفع عند الاستلام');

  const { first, last } = splitName(order.customer_name);
  const body = {
    amount: Number(order.total_cents),
    currency: order.currency,
    payment_methods: [Number(config.paymob.integrationId)],
    items: [{ name: `Raff order ${order.reference}`, amount: Number(order.total_cents), quantity: 1 }],
    billing_data: {
      first_name: first,
      last_name: last,
      email: order.email,
      phone_number: cleanPhone(order.phone),
      street: order.address_line || 'NA',
      building: 'NA',
      floor: 'NA',
      apartment: 'NA',
      city: order.city || 'NA',
      state: order.governorate || order.city || 'NA',
      country: 'EG',
      postal_code: 'NA',
      shipping_method: 'NA',
    },
    customer: { first_name: first, last_name: last, email: order.email },
    special_reference: order.reference,
    notification_url: `${notificationUrl}/api/payments/paymob/webhook`,
    redirection_url: `${returnUrl}/api/payments/paymob/return?ref=${encodeURIComponent(order.reference)}`,
  };

  let response;
  try {
    response = await fetch(`${config.paymob.baseUrl}/v1/intention/`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${config.paymob.secretKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new ApiError(502, 'تعذّر الوصول لبوابة الدفع، جرّب تاني');
  }

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    console.error('[paymob] intention failed', response.status, text.slice(0, 300));
    throw new ApiError(502, `فشل إنشاء عملية الدفع (HTTP ${response.status})`);
  }

  const intention = await response.json();
  if (!intention.client_secret) throw new ApiError(502, 'بوابة الدفع لم تُرجع client secret');

  const params = new URLSearchParams({ publicKey: config.paymob.publicKey, clientSecret: intention.client_secret });
  return {
    intentionId: intention.id ? String(intention.id) : null,
    checkoutUrl: `${config.paymob.checkoutUrl}/?${params.toString()}`,
  };
}

export { isPaymobConfigured };
