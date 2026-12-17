-- Run in Supabase: SQL Editor -> New query -> paste -> Run

create table reports (
  id bigint generated always as identity primary key,
  district text not null,
  aqi integer not null check (aqi >= 0 and aqi <= 500),
  comment text,
  created_at timestamptz not null default now()
);

-- Keep RLS ON
alter table reports enable row level security;

-- Anyone (anon key) can read reports
create policy "anon can select reports"
  on reports for select
  to anon
  using (true);

-- Anyone (anon key) can add a report
create policy "anon can insert reports"
  on reports for insert
  to anon
  with check (true);

-- Table privileges for anon (needed in addition to RLS)
grant select, insert on public.reports to anon;
