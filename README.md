# GlamifyBeauty
Needs Node 22.18+, PostgreSQL and a Cloudinary account for image uploads.

1. `cp .env.example .env` and fill it in.
2. `npm install`
3. `npx prisma migrate dev --name init` (commit the migration it creates)
4. `npm run seed` then `npm run dev`. Admin is at /admin.

## Deploy (Vercel)
Add the same variables, including `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`, use a managed PostgreSQL, and run `npx prisma migrate deploy` against it. M-Pesa callbacks need a public https `SITE_URL`. Test in the Daraja sandbox first; for a Till number change TransactionType and PartyB in `lib/mpesa.ts`.

Checkout saves an order before payment and sends the customer to an order confirmation page. Orders appear in Admin → Orders with separate payment and fulfillment status; Delivered is shown as completed. Unpaid orders hold stock until you cancel them in Admin. The default delivery charge is KES 300 below KES 5,000; both values can be updated in Admin. Add rate limiting on checkout and admin sign-in before launch.

## Admin
The `/admin` dashboard uses the configured `ADMIN_PASSWORD` and `SESSION_SECRET`. The database-backed admin includes sales and order summaries, product editing, threshold-based inventory alerts and adjustments, order status history, derived customer and payment views, homepage/contact/delivery settings, newsletter consent and unsubscribe management, CSV product import/export, and an activity log.

Product and homepage images can be uploaded as JPEG, PNG or WebP (up to 3 MB) to Cloudinary. Configure the Cloudinary cloud name, API key and API secret in the server environment; keep the API secret private. Product and homepage settings store the resulting secure Cloudinary URL in PostgreSQL, while Cloudinary stores the image file. Existing legacy product images stored in PostgreSQL continue to work until replaced. Product details optionally support manufacturer-provided ingredients, size or volume, specifications, and up to eight additional gallery images; add these only when the source information is available. Product imports accept CSV files up to 2 MB and 500 rows. Use **Download CSV template** in Admin → Products for the supported column names; the gallery column is a JSON array of image URLs. Imports update an existing product when its slug matches, create otherwise, and report invalid rows without hiding successful imports.

Apply pending migrations to the target database with `npx prisma migrate deploy` before serving the updated app. Follow your normal backup and migration process before applying them to production.

## Not included
Multi-user admin accounts and role permissions, standalone category/brand records, reviews, coupon/refund processing, a managed journal CMS, admin notification preferences, email campaign delivery and policy pages.
