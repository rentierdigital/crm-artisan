-- ============================================================
-- 002_profiles_table.sql
-- Creates the profiles table to store subscription and Stripe
-- data for each user. A trigger auto-creates a profile row
-- when a new user signs up via Supabase Auth.
--
-- IMPORTANT: Run this AFTER 001_enable_rls.sql.
-- Paste this into the Supabase SQL Editor and run it.
-- ============================================================


-- ------------------------------------------------------------
-- 1. Create the profiles table
-- Links 1:1 with auth.users via the id column.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id                   UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_status  TEXT NOT NULL DEFAULT 'free'
                       CHECK (subscription_status IN ('free', 'active', 'canceled', 'past_due')),
  stripe_customer_id   TEXT,
  created_at           TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at           TIMESTAMPTZ DEFAULT now() NOT NULL
);


-- ------------------------------------------------------------
-- 2. Enable RLS — same pattern as other tables.
-- Users can only read and update their own profile.
-- INSERT is handled by the trigger (runs as SECURITY DEFINER),
-- so no INSERT policy is needed for regular users.
-- ------------------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- SELECT: user can only read their own profile
CREATE POLICY profiles_select_policy ON profiles
  FOR SELECT
  USING (auth.uid() = id);

-- UPDATE: user can only update their own profile
CREATE POLICY profiles_update_policy ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);


-- ------------------------------------------------------------
-- 3. Trigger function to auto-create a profile on signup.
-- Runs as SECURITY DEFINER so it can bypass RLS to INSERT.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$;

-- Fire the trigger after a new row is inserted into auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
