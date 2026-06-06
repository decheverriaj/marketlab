-- MarketLab core schema: profiles, markets, positions, ledger_entries

-- New users start with $100.00 fake money
create or replace function public.starting_balance_cents()
returns bigint
language sql
immutable
as $$ select 10000::bigint $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- profiles: one-to-one with auth.users
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  balance_cents bigint not null check (balance_cents >= 0),
  first_name text not null default '',
  last_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid());

-- markets: binary Yes/No markets
create table public.markets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  status text not null check (status in ('open', 'closed', 'resolved')),
  close_date timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index markets_status_idx on public.markets (status);

create trigger markets_set_updated_at
  before update on public.markets
  for each row execute function public.set_updated_at();

alter table public.markets enable row level security;

create policy "Anyone can read markets"
  on public.markets
  for select
  to anon, authenticated
  using (true);

-- positions: one row per user per market
create table public.positions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  market_id uuid not null references public.markets (id) on delete cascade,
  yes_shares_cents bigint not null default 0 check (yes_shares_cents >= 0),
  no_shares_cents bigint not null default 0 check (no_shares_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, market_id)
);

create index positions_user_id_idx on public.positions (user_id);
create index positions_market_id_idx on public.positions (market_id);

create trigger positions_set_updated_at
  before update on public.positions
  for each row execute function public.set_updated_at();

alter table public.positions enable row level security;

create policy "Users can read their own positions"
  on public.positions
  for select
  to authenticated
  using (user_id = auth.uid());

-- ledger_entries: immutable balance audit log
create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  market_id uuid references public.markets (id) on delete set null,
  amount_cents bigint not null,
  entry_type text not null check (
    entry_type in (
      'starting_balance',
      'trade_yes',
      'trade_no',
      'payout',
      'adjustment'
    )
  ),
  description text,
  created_at timestamptz not null default now()
);

create index ledger_entries_user_id_created_at_idx
  on public.ledger_entries (user_id, created_at desc);

alter table public.ledger_entries enable row level security;

create policy "Users can read their own ledger entries"
  on public.ledger_entries
  for select
  to authenticated
  using (user_id = auth.uid());

-- Create a profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, balance_cents)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    public.starting_balance_cents()
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Grants
grant select on public.markets to anon, authenticated;
grant select on public.profiles, public.positions, public.ledger_entries to authenticated;
