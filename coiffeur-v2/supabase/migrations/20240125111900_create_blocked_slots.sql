
-- Create blocked_slots table for managing unavailability (breaks, holidays)
create table if not exists public.blocked_slots (
  id uuid default gen_random_uuid() primary key,
  tenant_id uuid references public.tenants(id) on delete cascade not null,
  starts_at timestamp with time zone not null,
  ends_at timestamp with time zone not null,
  reason text default 'Indisponible', -- 'Pause déjeuner', 'Vacances', etc.
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table public.blocked_slots enable row level security;

-- Policy: Everyone can read blocked slots (needed for availability check)
create policy "Public can view blocked slots"
  on public.blocked_slots for select
  using ( true );

-- Policy: Only authenticated users (admins/staff) can manage them
-- Simplified for MVP: Any auth user can insert/delete (assuming handled by app logic/tenancy check)
create policy "Admins can manage blocked slots"
  on public.blocked_slots for all
  using ( auth.role() = 'authenticated' );
