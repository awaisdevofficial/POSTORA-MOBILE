import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseUrlValid } from './config';

let client: SupabaseClient | null = null;

/** True when Supabase env is set and URL is valid (not a placeholder). Avoids failed requests. */
export function isSupabaseConfigured(): boolean {
  return isSupabaseUrlValid();
}

/**
 * Get the single Supabase client instance. Use after setting session (post-login)
 * for realtime and direct DB access with the same session as the web app.
 * Throws if Supabase env is not configured.
 */
export function getSupabase(): SupabaseClient {
  if (!client) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase URL and anon key must be set (EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY)');
    }
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        autoRefreshToken: true,
        persistSession: false, // We persist tokens in SecureStore; Supabase uses in-memory only
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

/**
 * Set Supabase auth session from backend tokens so realtime and DB use the same user.
 * Call after login or token refresh. No-op if Supabase is not configured.
 */
export async function setSupabaseSession(accessToken: string, refreshToken: string): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const supabase = getSupabase();
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) console.warn('Supabase setSession failed:', error.message);
  } catch (e) {
    console.warn('Supabase setSession error:', e);
  }
}

/**
 * Clear Supabase session on logout. No-op if Supabase is not configured.
 */
export async function clearSupabaseSession(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    await getSupabase().auth.signOut();
  } catch {
    // ignore
  }
}
