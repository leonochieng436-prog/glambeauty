# GlamifyBeauty
Needs Node 22.18+ and PostgreSQL.

1. `cp .env.example .env` and fill it in.
2. `npm install`
3. `npx prisma migrate dev --name init` (commit the migration it creates)
4. `npm run seed` then `npm run dev`. Admin is at /admin.

## Deploy (Vercel)
Add the same variables, use a managed PostgreSQL, and run `npx prisma migrate deploy` against it. M-Pesa callbacks need a public https `SITE_URL`. Test in the Daraja sandbox first; for a Till number change TransactionType and PartyB in `lib/mpesa.ts`.

Unpaid orders hold stock until you cancel them in Admin. Delivery is KES 300 below KES 5,000 (`lib/products.ts`). Add rate limiting on checkout and admin sign-in before launch.

## Not included
Customer accounts, wishlist, reviews, coupons, email and WhatsApp API notifications, image upload, category/content management, reports and CSV export, policy pages, sitemap and structured data.
