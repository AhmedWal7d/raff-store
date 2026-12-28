# رَفّ — Raff store

متجر إلكتروني مصري شامل (12 قسم، 72 منتج) مبني على Express 5 + PostgreSQL + React/Vite، بواجهة عربية RTL.

## Stack
- **API**: Node 20+, Express 5, `pg`, JWT auth, bcrypt.
- **DB**: PostgreSQL (Neon). Migrations + idempotent Arabic seed run on boot.
- **Web**: React 18 + Vite, hand-written design system (no UI kit).
- **Payments**: Paymob Intention API + hosted checkout, HMAC-SHA512 verified redirect and webhook; cash on delivery as fallback.

## Layout
```
api/index.js            Vercel serverless entry (one function serves API + SPA)
server/src/app.js       Express app, static hosting, SPA fallback
server/src/routes/      auth, catalog, cart, orders, payments, wishlist, admin, misc
server/src/services/    cart pricing/coupons, paymob
server/db/migrations/   SQL schema
server/db/seed.js       idempotent seed (12 categories, 72 products, reviews, coupons)
web/src/                storefront + admin (React, RTL)
```

## Features
- Faceted catalogue: category, brand, price range, rating, in-stock, on-sale, 7 sort modes, pagination, live search suggestions.
- Product pages with specs, reviews (logged-in customers), related items.
- Guest + account carts with merge-on-login, coupon engine (`RAF10`, `WELCOME50`, `RAF20`), shipping rules (50 EGP, free over 800).
- Checkout with Egyptian governorate list, card (Paymob) or cash on delivery, order tracking, account order history, wishlist.
- Admin: KPIs + 14-day revenue chart, inline product price/stock edits, visibility toggles, order status timeline, coupon management, customers, messages.

## Local run
```bash
cp server/src/.env.example server/.env      # set DATABASE_URL + secrets
npm run migrate && npm run seed
npm run dev:api                             # http://localhost:4000
npm run dev:web                             # http://localhost:5173
```

## Env
`DATABASE_URL`, `DATABASE_SSL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `PUBLIC_BASE_URL`,
`SHIPPING_FLAT_CENTS`, `FREE_SHIPPING_OVER_CENTS`, `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`,
`PAYMOB_HMAC_SECRET`, `PAYMOB_INTEGRATION_ID`.
Mon Dec 28 21:18:14 EET 2026
