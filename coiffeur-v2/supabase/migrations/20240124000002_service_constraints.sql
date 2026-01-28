-- Add unique constraint for services per tenant to allow idempotent provisioning
ALTER TABLE services ADD CONSTRAINT services_tenant_id_name_key UNIQUE (tenant_id, name);
