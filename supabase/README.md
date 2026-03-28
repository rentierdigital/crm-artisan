# Supabase Migrations

This folder contains the SQL migrations for the CRM Artisan database.

## How to run migrations

1. Open your Supabase project dashboard at https://supabase.com/dashboard
2. Navigate to **SQL Editor** (left sidebar)
3. Run each migration file **in order**:

| Order | File | What it does |
|-------|------|--------------|
| 1 | `migrations/000_create_tables.sql` | Creates the `clients`, `job_sites`, `quotes`, and `quote_items` tables |
| 2 | `migrations/001_enable_rls.sql` | Enables Row-Level Security and creates access policies |

### Important

- Run `000_create_tables.sql` **first**. The RLS migration references tables that must already exist.
- After running `001_enable_rls.sql`, verify in the Supabase dashboard that each table shows **RLS Enabled** and has 4 policies (SELECT, INSERT, UPDATE, DELETE).
- If you had data from before authentication was set up, those rows have no `user_id` and will be invisible after enabling RLS. Update them with the correct user ID or delete them.

## Verification checklist

After running both migrations:

1. Go to **Table Editor** in the Supabase dashboard
2. Click on each table (clients, job_sites, quotes, quote_items)
3. Check that the **RLS** toggle is ON
4. Click **Policies** and verify 4 policies exist per table
5. Test with two different user accounts to confirm data isolation
