-- ============================================================
-- 001_enable_rls.sql
-- Enables Row-Level Security on all tables and creates
-- policies so each user can only access their own data.
--
-- IMPORTANT: Run this AFTER 000_create_tables.sql.
-- Paste this into the Supabase SQL Editor and run it.
--
-- What happens when you enable RLS without policies?
-- The database blocks ALL access. That's the safe default.
-- The policies below immediately restore access — but ONLY
-- for rows that belong to the authenticated user.
-- ============================================================


-- ============================================================
-- CLIENTS
-- Simple check: auth.uid() must match the user_id column.
-- ============================================================
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- SELECT: user can only read their own clients
CREATE POLICY clients_select_policy ON clients
  FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT: user can only create clients assigned to themselves
CREATE POLICY clients_insert_policy ON clients
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: user can only modify their own clients
CREATE POLICY clients_update_policy ON clients
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE: user can only delete their own clients
CREATE POLICY clients_delete_policy ON clients
  FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- JOB SITES
-- Same pattern: auth.uid() = user_id.
-- ============================================================
ALTER TABLE job_sites ENABLE ROW LEVEL SECURITY;

CREATE POLICY job_sites_select_policy ON job_sites
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY job_sites_insert_policy ON job_sites
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY job_sites_update_policy ON job_sites
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY job_sites_delete_policy ON job_sites
  FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- QUOTES
-- Same pattern: auth.uid() = user_id.
-- ============================================================
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY quotes_select_policy ON quotes
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY quotes_insert_policy ON quotes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY quotes_update_policy ON quotes
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY quotes_delete_policy ON quotes
  FOR DELETE
  USING (auth.uid() = user_id);


-- ============================================================
-- QUOTE ITEMS
-- This table has NO user_id column. Ownership is determined
-- through the parent quote. The policy uses a subquery:
-- "allow access only if the quote belongs to the current user."
-- ============================================================
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;

-- SELECT: can only read items from your own quotes
CREATE POLICY quote_items_select_policy ON quote_items
  FOR SELECT
  USING (
    quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())
  );

-- INSERT: can only add items to your own quotes
CREATE POLICY quote_items_insert_policy ON quote_items
  FOR INSERT
  WITH CHECK (
    quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())
  );

-- UPDATE: can only modify items in your own quotes
CREATE POLICY quote_items_update_policy ON quote_items
  FOR UPDATE
  USING (
    quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())
  )
  WITH CHECK (
    quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())
  );

-- DELETE: can only delete items from your own quotes
CREATE POLICY quote_items_delete_policy ON quote_items
  FOR DELETE
  USING (
    quote_id IN (SELECT id FROM quotes WHERE user_id = auth.uid())
  );
