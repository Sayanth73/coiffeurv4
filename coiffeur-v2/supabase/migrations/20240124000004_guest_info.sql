-- Add guest info columns to appointments
alter table appointments 
add column if not exists client_name text,
add column if not exists client_phone text;

-- Allow public insertion for booking (we will rely on server actions to validate)
create policy "Allow public booking"
  on appointments for insert
  with check (true);
