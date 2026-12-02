import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/backend/supabase/env";

/**
 * Creates a Supabase client for Client Components using public env credentials.
 */
export function createBrowserSupabaseClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
