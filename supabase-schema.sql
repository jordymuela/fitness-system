-- Run this in your Supabase project's SQL Editor (Database → SQL Editor → New query)

-- Daily logs: one row per day
create table if not exists daily_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  weight numeric(5,2),
  bf numeric(4,1),
  food jsonb default '[]'::jsonb,
  run jsonb,
  lift jsonb,
  rested boolean default false,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_daily_logs_date on daily_logs(date desc);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_daily_logs_updated on daily_logs;
create trigger trg_daily_logs_updated
  before update on daily_logs
  for each row execute function update_updated_at();

-- Enable Row Level Security but allow public access
-- (single-user app, security comes from the secret URL/keys)
alter table daily_logs enable row level security;

drop policy if exists "Allow all" on daily_logs;
create policy "Allow all" on daily_logs for all using (true) with check (true);
