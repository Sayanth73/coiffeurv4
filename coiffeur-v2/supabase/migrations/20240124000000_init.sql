-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Tenants (Salons)
create table public.tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  domain text unique, -- custom domain (e.g. barber.com)
  plan text default 'free',
  created_at timestamptz default now()
);

-- 2. Profiles (Users linked to Tenants)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  tenant_id uuid references public.tenants(id), -- NULL = Super Admin
  role text check (role in ('owner', 'staff', 'admin')),
  full_name text,
  created_at timestamptz default now()
);

-- 3. Services (Offered by Salons)
create table public.services (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) not null,
  name text not null,
  duration_min int not null default 30,
  price decimal(10,2) not null,
  created_at timestamptz default now()
);

-- 4. Clients (Customers of Salons)
create table public.clients (
    id uuid primary key default uuid_generate_v4(),
    tenant_id uuid references public.tenants(id) not null,
    full_name text not null,
    phone text,
    email text,
    created_at timestamptz default now()
);

-- 5. Appointments (The Core Data)
create table public.appointments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references public.tenants(id) not null,
  client_id uuid references public.clients(id),
  service_id uuid references public.services(id),
  starts_at timestamptz not null,
  status text default 'booked' check (status in ('booked', 'completed', 'cancelled', 'no_show')),
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.clients enable row level security;
alter table public.appointments enable row level security;

-- RLS Policies

-- Tenants: Public read for domain resolution, Owner write
create policy "Public read tenants" on public.tenants for select using (true);

-- Profiles: Users can see their own profile
create policy "Users can see own profile" on public.profiles for select using (auth.uid() = id);

-- Services: Public read (booking widget), Staff write
create policy "Public read services" on public.services for select using (true);
create policy "Staff write services" on public.services for all using (
  exists (select 1 from public.profiles where id = auth.uid() and tenant_id = public.services.tenant_id)
);

-- Appointments: Staff read/write, Client read own (future)
-- For MVP: Strict Tenant Isolation for Staff
create policy "Staff access appointments" on public.appointments for all using (
  tenant_id = (select tenant_id from public.profiles where id = auth.uid())
);
