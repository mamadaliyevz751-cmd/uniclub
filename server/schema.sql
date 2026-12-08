-- UniClub: PostgreSQL sxemasi (Supabase bilan mos)
-- Sanalar 'YYYY-MM-DD', vaqt belgilari 'YYYY-MM-DDTHH:MM' matn koʻrinishida (Asia/Tashkent mahalliy vaqti).

CREATE TABLE IF NOT EXISTS users (
  id          text PRIMARY KEY,
  pw_hash     text,
  role        text NOT NULL DEFAULT 'talaba' CHECK (role IN ('talaba','sardor','admin')),
  name        text NOT NULL,
  email       text NOT NULL,
  fac         text NOT NULL DEFAULT '',
  year        int  NOT NULL DEFAULT 1,
  status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  interests   text[] NOT NULL DEFAULT '{}',
  leads       text,
  ns          jsonb NOT NULL DEFAULT '{}',
  tg          boolean NOT NULL DEFAULT false,
  phone       text NOT NULL DEFAULT '',
  avatar      text,
  pts         int  NOT NULL DEFAULT 0,
  favs        text[] NOT NULL DEFAULT '{}',
  fav_ev      text[] NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uq ON users (lower(email));

CREATE TABLE IF NOT EXISTS clubs (
  id text PRIMARY KEY, n text NOT NULL, cat text NOT NULL, fac text NOT NULL DEFAULT '', mem int NOT NULL DEFAULT 0,
  open boolean NOT NULL DEFAULT false, day text NOT NULL DEFAULT '', time text NOT NULL DEFAULT '', room text NOT NULL DEFAULT '',
  lead text NOT NULL DEFAULT '', cap text NOT NULL DEFAULT '', cap_id text, act int NOT NULL DEFAULT 60, goal text NOT NULL DEFAULT '',
  cond text NOT NULL DEFAULT '', tags text[] NOT NULL DEFAULT '{}', rate numeric(3,1) NOT NULL DEFAULT 0, budget bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active', gallery jsonb NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS members (
  club_id text NOT NULL REFERENCES clubs(id) ON DELETE CASCADE, uid text NOT NULL, name text NOT NULL,
  pos text NOT NULL DEFAULT 'Aʼzo', since text NOT NULL, events int NOT NULL DEFAULT 0, att int NOT NULL DEFAULT 100,
  PRIMARY KEY (club_id, uid)
);

CREATE TABLE IF NOT EXISTS rooms (
  id text PRIMARY KEY, name text NOT NULL, building text NOT NULL, capacity int NOT NULL CHECK (capacity > 0),
  type text NOT NULL DEFAULT 'Auditoriya', equipment text NOT NULL DEFAULT '', active boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX IF NOT EXISTS rooms_name_uq ON rooms (lower(name));

CREATE TABLE IF NOT EXISTS events (
  id text PRIMARY KEY, club_id text NOT NULL REFERENCES clubs(id) ON DELETE CASCADE, n text NOT NULL, type text NOT NULL,
  date text NOT NULL, h text NOT NULL, end_t text NOT NULL, place text NOT NULL, seats int NOT NULL, taken int NOT NULL DEFAULT 0,
  dl text NOT NULL, rate numeric(3,1) NOT NULL DEFAULT 0, pop int NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'pending',
  att_others int, wait_others int NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS events_date_idx ON events (date);

CREATE TABLE IF NOT EXISTS registrations (event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE, user_id text NOT NULL, PRIMARY KEY (event_id, user_id));
CREATE TABLE IF NOT EXISTS attendance   (event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE, user_id text NOT NULL, at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (event_id, user_id));
CREATE TABLE IF NOT EXISTS waitlist     (event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE, user_id text NOT NULL, pos int NOT NULL DEFAULT 0, PRIMARY KEY (event_id, user_id));

CREATE TABLE IF NOT EXISTS comments (
  id text PRIMARY KEY, event_id text NOT NULL REFERENCES events(id) ON DELETE CASCADE, user_id text, name text NOT NULL,
  stars int NOT NULL CHECK (stars BETWEEN 1 AND 5), text text NOT NULL, date text NOT NULL, status text NOT NULL DEFAULT 'ok', reports int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY, club_id text NOT NULL REFERENCES clubs(id) ON DELETE CASCADE, user_id text NOT NULL, name text NOT NULL,
  info text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '', date text NOT NULL, status text NOT NULL DEFAULT 'pending', hist jsonb NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS points (
  id bigserial PRIMARY KEY, user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind text NOT NULL, pts int NOT NULL,
  date text NOT NULL, event_id text, club_id text, note text, count int
);
CREATE INDEX IF NOT EXISTS points_user_idx ON points (user_id);

CREATE TABLE IF NOT EXISTS bookings (
  id text PRIMARY KEY, room text NOT NULL, slot text NOT NULL, date text NOT NULL, club_id text NOT NULL, status text NOT NULL DEFAULT 'pending'
);
-- bitta xonani bir vaqtda ikki marta band qilib boʻlmaydi (maʼlumotlar bazasi darajasida)
CREATE UNIQUE INDEX IF NOT EXISTS bookings_slot_uq ON bookings (room, slot, date) WHERE status <> 'rejected';

CREATE TABLE IF NOT EXISTS expenses (
  id text PRIMARY KEY, club_id text NOT NULL, date text NOT NULL, text text NOT NULL, amount bigint NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending', approver text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS proposals (
  id text PRIMARY KEY, n text NOT NULL, cat text NOT NULL, goal text NOT NULL, lead text NOT NULL DEFAULT '', user_id text NOT NULL,
  name text NOT NULL, members int NOT NULL DEFAULT 10, date text NOT NULL, status text NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS reports (
  id text PRIMARY KEY, club_id text NOT NULL, period text NOT NULL, date text NOT NULL, status text NOT NULL DEFAULT 'pending',
  stats jsonb NOT NULL DEFAULT '[]', comment text NOT NULL DEFAULT '', admin_note text
);

CREATE TABLE IF NOT EXISTS feed (
  id text PRIMARY KEY, who text NOT NULL, club_id text, date text NOT NULL, txt text NOT NULL, pin boolean NOT NULL DEFAULT false,
  reports int NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'ok', aud text NOT NULL DEFAULT 'all', ev text
);

CREATE TABLE IF NOT EXISTS notifs (
  id text PRIMARY KEY, to_user text NOT NULL, type text NOT NULL, title text NOT NULL, text text NOT NULL, link text NOT NULL DEFAULT '',
  date text NOT NULL, read boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS notifs_user_idx ON notifs (to_user, date DESC);

CREATE TABLE IF NOT EXISTS logs (id bigserial PRIMARY KEY, t text NOT NULL, who text NOT NULL, what text NOT NULL);

CREATE TABLE IF NOT EXISTS tickets (
  id text PRIMARY KEY, user_id text, name text NOT NULL, email text NOT NULL, subject text NOT NULL, text text NOT NULL,
  date text NOT NULL, status text NOT NULL DEFAULT 'open', reply text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value jsonb NOT NULL);
