-- ==========================================
-- SPORTUNITY - DATABASE UPDATES
-- Nuove funzionalità: Profilo utente, Ruoli squadra
-- ==========================================

-- 1. Aggiungi colonne al profilo utente
ALTER TABLE users ADD COLUMN IF NOT EXISTS username text UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth date;

-- 2. Aggiungi ruolo ai partecipanti delle partite
ALTER TABLE game_participants ADD COLUMN IF NOT EXISTS player_role text;
-- Ruoli possibili: portiere, difensore, centrocampista, attaccante

-- 3. Aggiungi ruolo ai membri delle squadre
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS player_role text;
-- Ruoli possibili: portiere, difensore, centrocampista, attaccante

-- 4. Crea indici per performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_game_participants_user ON game_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user ON team_members(user_id);

-- 5. Aggiungi constraint per ruoli validi (opzionale)
ALTER TABLE game_participants DROP CONSTRAINT IF EXISTS valid_player_role;
ALTER TABLE game_participants ADD CONSTRAINT valid_player_role 
  CHECK (player_role IS NULL OR player_role IN ('portiere', 'difensore', 'centrocampista', 'attaccante'));

ALTER TABLE team_members DROP CONSTRAINT IF EXISTS valid_team_role;
ALTER TABLE team_members ADD CONSTRAINT valid_team_role 
  CHECK (player_role IS NULL OR player_role IN ('portiere', 'difensore', 'centrocampista', 'attaccante'));

-- 6. Aggiorna utenti esistenti con username basato su nome e cognome
UPDATE users 
SET username = LOWER(REPLACE(first_name || '.' || last_name, ' ', ''))
WHERE username IS NULL;
