-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- 1. Tenants (Salons)
create table tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  domain text unique, -- custom domain (e.g. barber.com)
  plan text default 'free',
  logo_url text,
  primary_color text default '#000000',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Profiles (Users linked to Tenants)
-- Note: referencing auth.users requires access to auth schema which is standard in Supabase
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  tenant_id uuid references tenants(id), -- NULL = Super Admin or Unbound User
  role text check (role in ('owner', 'staff', 'admin', 'client')),
  full_name text,
  email text,
  phone text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Services (Prestations)
create table services (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) not null,
  name text not null,
  description text,
  duration_minutes integer not null default 30,
  price decimal(10,2) not null default 0.00,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 4. Appointments (The Core Data)
create table appointments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) not null,
  client_id uuid references auth.users(id), -- Nullable for "Walk-in" or non-account clients
  staff_id uuid references profiles(id),
  service_id uuid references services(id),
  
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  
  status text default 'booked' check (status in ('booked', 'confirmed', 'completed', 'cancelled', 'no-show')),
  notes text,
  
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS (Row Level Security) Configuration
alter table tenants enable row level security;
alter table profiles enable row level security;
alter table services enable row level security;
alter table appointments enable row level security;

-- Policies --

-- Tenants: Public read by slug/domain (needed for middleware/landing), Write by Super Admin only (initially)
create policy "Public read access to tenants"
  on tenants for select
  using (true); -- Simplified for MVP: anyone can look up a tenant config by slug

-- Profiles: 
-- Users can read their own profile
create policy "Users can see own profile"
  on profiles for select
  using (auth.uid() = id);

-- Staff can see all profiles belonging to their tenant
create policy "Staff see tenant profiles"
  on profiles for select
  using (
    tenant_id = (select tenant_id from profiles where id = auth.uid())
  );

-- Services: Public read (for booking widget)
create policy "Services are public for tenant"
  on services for select
  using (true);

-- Services: Write by Tenant Staff/Owner only
create policy "Staff can manage services"
  on services for all
  using (
    tenant_id = (select tenant_id from profiles where id = auth.uid())
  );

-- Appointments:
-- Clients see their own
create policy "Clients see own appointments"
  on appointments for select
  using (client_id = auth.uid());

-- Staff see all appointments for their tenant
create policy "Staff see all tenant appointments"
  on appointments for all
  using (
    tenant_id = (select tenant_id from profiles where id = auth.uid())
  );

-- Helper function to automatically update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

create trigger update_tenants_modtime before update on tenants for each row execute procedure update_updated_at_column();
create trigger update_profiles_modtime before update on profiles for each row execute procedure update_updated_at_column();
create trigger update_appointments_modtime before update on appointments for each row execute procedure update_updated_at_column();
