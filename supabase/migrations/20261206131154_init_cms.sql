-- INEVITA content, consultations and admin access.

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

-- An admin can see their own row (used by the app to confirm access).
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Shared trigger
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Services
-- ---------------------------------------------------------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  capabilities text[] not null default '{}',
  color text not null default 'lime' check (color in ('lime', 'surface', 'ink', 'amber')),
  position integer not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger services_touch before update on public.services
  for each row execute function public.touch_updated_at();
alter table public.services enable row level security;

create policy "services public read" on public.services
  for select to anon, authenticated using (visible or public.is_admin());
create policy "services admin insert" on public.services
  for insert to authenticated with check (public.is_admin());
create policy "services admin update" on public.services
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "services admin delete" on public.services
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Projects (the Work page and case studies)
-- ---------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(title) between 1 and 120),
  client text not null default '' check (char_length(client) <= 120),
  year text not null default '' check (char_length(year) <= 10),
  kind text not null default '' check (char_length(kind) <= 120),
  services text[] not null default '{}',
  brief text not null default '' check (char_length(brief) <= 5000),
  deliverables text[] not null default '{}',
  cover_url text,
  gallery text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();
alter table public.projects enable row level security;

create policy "projects public read" on public.projects
  for select to anon, authenticated using (status = 'published' or public.is_admin());
create policy "projects admin insert" on public.projects
  for insert to authenticated with check (public.is_admin());
create policy "projects admin update" on public.projects
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "projects admin delete" on public.projects
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Consultation and contact requests
-- ---------------------------------------------------------------------------
create table public.consultations (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'consultation' check (kind in ('consultation', 'contact')),
  name text not null,
  email text not null,
  company text,
  services text[] not null default '{}',
  preferred_date text,
  preferred_time text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'scheduled', 'completed')),
  notes text,
  created_at timestamptz not null default now()
);
create index consultations_created_idx on public.consultations (created_at desc);
alter table public.consultations enable row level security;

-- Anyone can submit the form, but only with sane values and no admin fields.
create policy "consultations public insert" on public.consultations
  for insert to anon, authenticated
  with check (
    status = 'new'
    and notes is null
    and char_length(name) between 1 and 100
    and char_length(email) between 3 and 200
    and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'
    and char_length(message) between 1 and 4000
    and coalesce(char_length(company), 0) <= 150
    and coalesce(char_length(preferred_date), 0) <= 20
    and coalesce(char_length(preferred_time), 0) <= 40
    and cardinality(services) <= 10
  );
create policy "consultations admin read" on public.consultations
  for select to authenticated using (public.is_admin());
create policy "consultations admin update" on public.consultations
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "consultations admin delete" on public.consultations
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Site settings (single row, safe to read publicly)
-- ---------------------------------------------------------------------------
create table public.settings (
  id integer primary key default 1 check (id = 1),
  public_email text not null default 'hello@inevita.com',
  site_title text not null default 'Inevita',
  site_description text not null default 'Inevita is an agency for brands that want to feel inevitable.',
  time_options text[] not null default array[
    'Morning (8:00 to 12:00)',
    'Afternoon (12:00 to 17:00)',
    'Evening (17:00 to 19:00)'
  ],
  notify_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger settings_touch before update on public.settings
  for each row execute function public.touch_updated_at();
alter table public.settings enable row level security;

create policy "settings public read" on public.settings
  for select to anon, authenticated using (true);
create policy "settings admin update" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Media storage for project images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
on conflict (id) do nothing;

create policy "media public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');
create policy "media admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Seed content (the copy already on the live site)
-- ---------------------------------------------------------------------------
insert into public.settings (id) values (1) on conflict do nothing;

insert into public.services (name, description, capabilities, color, position) values
('Brand & Cultural Strategy',
 'We help brands define who they are, understand the audiences they serve and identify opportunities to strengthen their relevance and positioning.',
 array['Brand positioning and identity direction','Brand communication and messaging','Cultural research and audience insights','Creative direction','Campaign strategy and concept development'],
 'lime', 1),
('Video Production',
 'We transform ideas into compelling visual stories through considered cinematography, creative direction and professional production.',
 array['Brand commercials','Campaign and promotional videos','Product films and advertisements','Documentary and interview production','Event videography','Photography and visual content','Video editing and post-production'],
 'surface', 2),
('Social Content Creation',
 'We develop platform-native content that helps brands communicate consistently, capture attention and build meaningful connections with their audiences.',
 array['Short-form video and Reels','Social-first campaign content','Content series and recurring formats','Creator-led and UGC-style content','Product and lifestyle content','Content repurposing and adaptation','Monthly content production'],
 'ink', 3),
('Motion Design & AI Content Creation',
 'We explore motion, digital design and emerging creative technologies to expand how brands communicate, visualise ideas and engage audiences.',
 array['Motion graphics and animated typography','2D and 3D visual design','AI-assisted creative development','Generative imagery and video','Product visualisation','Experimental visual storytelling','AI-enhanced campaign assets'],
 'amber', 4);

insert into public.projects (slug, title, client, year, kind, services, status, position) values
('aurelia', 'Aurelia', 'Aurelia', '2026', 'Identity / Web', array['Brand & Cultural Strategy'], 'published', 1),
('kasi-eats', 'Kasi Eats', 'Kasi Eats', '2026', 'Product / Motion', array['Motion Design & AI Content Creation'], 'published', 2),
('northbound', 'Northbound', 'Northbound', '2025', 'Strategy / Brand', array['Brand & Cultural Strategy'], 'published', 3),
('ondine', 'Ondine', 'Ondine', '2025', 'Web Experience', array['Brand & Cultural Strategy'], 'published', 4);
