import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create a real client if credentials are available.
// Otherwise, create a placeholder that will fail gracefully at query time.
function createSupabaseClient(): SupabaseClient {
  if (supabaseUrl && supabaseAnonKey) {
    return createClient(supabaseUrl, supabaseAnonKey);
  }

  // Return a client with a dummy URL so the app compiles without credentials.
  // Every query will fail with a network error, which the UI handles gracefully.
  return createClient(
    "https://placeholder.supabase.co",
    "placeholder-key"
  );
}

export const supabase = createSupabaseClient();

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);
