WITH dates AS (
  SELECT 
    generate_series(1, 500) as id,
    NOW() - (random() * interval '365 days') + (interval '9 hours' + (random() * interval '10 hours')) as rand_date
)
INSERT INTO appointments (
  tenant_id,
  client_name,
  service_id,
  starts_at,
  ends_at,
  status,
  price_paid,
  payment_method,
  paid_at
)
SELECT
  '839920ab-3ae4-4c65-8b6d-a7c13981ec53', -- TON TENANT
  (ARRAY['Thomas','Sarah','Lucas','Julie','Mehdi','Karim','Alice','Bob'])[floor(random() * 8 + 1)],
  (SELECT id FROM services WHERE tenant_id = '839920ab-3ae4-4c65-8b6d-a7c13981ec53' LIMIT 1),
  d.rand_date,
  d.rand_date + interval '45 minutes',
  'completed',
  floor(random() * 105 + 15),
  (ARRAY['card','cash','transfer'])[floor(random() * 3 + 1)],
  d.rand_date
FROM dates d;
