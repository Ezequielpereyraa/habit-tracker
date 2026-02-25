-- Habit Tracker Game - Supabase schema
-- Ejecutar en SQL Editor de Supabase.

create table if not exists public.app_snapshots (
  app_id text primary key,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.weekly_goals (
  app_id text not null,
  week_key text not null,
  target_points integer not null check (target_points > 0),
  reward_title text not null,
  reward_hint text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (app_id, week_key)
);

create table if not exists public.habit_events (
  app_id text not null,
  user_id text not null check (user_id in ('joaquin', 'tomas')),
  week_key text not null,
  day_key date not null,
  habit_id text not null,
  points_earned integer not null default 1,
  bonus_points integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (app_id, user_id, day_key, habit_id)
);

create index if not exists idx_habit_events_app_week
  on public.habit_events (app_id, week_key);

create index if not exists idx_habit_events_app_user_week
  on public.habit_events (app_id, user_id, week_key);

create or replace view public.weekly_user_stats as
select
  app_id,
  user_id,
  week_key,
  count(*) as completed_habits,
  sum(points_earned + bonus_points) as total_points,
  count(distinct day_key) as active_days,
  max(updated_at) as last_update_at
from public.habit_events
group by app_id, user_id, week_key;

grant select, insert, update, delete on public.app_snapshots to anon, authenticated;
grant select, insert, update, delete on public.weekly_goals to anon, authenticated;
grant select, insert, update, delete on public.habit_events to anon, authenticated;
grant select on public.weekly_user_stats to anon, authenticated;

alter table public.app_snapshots enable row level security;
alter table public.weekly_goals enable row level security;
alter table public.habit_events enable row level security;

drop policy if exists app_snapshots_all_access on public.app_snapshots;
create policy app_snapshots_all_access
  on public.app_snapshots
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists weekly_goals_all_access on public.weekly_goals;
create policy weekly_goals_all_access
  on public.weekly_goals
  for all
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists habit_events_all_access on public.habit_events;
create policy habit_events_all_access
  on public.habit_events
  for all
  to anon, authenticated
  using (true)
  with check (true);
