import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchMyProfile,
  isSupabaseAuthConfigured,
  loadStoredSession,
  sendEmailOtp,
  signOutSupabase,
  type SupabaseSession,
  verifyEmailOtpAndSaveProfile,
} from '../lib/supabaseAuth';
import type { CustomerProfile } from '../types/commerce';

interface AuthContextValue {
  authConfigured: boolean;
  session: SupabaseSession | null;
  profile: CustomerProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  requestEmailOtp: (email: string, fullName: string, phone: string) => Promise<{ ok: boolean; message: string }>;
  verifyOtp: (
    email: string,
    token: string,
    fullName: string,
    phone: string,
  ) => Promise<{ ok: boolean; message: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const authConfigured = isSupabaseAuthConfigured();
  const [session, setSession] = useState<SupabaseSession | null>(() =>
    authConfigured ? loadStoredSession() : null,
  );
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(authConfigured && loadStoredSession()));

  useEffect(() => {
    if (!authConfigured || !session) {
      setProfile(null);
      setLoading(false);
      return;
    }
    let active = true;
    fetchMyProfile(session).then((fetched) => {
      if (!active) return;
      setProfile(
        fetched || {
          id: session.userId,
          email: session.email,
          phone: '',
          fullName: '',
          emailVerifiedAt: null,
        },
      );
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authConfigured, session]);

  const requestEmailOtp = useCallback(
    async (email: string, fullName: string, phone: string) => sendEmailOtp(email, fullName, phone),
    [],
  );

  const verifyOtp = useCallback(
    async (email: string, token: string, fullName: string, phone: string) => {
      const result = await verifyEmailOtpAndSaveProfile(email, token, fullName, phone);
      if (result.ok && result.session) {
        setSession(result.session);
        if (result.profile) setProfile(result.profile);
      }
      return { ok: result.ok, message: result.message };
    },
    [],
  );

  const signOut = useCallback(async () => {
    await signOutSupabase(session);
    setSession(null);
    setProfile(null);
  }, [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      authConfigured,
      session,
      profile,
      isAuthenticated: Boolean(session && profile),
      loading,
      requestEmailOtp,
      verifyOtp,
      signOut,
    }),
    [authConfigured, session, profile, loading, requestEmailOtp, verifyOtp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
