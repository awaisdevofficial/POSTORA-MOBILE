import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getStoredAdmin, setStoredAdmin } from '../storage';

export type AdminSession = { email: string; key: string; role: string } | null;

type AdminContextType = {
  admin: AdminSession;
  isLoading: boolean;
  setAdmin: (session: AdminSession) => Promise<void>;
  logout: () => Promise<void>;
};

const AdminContext = createContext<AdminContextType | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdminState] = useState<AdminSession>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = 3000;
    const timeoutPromise = new Promise<AdminSession>((resolve) =>
      setTimeout(() => resolve(null), timeout)
    );
    Promise.race([getStoredAdmin(), timeoutPromise]).then((a) => {
      setAdminState(a);
      setIsLoading(false);
    });
  }, []);

  const setAdmin = useCallback(async (session: AdminSession) => {
    await setStoredAdmin(session);
    setAdminState(session);
  }, []);

  const logout = useCallback(async () => {
    await setStoredAdmin(null);
    setAdminState(null);
  }, []);

  return (
    <AdminContext.Provider value={{ admin, isLoading, setAdmin, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
