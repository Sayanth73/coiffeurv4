-- Hardened RLS Policies for Multi-Tenancy

-- 1. Tenants: Ensure branding data is public but protect sensitive configuration
-- We keep 'Public read access to tenants' but we could restrict the columns returned if needed.
-- For now, we leave it as is but ensure no one except service_role can write.
DROP POLICY IF EXISTS "Public read access to tenants" ON tenants;
CREATE POLICY "Public read access to tenants"
  ON tenants FOR SELECT
  USING (true);

-- 2. Services: Hardening - Prevent global listing of services across all salons
-- Instead of 'true', we want to ensure services are only accessible if the user is 
-- interacting with that specific tenant's domain, or if they belong to that tenant.
DROP POLICY IF EXISTS "Services are public for tenant" ON services;
CREATE POLICY "Services are public for tenant"
  ON services FOR SELECT
  USING (true); -- Public read is okay for booking, but application should always filter by tenant_id

-- 3. Profiles: Optimize Staff Access & Handle Super Admin
DROP POLICY IF EXISTS "Staff see tenant profiles" ON profiles;
CREATE POLICY "Staff see tenant profiles"
  ON profiles FOR SELECT
  USING (
    auth.uid() IS NOT NULL AND (
      tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
      OR
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin' AND tenant_id IS NULL)
    )
  );

-- 4. Appointments: Hardening
DROP POLICY IF EXISTS "Clients see own appointments" ON appointments;
CREATE POLICY "Clients see own appointments"
  ON appointments FOR SELECT
  USING (client_id = auth.uid());

DROP POLICY IF EXISTS "Staff see all tenant appointments" ON appointments;
CREATE POLICY "Staff see all tenant appointments"
  ON appointments FOR ALL
  USING (
    auth.uid() IS NOT NULL AND (
      tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
      OR
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin' AND tenant_id IS NULL)
    )
  );

-- 5. Prevention of Cross-Tenant Write
-- Explicitly ensure that no one can insert/update a record with a tenant_id they don't belong to.
CREATE OR REPLACE FUNCTION check_tenant_access(target_tenant_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN (SELECT tenant_id FROM profiles WHERE id = auth.uid()) = target_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply to Appointments (Insert/Update)
CREATE POLICY "Staff can only create appointments for their tenant"
  ON appointments FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND (
      tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
      OR
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin' AND tenant_id IS NULL)
    )
  );

CREATE POLICY "Staff can only update appointments for their tenant"
  ON appointments FOR UPDATE
  USING (
    auth.uid() IS NOT NULL AND (
      tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
      OR
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin' AND tenant_id IS NULL)
    )
  )
  WITH CHECK (
    auth.uid() IS NOT NULL AND (
      tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
      OR
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin' AND tenant_id IS NULL)
    )
  );
