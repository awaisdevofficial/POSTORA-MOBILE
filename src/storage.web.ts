/**
 * Web-only storage using localStorage (expo-secure-store is not supported on web).
 */
const KEYS = {
  USER_ACCESS_TOKEN: 'postora_user_access_token',
  USER_REFRESH_TOKEN: 'postora_user_refresh_token',
  ADMIN_EMAIL: 'postora_admin_email',
  ADMIN_KEY: 'postora_admin_key',
  ADMIN_ROLE: 'postora_admin_role',
} as const;

function getItem(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function setItem(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {}
}

function removeItem(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch {}
}

export async function getStoredUserToken(): Promise<string | null> {
  return getItem(KEYS.USER_ACCESS_TOKEN);
}

export async function getStoredRefreshToken(): Promise<string | null> {
  return getItem(KEYS.USER_REFRESH_TOKEN);
}

export async function setStoredUserToken(access: string | null, refresh?: string | null): Promise<void> {
  if (access) setItem(KEYS.USER_ACCESS_TOKEN, access);
  else removeItem(KEYS.USER_ACCESS_TOKEN);
  if (refresh !== undefined) {
    if (refresh) setItem(KEYS.USER_REFRESH_TOKEN, refresh);
    else removeItem(KEYS.USER_REFRESH_TOKEN);
  }
}

export async function clearUserSession(): Promise<void> {
  removeItem(KEYS.USER_ACCESS_TOKEN);
  removeItem(KEYS.USER_REFRESH_TOKEN);
}

export async function getStoredAdmin(): Promise<{ email: string; key: string; role: string } | null> {
  const email = getItem(KEYS.ADMIN_EMAIL);
  const key = getItem(KEYS.ADMIN_KEY);
  const role = getItem(KEYS.ADMIN_ROLE);
  if (email && key) return { email, key, role: role || 'viewer' };
  return null;
}

export async function setStoredAdmin(admin: { email: string; key: string; role: string } | null): Promise<void> {
  if (admin) {
    setItem(KEYS.ADMIN_EMAIL, admin.email);
    setItem(KEYS.ADMIN_KEY, admin.key);
    setItem(KEYS.ADMIN_ROLE, admin.role);
  } else {
    removeItem(KEYS.ADMIN_EMAIL);
    removeItem(KEYS.ADMIN_KEY);
    removeItem(KEYS.ADMIN_ROLE);
  }
}
