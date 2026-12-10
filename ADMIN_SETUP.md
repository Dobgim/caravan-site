# Admin dashboard setup

The admin lives at **`/admin`** (for example `https://your-site.vercel.app/admin`).

Until Supabase is connected it runs in **demo mode**: password `admin123`, and changes are saved only in that browser. Customers will not see them.

## Go live (about 10 minutes, free)

1. Create a free project at <https://supabase.com> (choose the London region).
2. Open **SQL Editor > New query** and paste all of [`supabase/schema.sql`](supabase/schema.sql).
   On line 9, change `you@example.com` to **your own email**, then click **Run**.
3. Open **Authentication > Users > Add user > Create new user**. Use the same email and a strong password, and tick **Auto Confirm User**.
4. Recommended: **Authentication > Sign In / Providers > Email**, turn off **Allow new users to sign up**.
5. Open **Project Settings > API** and copy the **Project URL** and the **anon public** key.
6. In **Vercel > your project > Settings > Environment Variables**, add:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key

   Then go to **Deployments** and click **Redeploy**.
   (To run it on your computer, put the same two lines in a `.env.local` file. See `.env.example`.)
7. Visit `/admin`, sign in, then open **Settings** and enter your real phone, email and address.

## What you can do in the admin

- **Caravans**: add, edit, duplicate and delete. Upload photos straight from your phone (gallery or camera), reorder them, pick the cover photo and tap to set the crop. Mark a caravan available, reserved, sold or hidden, feature it on the home page, or move it up and down the list.
- **Orders**: every checkout appears here. Change the status (new, contacted, paid, completed, cancelled), call, email or WhatsApp the customer, export to CSV.
- **Enquiries**: contact messages and "Sell your caravan" valuation requests.
- **Reviews**: reviews left on the website wait for your approval. You can also add, edit and hide reviews.
- **Gallery**: upload, caption, categorise, reorder and delete gallery photos.
- **Settings**: business name, order email, phone, WhatsApp, address, opening hours, map location, and your admin password.

Orders and enquiries are also emailed to the **order email** through FormSubmit.co. The first time, FormSubmit sends you an activation email. Click it once.

To add another admin, run in the SQL Editor:
`insert into public.admins (email) values ('their@email.com');` then create their user under Authentication.
