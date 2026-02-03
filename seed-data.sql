-- ==========================================
-- SPORTUNITY - SEED DATA
-- ==========================================

-- Insert sample users
INSERT INTO users (first_name, last_name, email, role) VALUES
('Marco', 'Rossi', 'marco.rossi@email.com', 'participant'),
('Laura', 'Bianchi', 'laura.bianchi@email.com', 'participant'),
('Giuseppe', 'Verdi', 'giuseppe.verdi@email.com', 'participant'),
('Centro Sportivo', 'Roma', 'info@centrosportivoroma.it', 'organization');

-- Insert sample fields
INSERT INTO fields (name, address, sports_supported, capacity, hourly_rate, location, contact_email, contact_phone, has_food, has_bar, has_showers, has_parking) VALUES
('Campo Sportivo Centrale', 'Via dello Sport 1, Roma', ARRAY['calcio', 'basket'], 22, 50.00, ST_GeogFromText('POINT(12.4964 41.9028)'), 'info@campocentrale.it', '+39 06 1234567', true, true, true, true),
('Tennis Club Roma', 'Via dei Tennisti 10, Roma', ARRAY['tennis', 'padel'], 4, 30.00, ST_GeogFromText('POINT(12.5000 41.9000)'), 'info@tennisroma.it', '+39 06 7654321', false, true, true, true),
('Palestra Beach Volley', 'Lungomare Ostia 50, Roma', ARRAY['beach_volley', 'pallavolo'], 12, 25.00, ST_GeogFromText('POINT(12.2900 41.7350)'), 'info@beachvolley.it', '+39 06 9876543', true, true, false, true),
('Polisportiva Padel', 'Via Padel 5, Roma', ARRAY['padel', 'tennis'], 8, 35.00, ST_GeogFromText('POINT(12.4800 41.8900)'), 'info@padelroma.it', '+39 06 5555555', false, false, true, false);

-- Insert sample games
INSERT INTO games (sport_type, field_id, starts_at, max_players, status, is_field_prebooked, created_by) 
SELECT 
    'calcio',
    (SELECT id FROM fields WHERE name = 'Campo Sportivo Centrale'),
    NOW() + INTERVAL '2 days',
    10,
    'open',
    true,
    (SELECT id FROM users WHERE first_name = 'Marco' AND last_name = 'Rossi')
UNION ALL
SELECT 
    'padel',
    (SELECT id FROM fields WHERE name = 'Polisportiva Padel'),
    NOW() + INTERVAL '3 days',
    4,
    'open',
    false,
    (SELECT id FROM users WHERE first_name = 'Laura' AND last_name = 'Bianchi');

-- Insert sample tournament
INSERT INTO tournaments (name, sport_type, type, max_teams, price_per_team, duration_hours, status, organizer_id)
SELECT 
    'Torneo Calcio a 5 - Primavera 2026',
    'calcio',
    'elimination',
    8,
    100.00,
    6,
    'upcoming',
    (SELECT id FROM users WHERE role = 'organization' LIMIT 1);

-- Insert tournament prizes
INSERT INTO tournament_prizes (tournament_id, position, description)
SELECT 
    (SELECT id FROM tournaments WHERE name = 'Torneo Calcio a 5 - Primavera 2026'),
    1,
    'Trofeo + 500€'
UNION ALL
SELECT 
    (SELECT id FROM tournaments WHERE name = 'Torneo Calcio a 5 - Primavera 2026'),
    2,
    'Medaglie + 200€'
UNION ALL
SELECT 
    (SELECT id FROM tournaments WHERE name = 'Torneo Calcio a 5 - Primavera 2026'),
    3,
    'Medaglie + 100€';

-- Add some game participants
INSERT INTO game_participants (game_id, user_id)
SELECT 
    (SELECT id FROM games WHERE sport_type = 'calcio' LIMIT 1),
    id
FROM users 
WHERE role = 'participant'
LIMIT 2;
