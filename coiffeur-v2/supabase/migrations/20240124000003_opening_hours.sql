-- Add opening_hours to tenants for availability calculation
-- Format: { "monday": { "open": "09:00", "close": "18:00" }, ... }
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS opening_hours JSONB DEFAULT '{
  "monday": {"open": "09:00", "close": "19:00"},
  "tuesday": {"open": "09:00", "close": "19:00"},
  "wednesday": {"open": "09:00", "close": "19:00"},
  "thursday": {"open": "09:00", "close": "19:00"},
  "friday": {"open": "09:00", "close": "19:00"},
  "saturday": {"open": "09:00", "close": "18:00"},
  "sunday": null
}';
