-- Migration to add audit trail to payments
alter table appointments 
add column if not exists paid_by_id uuid references auth.users(id);

comment on column appointments.paid_by_id is 'The user ID of the staff member who processed the payment';
