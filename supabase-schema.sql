-- Finance Dashboard — Supabase Schema
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard)

-- Cards (credit cards)
create table if not exists cards (
  id uuid primary key default gen_random_uuid(),
  name text,
  owner text,
  last_four_digits text,
  closing_day integer,
  due_day integer,
  credit_limit numeric(15,2),
  color text,
  created_at timestamptz default now()
);

-- Credit card transactions
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  card_id uuid references cards(id) on delete cascade,
  description text,
  total_amount numeric(15,2),
  installments integer default 1,
  purchase_date date,
  category text,
  owner text,
  created_at timestamptz default now()
);

-- Direct payments (PIX / debit / transfer) with installment support
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid,
  description text,
  amount numeric(15,2),
  total_amount numeric(15,2),
  installments integer default 1,
  installment_number integer default 1,
  date date,
  payment_method text,
  category text,
  owner text,
  paid boolean default false,
  file_data text,
  file_name text,
  created_at timestamptz default now()
);

-- Monthly income entries
create table if not exists income (
  id uuid primary key default gen_random_uuid(),
  amount numeric(15,2),
  month text,
  source text,
  description text,
  owner text,
  type text,
  created_at timestamptz default now()
);

-- Bank accounts
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  name text,
  balance numeric(15,2),
  owner text,
  type text,
  created_at timestamptz default now()
);

-- Investments
create table if not exists investments (
  id uuid primary key default gen_random_uuid(),
  name text,
  value numeric(15,2),
  type text,
  owner text,
  date date,
  created_at timestamptz default now()
);

-- Budget goals (unique per category+month)
create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  category text,
  month text,
  amount numeric(15,2),
  created_at timestamptz default now(),
  unique(category, month)
);

-- App settings (single row)
create table if not exists settings (
  id text primary key default 'default',
  user_name text default 'Priscila',
  partner_name text default 'Paulo',
  currency text default 'BRL',
  created_at timestamptz default now()
);

-- Insert default settings row
insert into settings (id) values ('default') on conflict (id) do nothing;

-- ============================================================
-- Row Level Security (allow public access — no auth for now)
-- ============================================================
alter table cards enable row level security;
alter table transactions enable row level security;
alter table expenses enable row level security;
alter table income enable row level security;
alter table accounts enable row level security;
alter table investments enable row level security;
alter table goals enable row level security;
alter table settings enable row level security;

drop policy if exists "allow_all" on cards;
drop policy if exists "allow_all" on transactions;
drop policy if exists "allow_all" on expenses;
drop policy if exists "allow_all" on income;
drop policy if exists "allow_all" on accounts;
drop policy if exists "allow_all" on investments;
drop policy if exists "allow_all" on goals;
drop policy if exists "allow_all" on settings;

create policy "allow_all" on cards for all using (true) with check (true);
create policy "allow_all" on transactions for all using (true) with check (true);
create policy "allow_all" on expenses for all using (true) with check (true);
create policy "allow_all" on income for all using (true) with check (true);
create policy "allow_all" on accounts for all using (true) with check (true);
create policy "allow_all" on investments for all using (true) with check (true);
create policy "allow_all" on goals for all using (true) with check (true);
create policy "allow_all" on settings for all using (true) with check (true);

-- ============================================================
-- Enable Realtime (so Paulo and Priscila stay in sync)
-- ============================================================
do $$
begin
  alter publication supabase_realtime add table cards;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table transactions;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table expenses;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table income;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table accounts;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table investments;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table goals;
exception when others then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table settings;
exception when others then null;
end $$;
