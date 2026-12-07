-- 1. Места (venues)
CREATE TABLE IF NOT EXISTS venues (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  max_capacity INT NOT NULL CHECK (max_capacity > 0)
);

-- 2. Събития (events)
CREATE TABLE IF NOT EXISTS events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  venue_id BIGINT REFERENCES venues(id) ON DELETE RESTRICT,
  capacity INT NOT NULL CHECK (capacity > 0),
  event_date TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'cancelled'))
);

-- 3. Записвания (registrations)
CREATE TABLE IF NOT EXISTS registrations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'waitlisted', 'cancelled')),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_email)
);

-- Включване на RLS (Row Level Security)
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Политики за четене и запис (демо за Етап 3 — без лични данни)
CREATE POLICY "Public read venues" ON venues FOR SELECT USING (true);
CREATE POLICY "Public read events" ON events FOR SELECT USING (true);
CREATE POLICY "Public insert events" ON events FOR INSERT WITH CHECK (capacity > 0);
CREATE POLICY "Public delete events" ON events FOR DELETE USING (true);

CREATE POLICY "Public read registrations" ON registrations FOR SELECT USING (true);
CREATE POLICY "Public insert registrations" ON registrations FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update registrations" ON registrations FOR UPDATE USING (true);

-- Тестови данни
INSERT INTO venues (name, max_capacity) VALUES
  ('Аула', 100),
  ('Зала 204', 20);

INSERT INTO events (title, venue_id, capacity, event_date, registration_deadline) VALUES
  ('Хакатон по програмиране', 2, 2, NOW() + INTERVAL '7 days', NOW() + INTERVAL '6 days'),
  ('Турнир по шах', 1, 3, NOW() + INTERVAL '10 days', NOW() + INTERVAL '9 days');
