-- ============================================================================
-- SNAPSPACE — Production PostgreSQL / Supabase Database Schema
-- Privacy-first: large images are stored in Supabase Storage buckets,
-- never as binary blobs inside PostgreSQL.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles (Optional registered accounts; guests need no account)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  preferences_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved Custom Theme Presets & Favorites
create table if not exists public.theme_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  base_theme_id text not null,
  overrides_json jsonb not null default '{}'::jsonb,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_theme_presets_user on public.theme_presets(user_id);

-- 3. Events (First-class Event Mode)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  organiser_id uuid references public.profiles(id) on delete set null,
  slug text not null unique,
  name text not null,
  description text,
  event_date date,
  logo_url text,
  theme_id text not null default 'korean-life4cuts',
  custom_theme_json jsonb not null default '{}'::jsonb,
  allowed_layouts text[] not null default array['strip-4','grid-2x2','polaroid-collage'],
  allowed_filters text[] not null default array['none','vintage','warm','bw','soft','film'],
  frame_text text,
  watermark_text text,
  access_mode text not null default 'public' check (access_mode in ('public', 'unlisted', 'password')),
  password_hash text,
  expires_at timestamptz,
  gallery_enabled boolean not null default true,
  gallery_moderation boolean not null default true,
  gallery_public boolean not null default false,
  download_formats text[] not null default array['png','jpeg'],
  status text not null default 'published' check (status in ('draft', 'published', 'paused', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_events_slug on public.events(slug);
create index if not exists idx_events_organiser on public.events(organiser_id);

-- 4. Photo Sessions (Anonymous or linked to user / event)
create table if not exists public.photo_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_id uuid references public.events(id) on delete cascade,
  theme_id text not null,
  layout_id text not null,
  shot_count int not null default 4,
  created_at timestamptz not null default now()
);

create index if not exists idx_sessions_event on public.photo_sessions(event_id);

-- 5. Personal Library Saved Compositions (Storage references only)
create table if not exists public.saved_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid references public.photo_sessions(id) on delete set null,
  title text,
  storage_path text not null,
  thumbnail_path text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_photos_user on public.saved_photos(user_id);

-- 6. Shared Event Gallery Submissions (Opt-in + Moderation)
create table if not exists public.gallery_submissions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  session_id uuid references public.photo_sessions(id) on delete set null,
  author_name text not null default 'Guest',
  caption text,
  storage_path text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_gallery_event_status on public.gallery_submissions(event_id, status);

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.theme_presets enable row level security;
alter table public.events enable row level security;
alter table public.photo_sessions enable row level security;
alter table public.saved_photos enable row level security;
alter table public.gallery_submissions enable row level security;

-- Profiles: users manage only their own profile
create policy "profiles_self" on public.profiles
  for all using (auth.uid() = id);

-- Theme presets: users manage only their own presets
create policy "theme_presets_owner" on public.theme_presets
  for all using (auth.uid() = user_id);

-- Events: public/unlisted readable by anyone; mutations restricted to organiser
create policy "events_read_published" on public.events
  for select using (status = 'published' or auth.uid() = organiser_id);

create policy "events_organiser_manage" on public.events
  for all using (auth.uid() = organiser_id);

-- Saved photos: private to owner
create policy "saved_photos_owner" on public.saved_photos
  for all using (auth.uid() = user_id);

-- Gallery submissions: anyone can opt-in insert for published gallery-enabled events;
-- only approved items visible when gallery_public = true, or all items to organiser
create policy "gallery_insert_optin" on public.gallery_submissions
  for insert with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.status = 'published' and e.gallery_enabled = true
    )
  );

create policy "gallery_read_approved_or_organiser" on public.gallery_submissions
  for select using (
    (status = 'approved' and exists (
      select 1 from public.events e where e.id = event_id and e.gallery_public = true
    ))
    or exists (
      select 1 from public.events e where e.id = event_id and e.organiser_id = auth.uid()
    )
  );

create policy "gallery_organiser_moderate" on public.gallery_submissions
  for update using (
    exists (
      select 1 from public.events e where e.id = event_id and e.organiser_id = auth.uid()
    )
  );
