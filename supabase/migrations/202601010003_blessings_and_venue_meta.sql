-- Add configurable venue transit/weather details and explicit opt-in public blessings wall flag

alter table public.venues
  add column if not exists transit_note text,
  add column if not exists weather_note text;

alter table public.rsvps
  add column if not exists is_public_blessing boolean not null default false;

create index if not exists idx_rsvps_public_blessings
  on public.rsvps(wedding_id, created_at desc)
  where is_public_blessing = true and message is not null;
