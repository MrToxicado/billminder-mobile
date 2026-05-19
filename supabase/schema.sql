create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists recurring_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  provider_name text,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null default 'GBP',
  category text not null,
  frequency text not null,
  next_due_date date not null,
  reminder_lead_times int[] not null default '{1}',
  notes text,
  kind text not null check (kind in ('subscription', 'bill')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  market text not null default 'UK',
  source text not null default 'landing_page',
  biggest_pain_point text,
  created_at timestamptz not null default now()
);

alter table waitlist_signups add column if not exists referrer text;
alter table waitlist_signups add column if not exists device_type text;
alter table waitlist_signups add column if not exists campaign text;
alter table waitlist_signups add column if not exists note text;

create table if not exists landing_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  session_id text not null,
  market text not null default 'UK',
  source text not null default 'landing_page',
  path text,
  referrer text,
  pain_point text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table recurring_items enable row level security;
alter table waitlist_signups enable row level security;
alter table landing_events enable row level security;
alter table admin_emails enable row level security;

create policy "profiles are self readable" on profiles
for select using (auth.uid() = id);

create policy "profiles are self writable" on profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "items are self readable" on recurring_items
for select using (auth.uid() = user_id);

create policy "items are self writable" on recurring_items
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "public waitlist inserts" on waitlist_signups
for insert
to anon, authenticated
with check (true);

drop policy if exists "authenticated waitlist reads" on waitlist_signups;
drop policy if exists "owner waitlist reads" on waitlist_signups;

create policy "owner waitlist reads" on waitlist_signups
for select
to authenticated
using (
  exists (
    select 1
    from admin_emails
    where email = lower(auth.jwt() ->> 'email')
  )
);

drop policy if exists "public landing event inserts" on landing_events;

create policy "public landing event inserts" on landing_events
for insert
to anon, authenticated
with check (true);

drop policy if exists "authenticated landing event reads" on landing_events;
drop policy if exists "owner landing event reads" on landing_events;

create policy "owner landing event reads" on landing_events
for select
to authenticated
using (
  exists (
    select 1
    from admin_emails
    where email = lower(auth.jwt() ->> 'email')
  )
);

drop policy if exists "admin email self reads" on admin_emails;

create policy "admin email self reads" on admin_emails
for select
to authenticated
using (email = lower(auth.jwt() ->> 'email'));
