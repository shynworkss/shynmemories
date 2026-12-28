-- SHYN Memories — Initial Relational Schema
-- Target: PostgreSQL 15+ / Supabase

create extension if not exists "pgcrypto";

-- Private schema for internal security helpers (not exposed via PostgREST Data API)
create schema if not exists shyn_internal;
revoke all on schema shyn_internal from public;

-- =============================================================================
-- 1. ORGANISATIONS & USERS
-- =============================================================================

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text,
  avatar_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.organisation_members (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('platform_owner', 'studio_admin', 'media_manager')),
  status text not null default 'active' check (status in ('active', 'invited', 'suspended')),
  created_at timestamptz not null default now(),
  unique (organisation_id, user_id)
);

create index if not exists idx_org_members_user on public.organisation_members(user_id);
create index if not exists idx_org_members_org on public.organisation_members(organisation_id);

-- =============================================================================
-- 2. WEDDING PROJECTS & CONTENT
-- =============================================================================

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  slug text not null unique,
  is_demo boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  couple_name_one text not null,
  couple_name_two text not null,
  display_title text not null,
  invitation_line text not null default 'Together with their families',
  story_intro text,
  story_video_url text,
  story_video_poster_url text,
  closing_message text not null default 'With love and gratitude, thank you for celebrating with us.',
  wedding_date timestamptz not null,
  timezone text not null default 'Asia/Kolkata',
  theme_key text not null default 'watercolor_invitation' check (
    theme_key in ('watercolor_invitation', 'minimal_editorial', 'botanical_garden', 'dark_cinematic', 'traditional_heritage')
  ),
  theme_config jsonb not null default '{}'::jsonb,
  cover_image_url text,
  cover_image_alt text,
  illustration_url text,
  illustration_alt text,
  public_enabled boolean not null default false,
  memories_enabled boolean not null default false,
  no_index boolean not null default false,
  seo_title text,
  seo_description text,
  og_image_url text,
  rsvp_enabled boolean not null default true,
  rsvp_deadline timestamptz,
  rsvp_config jsonb not null default '{}'::jsonb,
  access_mode text not null default 'passcode' check (
    access_mode in ('passcode', 'couple_only', 'invite_token', 'public_selected')
  ),
  download_policy text not null default 'web_only' check (
    download_policy in ('disabled', 'web_only', 'high_res', 'selected_videos', 'all_originals')
  ),
  hosting_start_at timestamptz not null default now(),
  hosting_end_at timestamptz not null default (now() + interval '1 year'),
  retention_status text not null default 'active' check (
    retention_status in ('active', 'grace_period', 'expired', 'renewed')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_weddings_org on public.weddings(organisation_id);
create index if not exists idx_weddings_slug on public.weddings(slug);
create index if not exists idx_weddings_status_public on public.weddings(status, public_enabled);

create table if not exists public.wedding_clients (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  access_level text not null default 'owner' check (access_level in ('owner', 'reviewer')),
  created_at timestamptz not null default now(),
  unique (wedding_id, user_id)
);

create index if not exists idx_wedding_clients_user on public.wedding_clients(user_id);

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  address_line text not null,
  city text not null,
  state text not null,
  postal_code text,
  country text not null default 'India',
  latitude double precision,
  longitude double precision,
  google_place_id text,
  google_maps_url text,
  embed_enabled boolean not null default true,
  parking_notes text,
  arrival_notes text,
  contact_phone text,
  created_at timestamptz not null default now()
);

create index if not exists idx_venues_wedding on public.venues(wedding_id);

create table if not exists public.story_entries (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  title text not null,
  body text not null,
  event_date_label text not null,
  image_url text,
  image_alt text,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_story_entries_wedding on public.story_entries(wedding_id, sort_order);

create table if not exists public.wedding_events (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  event_type text not null check (
    event_type in ('haldi', 'mehendi', 'sangeet', 'muhurtham', 'wedding', 'reception', 'custom')
  ),
  title text not null,
  slug text not null,
  caption text not null default '',
  description text not null default '',
  event_date date not null,
  start_time time not null,
  end_time time,
  timezone text not null default 'Asia/Kolkata',
  venue_id uuid references public.venues(id) on delete set null,
  cover_image_url text,
  cover_image_alt text,
  accent_config jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  unique (wedding_id, slug)
);

create index if not exists idx_wedding_events_wedding on public.wedding_events(wedding_id, sort_order);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true
);

create index if not exists idx_faqs_wedding on public.faqs(wedding_id, sort_order);

-- =============================================================================
-- 3. SCHEDULE & RSVPs
-- =============================================================================

create table if not exists public.schedule_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  event_id uuid references public.wedding_events(id) on delete set null,
  venue_id uuid references public.venues(id) on delete set null,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  timezone text not null default 'Asia/Kolkata',
  sort_order integer not null default 0,
  is_visible boolean not null default true
);

create index if not exists idx_schedule_items_wedding on public.schedule_items(wedding_id, starts_at, sort_order);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_name text not null,
  phone_normalised text,
  email_normalised text,
  attendance_status text not null check (attendance_status in ('yes', 'no', 'maybe')),
  guest_count integer not null default 1 check (guest_count >= 1 and guest_count <= 20),
  attending_event_ids uuid[] not null default '{}',
  message text,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_rsvps_wedding on public.rsvps(wedding_id, created_at desc);
create unique index if not exists uq_rsvps_wedding_phone
  on public.rsvps(wedding_id, phone_normalised)
  where phone_normalised is not null;
create unique index if not exists uq_rsvps_wedding_email
  on public.rsvps(wedding_id, email_normalised)
  where email_normalised is not null;

-- =============================================================================
-- 4. MEDIA, GALLERIES & PRIVATE ACCESS
-- =============================================================================

create table if not exists public.galleries (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  event_id uuid references public.wedding_events(id) on delete set null,
  title text not null,
  slug text not null,
  description text not null default '',
  collection_type text not null check (
    collection_type in (
      'haldi', 'mehendi', 'sangeet', 'muhurtham', 'wedding', 'reception',
      'portraits', 'bts', 'reels', 'films', 'traditional_video'
    )
  ),
  is_private boolean not null default true,
  allow_download boolean not null default true,
  cover_media_id uuid,
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (wedding_id, slug)
);

create index if not exists idx_galleries_wedding on public.galleries(wedding_id, sort_order);

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  gallery_id uuid not null references public.galleries(id) on delete cascade,
  media_type text not null check (media_type in ('photo', 'video')),
  title text not null,
  caption text,
  alt_text text not null default '',
  orientation text not null default 'landscape' check (orientation in ('portrait', 'landscape', 'square')),
  width integer,
  height integer,
  duration_seconds integer,
  file_size_bytes bigint not null default 0,
  mime_type text,
  original_filename text,
  storage_provider text not null default 'supabase' check (storage_provider in ('supabase', 'r2', 'demo')),
  storage_bucket text not null default 'wedding-media',
  storage_key text not null,
  thumbnail_key text,
  video_provider text check (video_provider in ('mux', 'supabase', 'demo')),
  video_asset_id text,
  playback_id text,
  original_download_enabled boolean not null default false,
  approval_status text not null default 'draft' check (
    approval_status in ('draft', 'review', 'approved', 'published', 'rejected')
  ),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_items_wedding_gallery on public.media_items(wedding_id, gallery_id, sort_order);
create index if not exists idx_media_items_published on public.media_items(wedding_id, is_published, approval_status);

create table if not exists public.media_favourites (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  media_item_id uuid not null references public.media_items(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  guest_session_id text,
  created_at timestamptz not null default now(),
  check (user_id is not null or guest_session_id is not null)
);

create unique index if not exists uq_media_fav_user
  on public.media_favourites(media_item_id, user_id)
  where user_id is not null;
create unique index if not exists uq_media_fav_guest
  on public.media_favourites(media_item_id, guest_session_id)
  where guest_session_id is not null;

create table if not exists public.gallery_access_codes (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  code_hash text not null,
  label text not null default 'Shared Guest Passcode',
  expires_at timestamptz,
  revoked_at timestamptz,
  failed_attempt_count integer not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_access_codes_wedding on public.gallery_access_codes(wedding_id);

create table if not exists public.gallery_access_tokens (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  token_hash text not null unique,
  label text not null,
  permissions jsonb not null default '{"can_download": true}'::jsonb,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_access_tokens_wedding on public.gallery_access_tokens(wedding_id);

-- =============================================================================
-- 5. PLATFORM OPERATIONS, AUDIT & RETENTION
-- =============================================================================

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  wedding_id uuid references public.weddings(id) on delete set null,
  actor_user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_org on public.audit_logs(organisation_id, created_at desc);
create index if not exists idx_audit_logs_wedding on public.audit_logs(wedding_id, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  recipient text not null,
  channel text not null check (channel in ('email', 'whatsapp')),
  template_key text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped_unconfigured')),
  provider_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_wedding on public.notifications(wedding_id, created_at desc);

create table if not exists public.subscription_or_hosting_records (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  plan_name text not null default 'SHYN Signature (1 Year)',
  start_at timestamptz not null default now(),
  end_at timestamptz not null default (now() + interval '1 year'),
  status text not null default 'active' check (status in ('active', 'grace_period', 'expired', 'renewed')),
  grace_period_days integer not null default 30,
  storage_limit_bytes bigint not null default 53687091200, -- 50 GB
  created_at timestamptz not null default now()
);

create index if not exists idx_hosting_records_wedding on public.subscription_or_hosting_records(wedding_id);

-- Updated_at trigger
create or replace function shyn_internal.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_weddings_updated_at on public.weddings;
create trigger trg_weddings_updated_at
before update on public.weddings
for each row execute function shyn_internal.set_updated_at();

drop trigger if exists trg_rsvps_updated_at on public.rsvps;
create trigger trg_rsvps_updated_at
before update on public.rsvps
for each row execute function shyn_internal.set_updated_at();
