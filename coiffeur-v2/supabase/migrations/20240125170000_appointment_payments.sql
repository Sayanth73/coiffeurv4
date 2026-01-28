-- Migration to add payment details to appointments
alter table appointments 
add column if not exists payment_method text check (payment_method in ('card', 'cash', 'transfer')),
add column if not exists price_paid decimal(10,2),
add column if not exists paid_at timestamptz;

-- Add a comment for clarity
comment on column appointments.payment_method is 'Method used for payment (card, cash, transfer)';
comment on column appointments.price_paid is 'Final price paid by the client';
