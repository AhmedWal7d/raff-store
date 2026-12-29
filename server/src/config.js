import 'dotenv/config';

const num = (value, fallback) => (value === undefined || value === '' ? fallback : Number(value));
const trimSlash = (value) => value.replace(/\/+$/, '');

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: num(process.env.PORT, 4000),
  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: (process.env.DATABASE_SSL ?? 'true') !== 'false',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  publicBaseUrl: trimSlash(process.env.APP_BASE_URL || process.env.PUBLIC_BASE_URL || 'http://localhost:4000'),
  admin: {
    email: (process.env.ADMIN_EMAIL || 'admin@raff.store').toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
    name: process.env.ADMIN_NAME || 'مدير المتجر',
  },
  shipping: {
    flatCents: num(process.env.SHIPPING_FLAT_CENTS, 5000),
    freeOverCents: num(process.env.FREE_SHIPPING_OVER_CENTS, 80000),
  },
  paymob: {
    secretKey: process.env.PAYMOB_SECRET_KEY || '',
    publicKey: process.env.PAYMOB_PUBLIC_KEY || '',
    integrationId: process.env.PAYMOB_INTEGRATION_ID || '',
    hmacSecret: process.env.PAYMOB_HMAC_SECRET || '',
    baseUrl: trimSlash(process.env.PAYMOB_BASE_URL || 'https://accept.paymob.com'),
    checkoutUrl: trimSlash(process.env.PAYMOB_CHECKOUT_URL || 'https://eg.checkout.paymob.com'),
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    // Set GOOGLE_LOGIN_ENABLED=true once the redirect URI is registered on the
    // OAuth client. Until then the button stays hidden instead of bouncing the
    // visitor to Google's redirect_uri_mismatch page.
    enabled: process.env.GOOGLE_LOGIN_ENABLED === 'true',
  },
  seedOnBoot: (process.env.SEED_ON_BOOT ?? 'true') !== 'false',
};

export const isGoogleConfigured = () => Boolean(config.google.clientId && config.google.clientSecret);

export const isPaymobConfigured = () =>
  Boolean(config.paymob.secretKey && config.paymob.publicKey && config.paymob.integrationId);
