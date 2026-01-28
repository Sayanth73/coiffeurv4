
-- Create user_roles table to link Auth Users to Tenants
create table if not exists public.user_roles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  role text default 'admin', -- 'admin', 'staff', 'owner'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Ensure a user is only linked once to a tenant
  unique(user_id, tenant_id)
);

-- RLS Policies
alter table public.user_roles enable row level security;

-- Policy: Users can see their own roles
create policy "Users can see own roles"
  on public.user_roles for select
  using ( auth.uid() = user_id );

-- Policy: Service Role (Admin) has full access (Implicit in Supabase, but good to know)
