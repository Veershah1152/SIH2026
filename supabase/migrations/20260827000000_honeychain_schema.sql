-- HoneyChain / SIH26021 initial schema for Supabase PostgreSQL.
-- Run with: supabase db push  (after `supabase link`) or paste into the Supabase SQL editor.

create extension if not exists pgcrypto;

create type public.user_role as enum ('FARMER', 'COOPERATIVE', 'INSPECTOR', 'GOVERNMENT');
create type public.hive_status as enum ('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'AT_RISK');
create type public.quality_status as enum ('PENDING', 'VERIFIED', 'REJECTED', 'REVIEW_REQUIRED');
create type public.inspection_status as enum ('PENDING', 'PASSED', 'FAILED');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  role public.user_role not null default 'FARMER',
  phone text,
  avatar_url text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cooperatives (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  registration_number text unique,
  address text,
  created_at timestamptz not null default now()
);

create table public.farmers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  cooperative_id uuid references public.cooperatives(id) on delete set null,
  farm_name text not null,
  address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hives (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.farmers(id) on delete restrict,
  hive_code text not null,
  location_name text not null,
  latitude numeric(9,6),
  longitude numeric(9,6),
  installation_date date not null,
  status public.hive_status not null default 'ACTIVE',
  health_score smallint check (health_score between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(farmer_id, hive_code)
);

create table public.honey_batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text not null unique,
  farmer_id uuid not null references public.farmers(id) on delete restrict,
  hive_id uuid references public.hives(id) on delete set null,
  floral_source text not null,
  quantity_kg numeric(10,2) not null check (quantity_kg > 0),
  harvest_date date not null,
  quality_status public.quality_status not null default 'PENDING',
  risk_score smallint check (risk_score between 0 and 100),
  blockchain_tx_hash text unique,
  previous_state_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inspections (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.honey_batches(id) on delete cascade,
  inspector_id uuid not null references public.profiles(id) on delete restrict,
  status public.inspection_status not null default 'PENDING',
  notes text,
  certificate_url text,
  inspected_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null unique references public.honey_batches(id) on delete cascade,
  public_token uuid not null unique default gen_random_uuid(),
  signature text not null,
  scanned_count integer not null default 0 check (scanned_count >= 0),
  last_scanned_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.blockchain_transactions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.honey_batches(id) on delete cascade,
  transaction_hash text not null unique,
  transaction_type text not null,
  network text not null default 'hyperledger-fabric',
  payload_hash text not null,
  recorded_at timestamptz not null default now()
);

create table public.sensor_readings (
  id bigint generated always as identity primary key,
  hive_id uuid not null references public.hives(id) on delete cascade,
  temperature_c numeric(5,2) check (temperature_c between -20 and 80),
  humidity_percent numeric(5,2) check (humidity_percent between 0 and 100),
  weight_kg numeric(8,2) check (weight_kg >= 0),
  bee_activity text check (bee_activity in ('LOW', 'NORMAL', 'HIGH')),
  source text not null default 'mock',
  recorded_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.honey_batches(id) on delete set null,
  amount numeric(12,2) not null check (amount >= 0),
  currency char(3) not null default 'INR',
  status text not null default 'PENDING',
  provider_reference text unique,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index hives_farmer_id_idx on public.hives(farmer_id);
create index batches_farmer_id_idx on public.honey_batches(farmer_id);
create index batches_harvest_date_idx on public.honey_batches(harvest_date desc);
create index inspections_batch_id_idx on public.inspections(batch_id);
create index sensor_readings_hive_time_idx on public.sensor_readings(hive_id, recorded_at desc);
create index audit_logs_entity_idx on public.audit_logs(entity_type, entity_id, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql security invoker as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger farmers_updated_at before update on public.farmers for each row execute function public.set_updated_at();
create trigger hives_updated_at before update on public.hives for each row execute function public.set_updated_at();
create trigger batches_updated_at before update on public.honey_batches for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'HoneyChain user'), coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'FARMER'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Enable Row Level Security on every application table.
alter table public.profiles enable row level security;
alter table public.cooperatives enable row level security;
alter table public.farmers enable row level security;
alter table public.hives enable row level security;
alter table public.honey_batches enable row level security;
alter table public.inspections enable row level security;
alter table public.qr_codes enable row level security;
alter table public.blockchain_transactions enable row level security;
alter table public.sensor_readings enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

create or replace function public.current_role() returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role() in ('COOPERATIVE', 'INSPECTOR', 'GOVERNMENT')
$$;

create policy "profiles readable by authenticated users" on public.profiles for select to authenticated using (true);
create policy "users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy "cooperatives staff can read" on public.cooperatives for select to authenticated using (true);
create policy "farmers readable" on public.farmers for select to authenticated using (profile_id = auth.uid() or public.is_staff());
create policy "farmers manage self" on public.farmers for all to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "hives owner or staff" on public.hives for all to authenticated using (public.is_staff() or farmer_id in (select id from public.farmers where profile_id = auth.uid())) with check (public.is_staff() or farmer_id in (select id from public.farmers where profile_id = auth.uid()));
create policy "batches owner or staff" on public.honey_batches for all to authenticated using (public.is_staff() or farmer_id in (select id from public.farmers where profile_id = auth.uid())) with check (public.is_staff() or farmer_id in (select id from public.farmers where profile_id = auth.uid()));
create policy "staff inspect batches" on public.inspections for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "public QR verification" on public.qr_codes for select to anon, authenticated using (true);
create policy "batch proofs readable" on public.blockchain_transactions for select to authenticated using (public.is_staff() or batch_id in (select id from public.honey_batches where farmer_id in (select id from public.farmers where profile_id = auth.uid())));
create policy "sensor readings owner or staff" on public.sensor_readings for select to authenticated using (public.is_staff() or hive_id in (select id from public.hives where farmer_id in (select id from public.farmers where profile_id = auth.uid())));
create policy "payments owner or staff" on public.payments for select to authenticated using (public.is_staff() or batch_id in (select id from public.honey_batches where farmer_id in (select id from public.farmers where profile_id = auth.uid())));
create policy "government audit read" on public.audit_logs for select to authenticated using (public.current_role() = 'GOVERNMENT');

-- Keep direct INSERT/UPDATE access to sensitive tables server-side only (service_role).
