/**
 * Native (iOS/Android) storage using expo-secure-store.
 */
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  USER_ACCESS_TOKEN: 'postora_user_access_token',
  USER_REFRESH_TOKEN: 'postora_user_refresh_token',
  ADMIN_EMAIL: 'postora_admin_email',
  ADMIN_KEY: 'postora_admin_key',
  ADMIN_ROLE: 'postora_admin_role',
} as const;

export async function getStoredUserToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEYS.USER_ACCESS_TOKEN);
  } catch {
    return null;
  }
}

export async function getStoredRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEYS.USER_REFRESH_TOKEN);
  } catch {
    return null;
  }
}

export async function setStoredUserToken(access: string | null, refresh?: string | null): Promise<void> {
  try {
    if (access) await SecureStore.setItemAsync(KEYS.USER_ACCESS_TOKEN, access);
    else await SecureStore.deleteItemAsync(KEYS.USER_ACCESS_TOKEN);
    if (refresh !== undefined) {
      if (refresh) await SecureStore.setItemAsync(KEYS.USER_REFRESH_TOKEN, refresh);
      else await SecureStore.deleteItemAsync(KEYS.USER_REFRESH_TOKEN);
    }
  } catch {}
}

export async function clearUserSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(KEYS.USER_ACCESS_TOKEN);
    await SecureStore.deleteItemAsync(KEYS.USER_REFRESH_TOKEN);
  } catch {}
}

export async function getStoredAdmin(): Promise<{ email: string; key: string; role: string } | null> {
  try {
    const email = await SecureStore.getItemAsync(KEYS.ADMIN_EMAIL);
    const key = await SecureStore.getItemAsync(KEYS.ADMIN_KEY);
    const role = await SecureStore.getItemAsync(KEYS.ADMIN_ROLE);
    if (email && key) return { email, key, role: role || 'viewer' };
    return null;
  } catch {
    return null;
  }
}

export async function setStoredAdmin(admin: { email: string; key: string; role: string } | null): Promise<void> {
  try {
    if (admin) {
      await SecureStore.setItemAsync(KEYS.ADMIN_EMAIL, admin.email);
      await SecureStore.setItemAsync(KEYS.ADMIN_KEY, admin.key);
      await SecureStore.setItemAsync(KEYS.ADMIN_ROLE, admin.role);
    } else {
      await SecureStore.deleteItemAsync(KEYS.ADMIN_EMAIL);
      await SecureStore.deleteItemAsync(KEYS.ADMIN_KEY);
      await SecureStore.deleteItemAsync(KEYS.ADMIN_ROLE);
    }
  } catch {}
}
