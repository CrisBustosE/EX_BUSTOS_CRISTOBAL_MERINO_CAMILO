-- Tabla de eventos personales (docs/2_DOMAIN.md §7.1).
-- Cada usuario solo puede leer y modificar sus propias filas (RLS).

create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  place text,
  weather_location_name text,
  weather_latitude float8,
  weather_longitude float8,
  status text not null default 'pending',
  reminder_offset_minutes smallint,
  created_at timestamptz not null default now(),

  constraint events_title_length
    check (char_length(btrim(title)) between 1 and 100),
  constraint events_description_length
    check (char_length(description) <= 1000),
  constraint events_place_length
    check (char_length(place) <= 200),
  constraint events_ends_after_starts
    check (ends_at > starts_at),
  constraint events_weather_location_all_or_none
    check (
      (weather_location_name is null and weather_latitude is null and weather_longitude is null)
      or (weather_location_name is not null and weather_latitude is not null and weather_longitude is not null)
    ),
  constraint events_weather_latitude_range
    check (weather_latitude between -90 and 90),
  constraint events_weather_longitude_range
    check (weather_longitude between -180 and 180),
  constraint events_status_valid
    check (status in ('pending', 'going', 'attended', 'missed', 'cancelled')),
  constraint events_reminder_offset_valid
    check (reminder_offset_minutes in (15, 60, 1440))
);

comment on table public.events is 'Eventos personales de cada usuario. Acceso restringido por RLS a user_id = auth.uid().';

-- Cubre el filtro de RLS (user_id) y las consultas por rango del mes (starts_at).
create index events_user_id_starts_at_idx on public.events (user_id, starts_at);

alter table public.events enable row level security;

create policy "Users can read their own events"
  on public.events for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own events"
  on public.events for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own events"
  on public.events for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own events"
  on public.events for delete
  to authenticated
  using ((select auth.uid()) = user_id);
