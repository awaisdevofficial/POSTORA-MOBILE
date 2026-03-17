import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

export const API_URL = (
  extra.apiUrl ?? process.env.EXPO_PUBLIC_API_URL ?? 'https://linkedinflow.duckdns.org'
).replace(/\/$/, '');

export const MOBILE_REDIRECT_SCHEME = 'postora://auth/callback';

export const WEB_APP_URL = (process.env.EXPO_PUBLIC_WEB_APP_URL || API_URL).replace(/\/$/, '');

export const SUPABASE_URL = (
  extra.supabaseUrl ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? ''
).replace(/\/$/, '');

export const SUPABASE_ANON_KEY =
  extra.supabaseAnonKey ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export function isSupabaseUrlValid(): boolean {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  if (SUPABASE_URL.includes('your-project') || SUPABASE_URL.includes('xxx')) return false;
  return SUPABASE_URL.includes('.supabase.co');
}
