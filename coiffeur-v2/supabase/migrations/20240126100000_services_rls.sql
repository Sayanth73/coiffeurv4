-- RLS Policies for services table
-- Allows authenticated users to manage services for their own tenant

-- Read
CREATE POLICY "Users can read own tenant services"
  ON services FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Insert
CREATE POLICY "Users can insert services for own tenant"
  ON services FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Update
CREATE POLICY "Users can update own tenant services"
  ON services FOR UPDATE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Delete
CREATE POLICY "Users can delete own tenant services"
  ON services FOR DELETE
  USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );
