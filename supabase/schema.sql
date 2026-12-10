-- =====================================================================
--  Affordable Caravans UK - Supabase setup
--  Paste this whole file into Supabase > SQL Editor > New query > Run.
--  Safe to run more than once.
-- =====================================================================

-- 1) Who is allowed into /admin ---------------------------------------
create table if not exists public.admins (email text primary key);
-- >>> CHANGE THIS to the email you will sign in with <<<
insert into public.admins (email) values ('you@example.com') on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- 2) Tables ------------------------------------------------------------
create table if not exists public.caravans (
  id text primary key default gen_random_uuid()::text,
  slug text unique not null,
  name text not null,
  year int not null default 2015,
  price numeric not null default 0,
  berths int not null default 4,
  layout text not null default '',
  axle text not null default 'Single',
  length text not null default '',
  mtplm int not null default 0,
  condition text not null default 'Very good',
  images text[] not null default '{}',
  focus text default 'center 50%',
  summary text not null default '',
  features text[] not null default '{}',
  badge text,
  status text not null default 'available' check (status in ('available','reserved','sold','hidden')),
  featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id text primary key default gen_random_uuid()::text,
  src text not null,
  caption text not null default '',
  tag text not null default 'Stock',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  town text not null default '',
  rating int not null default 5 check (rating between 1 and 5),
  text text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key default gen_random_uuid()::text,
  ref text not null,
  name text not null,
  email text not null,
  phone text not null default '',
  postcode text not null default '',
  fulfilment text not null default '',
  payment text not null default '',
  items jsonb not null default '[]',
  total numeric not null default 0,
  notes text not null default '',
  status text not null default 'new' check (status in ('new','contacted','paid','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id text primary key default gen_random_uuid()::text,
  type text not null default 'Contact',
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  data jsonb not null default '{}',
  status text not null default 'new' check (status in ('new','read','replied')),
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id text primary key,
  data jsonb not null default '{}'
);

-- 3) Row level security ------------------------------------------------
alter table public.admins    enable row level security;
alter table public.caravans  enable row level security;
alter table public.gallery   enable row level security;
alter table public.reviews   enable row level security;
alter table public.orders    enable row level security;
alter table public.enquiries enable row level security;
alter table public.settings  enable row level security;

do $$
declare r record;
begin
  -- clear old policies so this script can be re-run
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
           and tablename in ('admins','caravans','gallery','reviews','orders','enquiries','settings') loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- admins: only admins can see the list
create policy admins_read on public.admins for select using (public.is_admin());

-- public catalogue: anyone can read, only admins can change
create policy caravans_read  on public.caravans for select using (true);
create policy caravans_admin on public.caravans for all using (public.is_admin()) with check (public.is_admin());
create policy gallery_read   on public.gallery  for select using (true);
create policy gallery_admin  on public.gallery  for all using (public.is_admin()) with check (public.is_admin());
create policy settings_read  on public.settings for select using (true);
create policy settings_admin on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- reviews: visitors see approved ones and can submit new ones for approval
create policy reviews_read   on public.reviews for select using (approved or public.is_admin());
create policy reviews_submit on public.reviews for insert with check (approved = false or public.is_admin());
create policy reviews_admin  on public.reviews for update using (public.is_admin()) with check (public.is_admin());
create policy reviews_delete on public.reviews for delete using (public.is_admin());

-- orders & enquiries: visitors can only create; admins see and manage
create policy orders_submit    on public.orders    for insert with check (status = 'new' or public.is_admin());
create policy orders_admin     on public.orders    for select using (public.is_admin());
create policy orders_update    on public.orders    for update using (public.is_admin()) with check (public.is_admin());
create policy orders_delete    on public.orders    for delete using (public.is_admin());
create policy enquiries_submit on public.enquiries for insert with check (status = 'new' or public.is_admin());
create policy enquiries_admin  on public.enquiries for select using (public.is_admin());
create policy enquiries_update on public.enquiries for update using (public.is_admin()) with check (public.is_admin());
create policy enquiries_delete on public.enquiries for delete using (public.is_admin());

-- 3b) Table access for the website's roles (row level security above still applies)
grant usage on schema public to anon, authenticated;
grant select on public.caravans, public.gallery, public.settings, public.reviews to anon, authenticated;
grant insert on public.orders, public.enquiries, public.reviews to anon, authenticated;
grant select, insert, update, delete on public.caravans, public.gallery, public.settings, public.reviews, public.orders, public.enquiries to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 4) Photo storage -----------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

drop policy if exists media_admin_insert on storage.objects;
drop policy if exists media_admin_update on storage.objects;
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_insert on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy media_admin_update on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy media_admin_delete on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- 5) Starter stock (edit or delete these from /admin) -------------------
insert into public.caravans (id, slug, name, year, price, berths, layout, axle, length, mtplm, condition, images, focus, summary, features, badge, status, featured, sort) values
  ($$bowmere-4-berth$$, $$bowmere-4-berth$$, $$Bowmere 4-Berth$$, 2008, 6495, 4, $$Front lounge, end washroom$$, $$Single$$, $$7.1 m$$, 1380, $$Very good$$, array[$$/images/bowmere-front.jpg$$]::text[], $$center 40%$$, $$Clean, dry and ready to tow. Panoramic front windows and a bright, airy lounge.$$, array[$$Damp tested$$,$$Motor mover$$,$$Full awning$$,$$Alarm fitted$$,$$Gas and electric hob$$,$$Blown-air heating$$]::text[], $$Just in$$, $$available$$, false, 1),
  ($$lunar-quasar-fixed-bed$$, $$lunar-quasar-fixed-bed$$, $$Lunar Quasar Fixed Bed$$, 2021, 17995, 4, $$Fixed island bed, front lounge$$, $$Single$$, $$7.6 m$$, 1550, $$Excellent$$, array[$$/images/quasar2.jpg$$,$$/images/quasar3.jpg$$,$$/images/quasar1.jpg$$]::text[], $$center 60%$$, $$Nearly new with balance of warranty. Island bed, large wardrobe and Alde heating.$$, array[$$Alde wet heating$$,$$Island bed$$,$$Solar panel$$,$$Tracker$$,$$Smart TV point$$,$$Remaining warranty$$]::text[], $$Featured$$, $$available$$, true, 2),
  ($$bailey-pageant-monarch-awning$$, $$bailey-pageant-monarch-awning$$, $$Bailey Pageant Monarch$$, 2004, 4250, 2, $$Front lounge, end kitchen$$, $$Single$$, $$5.9 m$$, 1150, $$Good$$, array[$$/images/kampa.jpg$$]::text[], $$center 45%$$, $$Light, easy tow two-berth supplied with an inflatable porch awning.$$, array[$$Inflatable awning$$,$$Damp tested$$,$$Fridge$$,$$Shower$$,$$Easy tow weight$$]::text[], null, $$available$$, false, 3),
  ($$bailey-pageant-monarch-2$$, $$bailey-pageant-monarch-2$$, $$Bailey Pageant Monarch S5$$, 2006, 4795, 2, $$Front lounge, end washroom$$, $$Single$$, $$6.0 m$$, 1180, $$Very good$$, array[$$/images/pageant-jag.jpg$$]::text[], $$35% 40%$$, $$A tidy, well kept tourer, ideal for first-time caravanners.$$, array[$$Damp tested$$,$$Spare wheel$$,$$Microwave$$,$$Hitch lock$$,$$Water barrel$$]::text[], null, $$available$$, false, 4),
  ($$bailey-pageant-family$$, $$bailey-pageant-family$$, $$Bailey Pageant Champagne$$, 2007, 5495, 4, $$Front lounge, rear bunks$$, $$Single$$, $$6.8 m$$, 1290, $$Good$$, array[$$/images/pageant-westbay.jpg$$]::text[], $$30% 40%$$, $$Family layout with fixed rear bunks. Serviced and road ready.$$, array[$$Fixed bunks$$,$$Damp tested$$,$$Oven and grill$$,$$Heater$$,$$Awning rail$$]::text[], null, $$reserved$$, false, 5),
  ($$compact-2-berth-tourer$$, $$compact-2-berth-tourer$$, $$Compact 2-Berth Tourer$$, 2019, 9950, 2, $$Rear double, front kitchen$$, $$Single$$, $$4.6 m$$, 900, $$Excellent$$, array[$$/images/egirdir2.jpg$$,$$/images/egirdir1.jpg$$]::text[], $$70% 70%$$, $$Lightweight and towable by most family cars. Garage storage friendly.$$, array[$$Under 1 tonne$$,$$Low profile$$,$$Solar ready$$,$$Leisure battery$$,$$LED lighting$$]::text[], $$Light tow$$, $$available$$, false, 6),
  ($$lightweight-urban-tourer$$, $$lightweight-urban-tourer$$, $$Lightweight Urban Tourer$$, 2017, 8495, 2, $$End bedroom, side kitchen$$, $$Single$$, $$4.9 m$$, 950, $$Very good$$, array[$$/images/bmw.jpg$$]::text[], $$70% 55%$$, $$Modern, rounded design with a big rear window. Great for weekends away.$$, array[$$Low weight$$,$$Wheel lock$$,$$Mains hook-up$$,$$Outdoor socket$$,$$Damp tested$$]::text[], null, $$available$$, false, 7),
  ($$family-5-berth-tourer$$, $$family-5-berth-tourer$$, $$Family 5-Berth Tourer$$, 2012, 7250, 5, $$Side dinette, end washroom$$, $$Single$$, $$7.3 m$$, 1450, $$Good$$, array[$$/images/caravana.jpg$$]::text[], $$30% 50%$$, $$Space for the whole family. Stored on hardstanding and covered over winter.$$, array[$$5 berths$$,$$Side dinette$$,$$Damp tested$$,$$Cover included$$,$$Motor mover$$]::text[], null, $$available$$, false, 8),
  ($$retro-classic-project$$, $$retro-classic-project$$, $$Retro Classic 1970s$$, 1976, 1950, 3, $$Front lounge, rear kitchen$$, $$Single$$, $$4.3 m$$, 800, $$Project$$, array[$$/images/lewes.jpg$$]::text[], $$40% 70%$$, $$Characterful vintage tourer. Perfect for a glamping or restoration project.$$, array[$$Vintage styling$$,$$Sound chassis$$,$$New tyres$$,$$Sold as seen$$]::text[], $$Project$$, $$available$$, false, 9)
on conflict (id) do nothing;

insert into public.gallery (id, src, caption, tag, sort) values
  ($$gallery-1$$, $$/images/quasar3.jpg$$, $$Lunar Quasar$$, $$Stock$$, 1),
  ($$gallery-2$$, $$/images/ingleborough.jpg$$, $$Yorkshire Dales$$, $$Places$$, 2),
  ($$gallery-3$$, $$/images/kampa.jpg$$, $$Pitched with awning$$, $$On site$$, 3),
  ($$gallery-4$$, $$/images/sennen.jpg$$, $$Cornish coast$$, $$Places$$, 4),
  ($$gallery-5$$, $$/images/egirdir1.jpg$$, $$Light tow adventures$$, $$On the road$$, 5),
  ($$gallery-6$$, $$/images/camelford.jpg$$, $$Club site, Cornwall$$, $$On site$$, 6),
  ($$gallery-7$$, $$/images/bowmere-front.jpg$$, $$Bowmere 4-Berth$$, $$Stock$$, 7),
  ($$gallery-8$$, $$/images/swaledale.jpg$$, $$Swaledale roads$$, $$Places$$, 8),
  ($$gallery-9$$, $$/images/glamping.jpg$$, $$Summer pitch$$, $$On site$$, 9),
  ($$gallery-10$$, $$/images/a887.jpg$$, $$Highland touring$$, $$On the road$$, 10),
  ($$gallery-11$$, $$/images/quasar1.jpg$$, $$Quasar rear view$$, $$Stock$$, 11),
  ($$gallery-12$$, $$/images/tintagel.jpg$$, $$Tintagel$$, $$Places$$, 12),
  ($$gallery-13$$, $$/images/bmw.jpg$$, $$Motorway ready$$, $$On the road$$, 13),
  ($$gallery-14$$, $$/images/tewkesbury.jpg$$, $$Riverside site$$, $$On site$$, 14),
  ($$gallery-15$$, $$/images/lewes.jpg$$, $$1970s classic$$, $$Stock$$, 15),
  ($$gallery-16$$, $$/images/dales-nov.jpg$$, $$November morning$$, $$Places$$, 16)
on conflict (id) do nothing;
