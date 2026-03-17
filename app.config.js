export default ({ config }) => {
  const apiUrl = (process.env.EXPO_PUBLIC_API_URL || process.env.API_URL || 'https://linkedinflow.duckdns.org').trim().replace(/\/$/, '');
  const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  return {
    ...config,
    extra: {
      ...config.extra,
      apiUrl,
      supabaseUrl,
      supabaseAnonKey,
    },
  };
};
