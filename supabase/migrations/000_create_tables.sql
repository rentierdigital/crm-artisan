-- ============================================================
-- 000_create_tables.sql
-- Creates the four core tables for the CRM Artisan app.
-- Paste this into the Supabase SQL Editor and run it.
-- ============================================================

-- ------------------------------------------------------------
-- 1. clients
-- Stores customer contact information.
-- Each client belongs to a single user (artisan).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  name        TEXT NOT NULL,
  phone       TEXT,
  email       TEXT,
  address     TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Index on user_id — every query filters by user, so this
-- speeds up lookups significantly.
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);


-- ------------------------------------------------------------
-- 2. job_sites
-- Tracks work locations. Each job site belongs to a client
-- and to a user (artisan).
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS job_sites (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES auth.users(id),
  client_id   UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  address     TEXT,
  start_date  DATE,
  end_date    DATE,
  status      TEXT NOT NULL DEFAULT 'planned'
              CHECK (status IN ('planned', 'in_progress', 'completed')),
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_job_sites_user_id ON job_sites(user_id);
CREATE INDEX IF NOT EXISTS idx_job_sites_client_id ON job_sites(client_id);


-- ------------------------------------------------------------
-- 3. quotes
-- Each quote is linked to a job site and belongs to a user.
-- Status tracks the quote lifecycle: draft -> sent -> accepted/rejected.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotes (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  job_site_id   UUID NOT NULL REFERENCES job_sites(id) ON DELETE CASCADE,
  quote_number  TEXT NOT NULL,
  date          DATE NOT NULL DEFAULT CURRENT_DATE,
  status        TEXT NOT NULL DEFAULT 'draft'
                CHECK (status IN ('draft', 'sent', 'accepted', 'rejected')),
  created_at    TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at    TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quotes_user_id ON quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_job_site_id ON quotes(job_site_id);


-- ------------------------------------------------------------
-- 4. quote_items
-- Line items inside a quote. No user_id here — ownership is
-- determined through the parent quote.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quote_items (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quote_id    UUID NOT NULL REFERENCES quotes(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity    NUMERIC NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price  NUMERIC NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  created_at  TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON quote_items(quote_id);
