import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { PlayerProgress, SiteSettings } from '../types';

interface AuthContextValue {
  loading: boolean;
  playerAuthenticated: boolean;
  adminAuthenticated: boolean;
  adminEmail?: string;
  settings: SiteSettings | null;
  progress: PlayerProgress | null;
  setPlayerAuthenticated: (val: boolean) => void;
  setAdminAuthenticated: (val: boolean, email?: string) => void;
  refreshSettings: () => Promise<void>;
  refreshProgress: () => Promise<void>;
  updateLocalCoinBalance: (nextBalance: number) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [playerAuthenticated, setPlayerAuthenticated] = useState(false);
  const [adminAuthenticated, setAdminAuthenticatedState] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | undefined>(undefined);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);

  const refreshSettings = useCallback(async () => {
    try {
      const s = await api.getPublicSettings();
      setSettings(s);
    } catch {
      // Fallback if backend is unreachable
    }
  }, []);

  const refreshProgress = useCallback(async () => {
    try {
      const res = await api.getProgress();
      setProgress(res.progress);
    } catch {
      setProgress(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [sRes, pSession, aSession] = await Promise.allSettled([
          api.getPublicSettings(),
          api.getPlayerSession(),
          api.getAdminSession(),
        ]);

        if (!active) return;

        if (sRes.status === 'fulfilled') setSettings(sRes.value);
        if (pSession.status === 'fulfilled') {
          setPlayerAuthenticated(pSession.value.authenticated);
          if (pSession.value.authenticated) {
            const prog = await api.getProgress().catch(() => null);
            if (active && prog) setProgress(prog.progress);
          }
        }
        if (aSession.status === 'fulfilled') {
          setAdminAuthenticatedState(aSession.value.authenticated);
          setAdminEmail(aSession.value.email);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const setAdminAuthenticated = useCallback((val: boolean, email?: string) => {
    setAdminAuthenticatedState(val);
    setAdminEmail(email);
  }, []);

  const updateLocalCoinBalance = useCallback((nextBalance: number) => {
    setProgress((prev) => (prev ? { ...prev, coinBalance: nextBalance } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        loading,
        playerAuthenticated,
        adminAuthenticated,
        adminEmail,
        settings,
        progress,
        setPlayerAuthenticated,
        setAdminAuthenticated,
        refreshSettings,
        refreshProgress,
        updateLocalCoinBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
