import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getStoredUserToken, getStoredRefreshToken, setStoredUserToken, clearUserSession } from '../storage';
import { refreshSession } from '../api';
import { setSupabaseSession, clearSupabaseSession } from '../supabase';

type AuthContextType = {
  token: string | null;
  isLoading: boolean;
  setToken: (access: string | null, refresh?: string | null) => Promise<void>;
  logout: () => Promise<void>;
  /** Call when API returns 401 to try refreshing the session. Returns true if new token was set. */
  tryRefreshToken: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = 3000;
    const timeoutPromise = new Promise<string | null>((resolve) =>
      setTimeout(() => resolve(null), timeout)
    );
    Promise.race([getStoredUserToken(), timeoutPromise]).then((t) => {
      setTokenState(t);
      setIsLoading(false);
    });
  }, []);

  const setToken = useCallback(async (access: string | null, refresh?: string | null) => {
    await setStoredUserToken(access, refresh);
    setTokenState(access);
    if (access && refresh) {
      await setSupabaseSession(access, refresh);
    } else {
      await clearSupabaseSession();
    }
  }, []);

  const logout = useCallback(async () => {
    await clearSupabaseSession();
    await clearUserSession();
    setTokenState(null);
  }, []);

  const tryRefreshToken = useCallback(async (): Promise<boolean> => {
    const refresh = await getStoredRefreshToken();
    if (!refresh) return false;
    const newTokens = await refreshSession(refresh);
    if (!newTokens) return false;
    await setStoredUserToken(newTokens.access_token, newTokens.refresh_token);
    setTokenState(newTokens.access_token);
    await setSupabaseSession(newTokens.access_token, newTokens.refresh_token ?? refresh);
    return true;
  }, []);

  return (
    <AuthContext.Provider value={{ token, isLoading, setToken, logout, tryRefreshToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
