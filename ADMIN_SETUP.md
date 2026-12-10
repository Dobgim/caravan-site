# Admin dashboard setup

The admin lives at **`/admin`** (for example `https://your-site.vercel.app/admin`).

The website is connected to the Supabase project **caravan** (`zwbeooiunzylwyealwdy`, region eu-west-1).
Every caravan, photo, order, enquiry, review and setting is stored there in the cloud, so the admin works the same from any phone or computer.

- **Admin login:** `admin@example.com` (the password was given to you separately). Change it under **Admin > Settings > Account**.
- **Photos** are saved in the `media` storage bucket.
- **Public sign-ups are off**, and only emails listed in the `admins` table can change anything.
- Nothing needs setting in Vercel. The project URL and publishable key are built in (`src/lib/store.ts`). The publishable key is safe to be public; the security rules in `supabase/schema.sql` protect the data.

### Rebuilding the database from scratch

Paste [`supabase/schema.sql`](supabase/schema.sql) into **Supabase > SQL Editor** and run it. It is safe to run more than once.

### Using your own email to sign in

1. In **Authentication > Users**, create a user with your email (tick **Auto Confirm User**).
2. In the **SQL Editor**, run `insert into public.admins (email) values ('your@email.com');`
3. Optionally delete the `admin@example.com` user and its row in `admins`.

## What you can do in the admin

- **Caravans**: add, edit, duplicate and delete. Upload photos straight from your phone (gallery or camera), reorder them, pick the cover photo and tap to set the crop. Mark a caravan available, reserved, sold or hidden, feature it on the home page, or move it up and down the list.
- **Orders**: every checkout appears here. Change the status (new, contacted, paid, completed, cancelled), call, email or WhatsApp the customer, export to CSV.
- **Enquiries**: contact messages and "Sell your caravan" valuation requests.
- **Reviews**: reviews left on the website wait for your approval. You can also add, edit and hide reviews.
- **Gallery**: upload, caption, categorise, reorder and delete gallery photos.
- **Settings**: business name, order email, phone, WhatsApp, address, opening hours, map location, and your admin password.

If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set, they override the built-in project (see `.env.example`).

Orders and enquiries are also emailed to the **order email** through FormSubmit.co. The first time, FormSubmit sends you an activation email. Click it once.

To add another admin, run in the SQL Editor:
`insert into public.admins (email) values ('their@email.com');` then create their user under Authentication.
