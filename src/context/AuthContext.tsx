import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getStoredUserToken, setStoredUserToken, clearUserSession } from '../storage';

type AuthContextType = {
  token: string | null;
  isLoading: boolean;
  setToken: (access: string | null, refresh?: string | null) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getStoredUserToken().then((t) => {
      setTokenState(t);
      setIsLoading(false);
    });
  }, []);

  const setToken = useCallback(async (access: string | null, refresh?: string | null) => {
    await setStoredUserToken(access, refresh);
    setTokenState(access);
  }, []);

  const logout = useCallback(async () => {
    await clearUserSession();
    setTokenState(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, isLoading, setToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
