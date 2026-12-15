create table public.profiles (
  id uuid primary key default auth.uid() references auth.users on delete cascade,
  name text not null check (length(trim(name)) between 1 and 60),
  age int not null check (age between 18 and 100),
  height_cm numeric not null check (height_cm between 100 and 250),
  weight_kg numeric not null check (weight_kg between 30 and 300),
  bmi numeric generated always as (round(weight_kg / ((height_cm/100)*(height_cm/100)), 1)) stored,
  goal text not null, level text not null,
  days_per_week int not null check (days_per_week between 1 and 7),
  minutes int not null check (minutes between 10 and 120),
  place text not null check (place in ('Home','Gym')),
  equipment text[] not null default '{}',
  food text not null, allergies text, meal_times text,
  language text not null, voice text not null,
  consent_at timestamptz not null default now()
);
-- Insert-only history: a red flag cannot be erased by answering again.
create table public.safety_screens (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  answers jsonb not null,
  red_flag boolean generated always as (
    coalesce((answers->>'heart')::boolean, true) or coalesce((answers->>'bp')::boolean, true) or
    coalesce((answers->>'injury')::boolean, true) or coalesce((answers->>'pain')::boolean, true) or
    coalesce((answers->>'surgery')::boolean, true) or coalesce((answers->>'pregnancy')::boolean, true)
  ) stored,
  cleared_at timestamptz,  -- set only by an admin after a doctor's clearance
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.safety_screens enable row level security;
create policy own_profile on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy read_screen on public.safety_screens for select to authenticated using (user_id = auth.uid());
create policy add_screen on public.safety_screens for insert to authenticated with check (user_id = auth.uid());
revoke all on public.safety_screens from anon, authenticated;
grant select on public.safety_screens to authenticated;
grant insert (answers) on public.safety_screens to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

-- Later phases must call this before starting any workout.
create function public.can_workout() returns boolean language sql stable security invoker as $$
  select exists (select 1 from public.safety_screens where user_id = auth.uid())
     and not exists (select 1 from public.safety_screens
                     where user_id = auth.uid() and red_flag and cleared_at is null)
$$;
