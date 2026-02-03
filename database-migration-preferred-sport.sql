-- ==========================================
-- MATCHIO - DATABASE MIGRATION
-- Add preferred_sport to users table
-- ==========================================

-- Add preferred_sport column to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_sport text DEFAULT 'calcio';

-- Add comment
COMMENT ON COLUMN users.preferred_sport IS 'User preferred sport for default filtering (calcio, basket, tennis, padel, pallavolo, beach_volley)';

-- Update existing users to have calcio as default
UPDATE users SET preferred_sport = 'calcio' WHERE preferred_sport IS NULL;

-- Optional: Add check constraint for valid sports
ALTER TABLE users DROP CONSTRAINT IF EXISTS valid_preferred_sport;
ALTER TABLE users ADD CONSTRAINT valid_preferred_sport 
  CHECK (preferred_sport IN ('calcio', 'basket', 'tennis', 'padel', 'pallavolo', 'beach_volley'));
