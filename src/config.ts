import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};
export const API_URL = (extra.apiUrl || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
export const MOBILE_REDIRECT_SCHEME = 'postora://auth/callback';
