-- SHYN Memories — Row Level Security Policies & Private Storage Configuration

-- =============================================================================
-- 1. INTERNAL SECURITY HELPER FUNCTIONS (non-exposed schema)
-- =============================================================================

create or replace function shyn_internal.has_org_role(
  target_org_id uuid,
  allowed_roles text[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.organisation_members om
      where om.organisation_id = target_org_id
        and om.user_id = (select auth.uid())
        and om.status = 'active'
        and om.role = any(allowed_roles)
    );
$$;

create or replace function shyn_internal.is_wedding_staff(
  target_wedding_id uuid,
  allowed_roles text[] default array['platform_owner', 'studio_admin', 'media_manager']
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.weddings w
      join public.organisation_members om
        on om.organisation_id = w.organisation_id
      where w.id = target_wedding_id
        and om.user_id = (select auth.uid())
        and om.status = 'active'
        and om.role = any(allowed_roles)
    );
$$;

create or replace function shyn_internal.is_wedding_client(target_wedding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.wedding_clients wc
      where wc.wedding_id = target_wedding_id
        and wc.user_id = (select auth.uid())
    );
$$;

create or replace function shyn_internal.is_public_wedding(target_wedding_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.weddings w
    where w.id = target_wedding_id
      and w.status = 'published'
      and w.public_enabled = true
  );
$$;

revoke all on function shyn_internal.has_org_role(uuid, text[]) from public;
revoke all on function shyn_internal.is_wedding_staff(uuid, text[]) from public;
revoke all on function shyn_internal.is_wedding_client(uuid) from public;
revoke all on function shyn_internal.is_public_wedding(uuid) from public;

grant usage on schema shyn_internal to authenticated, anon;
grant execute on function shyn_internal.has_org_role(uuid, text[]) to authenticated;
grant execute on function shyn_internal.is_wedding_staff(uuid, text[]) to authenticated;
grant execute on function shyn_internal.is_wedding_client(uuid) to authenticated;
grant execute on function shyn_internal.is_public_wedding(uuid) to authenticated, anon;

-- =============================================================================
-- 2. ENABLE RLS ON EVERY TABLE
-- =============================================================================

alter table public.organisations enable row level security;
alter table public.profiles enable row level security;
alter table public.organisation_members enable row level security;
alter table public.weddings enable row level security;
alter table public.wedding_clients enable row level security;
alter table public.venues enable row level security;
alter table public.story_entries enable row level security;
alter table public.wedding_events enable row level security;
alter table public.faqs enable row level security;
alter table public.schedule_items enable row level security;
alter table public.rsvps enable row level security;
alter table public.galleries enable row level security;
alter table public.media_items enable row level security;
alter table public.media_favourites enable row level security;
alter table public.gallery_access_codes enable row level security;
alter table public.gallery_access_tokens enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.subscription_or_hosting_records enable row level security;

-- =============================================================================
-- 3. POLICIES
-- =============================================================================

-- Organisations
create policy "org_members_read_org"
  on public.organisations for select to authenticated
  using (shyn_internal.has_org_role(id, array['platform_owner', 'studio_admin', 'media_manager']));

-- Profiles
create policy "users_read_own_profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "users_update_own_profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Organisation Members (only platform_owner can manage team)
create policy "staff_read_own_org_members"
  on public.organisation_members for select to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin']));

create policy "owner_manage_org_members"
  on public.organisation_members for all to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner']))
  with check (shyn_internal.has_org_role(organisation_id, array['platform_owner']));

-- Weddings
create policy "public_read_published_weddings"
  on public.weddings for select to anon, authenticated
  using (status = 'published' and public_enabled = true);

create policy "staff_read_weddings"
  on public.weddings for select to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin', 'media_manager']));

create policy "client_read_own_weddings"
  on public.weddings for select to authenticated
  using (shyn_internal.is_wedding_client(id));

create policy "staff_insert_weddings"
  on public.weddings for insert to authenticated
  with check (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin']));

create policy "staff_update_weddings"
  on public.weddings for update to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin']));

create policy "owner_delete_weddings"
  on public.weddings for delete to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner']));

-- Wedding Clients
create policy "staff_or_self_read_wedding_clients"
  on public.wedding_clients for select to authenticated
  using (
    (select auth.uid()) = user_id
    or shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin'])
  );

create policy "staff_manage_wedding_clients"
  on public.wedding_clients for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

-- Public invitation sub-tables (venues, story_entries, wedding_events, faqs, schedule_items)
create policy "public_read_venues"
  on public.venues for select to anon, authenticated
  using (shyn_internal.is_public_wedding(wedding_id));

create policy "staff_or_client_read_venues"
  on public.venues for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id) or shyn_internal.is_wedding_client(wedding_id));

create policy "staff_manage_venues"
  on public.venues for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

create policy "public_read_story"
  on public.story_entries for select to anon, authenticated
  using (is_visible = true and shyn_internal.is_public_wedding(wedding_id));

create policy "staff_or_client_read_story"
  on public.story_entries for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id) or shyn_internal.is_wedding_client(wedding_id));

create policy "staff_manage_story"
  on public.story_entries for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

create policy "public_read_events"
  on public.wedding_events for select to anon, authenticated
  using (is_visible = true and shyn_internal.is_public_wedding(wedding_id));

create policy "staff_or_client_read_events"
  on public.wedding_events for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id) or shyn_internal.is_wedding_client(wedding_id));

create policy "staff_manage_events"
  on public.wedding_events for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

create policy "public_read_faqs"
  on public.faqs for select to anon, authenticated
  using (is_visible = true and shyn_internal.is_public_wedding(wedding_id));

create policy "staff_or_client_read_faqs"
  on public.faqs for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id) or shyn_internal.is_wedding_client(wedding_id));

create policy "staff_manage_faqs"
  on public.faqs for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

create policy "public_read_schedule"
  on public.schedule_items for select to anon, authenticated
  using (is_visible = true and shyn_internal.is_public_wedding(wedding_id));

create policy "staff_or_client_read_schedule"
  on public.schedule_items for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id) or shyn_internal.is_wedding_client(wedding_id));

create policy "staff_manage_schedule"
  on public.schedule_items for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

-- RSVPs: NEVER readable by anon or media_manager! Insert handled by server API after Zod + rate limit.
create policy "admin_or_client_read_rsvps"
  on public.rsvps for select to authenticated
  using (
    shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin'])
    or shyn_internal.is_wedding_client(wedding_id)
  );

-- Galleries & Media Items
-- Public anon only sees galleries explicitly marked is_private = false AND published.
create policy "public_read_non_private_galleries"
  on public.galleries for select to anon, authenticated
  using (
    is_private = false
    and published_at is not null
    and shyn_internal.is_public_wedding(wedding_id)
  );

create policy "staff_or_client_read_galleries"
  on public.galleries for select to authenticated
  using (
    shyn_internal.is_wedding_staff(wedding_id)
    or shyn_internal.is_wedding_client(wedding_id)
  );

create policy "staff_manage_galleries"
  on public.galleries for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id))
  with check (shyn_internal.is_wedding_staff(wedding_id));

create policy "staff_or_client_read_media_items"
  on public.media_items for select to authenticated
  using (
    shyn_internal.is_wedding_staff(wedding_id)
    or (
      shyn_internal.is_wedding_client(wedding_id)
      and approval_status in ('review', 'approved', 'published')
    )
  );

create policy "staff_manage_media_items"
  on public.media_items for insert to authenticated
  with check (shyn_internal.is_wedding_staff(wedding_id));

create policy "staff_update_media_items"
  on public.media_items for update to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id))
  with check (shyn_internal.is_wedding_staff(wedding_id));

create policy "client_approve_media_items"
  on public.media_items for update to authenticated
  using (
    shyn_internal.is_wedding_client(wedding_id)
    and approval_status in ('review', 'approved', 'rejected')
  )
  with check (
    shyn_internal.is_wedding_client(wedding_id)
    and approval_status in ('review', 'approved', 'rejected')
  );

create policy "owner_or_admin_delete_media"
  on public.media_items for delete to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

-- Media Favourites
create policy "user_manage_own_favourites"
  on public.media_favourites for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Access codes & tokens: NEVER directly readable by anon or clients; managed by staff/server service role
create policy "staff_manage_access_codes"
  on public.gallery_access_codes for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

create policy "staff_manage_access_tokens"
  on public.gallery_access_tokens for all to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']))
  with check (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

-- Audit Logs (read-only for owner/admin; written via server service role)
create policy "owner_or_admin_read_audit_logs"
  on public.audit_logs for select to authenticated
  using (shyn_internal.has_org_role(organisation_id, array['platform_owner', 'studio_admin']));

-- Notifications & Hosting records
create policy "staff_or_client_read_hosting"
  on public.subscription_or_hosting_records for select to authenticated
  using (
    shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin'])
    or shyn_internal.is_wedding_client(wedding_id)
  );

create policy "staff_read_notifications"
  on public.notifications for select to authenticated
  using (shyn_internal.is_wedding_staff(wedding_id, array['platform_owner', 'studio_admin']));

-- =============================================================================
-- 4. PRIVATE STORAGE BUCKET & STORAGE RLS
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-media',
  'wedding-media',
  false,
  52428800, -- 50 MB per direct object upload (large video masters use Mux or multipart)
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/quicktime']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 52428800;

-- Storage objects live under path: <wedding_id>/<gallery_id>/<asset_uuid>.<ext>
-- Only authenticated SHYN staff for that wedding can upload/update/delete directly;
-- reads happen via short-lived server-generated signed URLs after access verification.
create policy "staff_insert_wedding_media_objects"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and shyn_internal.is_wedding_staff(((storage.foldername(name))[1])::uuid)
  );

create policy "staff_select_wedding_media_objects"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and shyn_internal.is_wedding_staff(((storage.foldername(name))[1])::uuid)
  );

create policy "staff_update_wedding_media_objects"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and shyn_internal.is_wedding_staff(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and shyn_internal.is_wedding_staff(((storage.foldername(name))[1])::uuid)
  );

create policy "admin_delete_wedding_media_objects"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'wedding-media'
    and (storage.foldername(name))[1] ~* '^[0-9a-f-]{36}$'
    and shyn_internal.is_wedding_staff(((storage.foldername(name))[1])::uuid, array['platform_owner', 'studio_admin'])
  );
