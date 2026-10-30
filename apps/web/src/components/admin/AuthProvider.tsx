'use client';

import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthUser, clearSession, fetchProfile, getToken, logout } from '@/lib/auth';

/** Children only render once a verified user exists, so `user` is never null here. */
interface AuthContextValue {
  user: AuthUser;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/admin/login');
      return;
    }

    let cancelled = false;

    // The stored token may have expired or the account may have been
    // deactivated, so confirm it with the API before rendering the portal.
    fetchProfile()
      .then((profile) => {
        if (!cancelled) setUser(profile);
      })
      .catch(() => {
        clearSession();
        router.replace('/admin/login');
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const signOut = useCallback(async () => {
    await logout();
    setUser(null);
    router.replace('/admin/login');
  }, [router]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      </div>
    );
  }

  return <AuthContext.Provider value={{ user, signOut }}>{children}</AuthContext.Provider>;
}
