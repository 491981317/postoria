import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { removeAllUserImages } from '@/lib/images';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AuthContextValue {
  session: Session | null;
  ready: boolean;
  /** Sign in with Apple is offered only where the device supports it (iOS). */
  appleAvailable: boolean;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  /** Resolves false if the user cancelled the Apple sheet. */
  signInWithApple: () => Promise<boolean>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const clearUserCache = async (userId: string | undefined) => {
  if (userId) await AsyncStorage.removeItem(`ecard.cache.v1.${userId}`).catch(() => {});
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => setAppleAvailable(false));
    }
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      ready,
      appleAvailable,

      // Email one-time code. The Supabase email templates include {{ .Token }}.
      sendCode: async (email) => {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { shouldCreateUser: true },
        });
        if (error) throw error;
      },

      verifyCode: async (email, code) => {
        const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
        if (error) throw error;
      },

      // Native Sign in with Apple → Supabase ID-token sign-in.
      // Requires the Apple provider to be enabled in Supabase with this app's bundle ID
      // (and host.exp.Exponent for Expo Go) as an authorized client ID.
      signInWithApple: async () => {
        try {
          const credential = await AppleAuthentication.signInAsync({
            requestedScopes: [
              AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
              AppleAuthentication.AppleAuthenticationScope.EMAIL,
            ],
          });
          if (!credential.identityToken) throw new Error('Apple didn’t return an identity token.');
          const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'apple',
            token: credential.identityToken,
          });
          if (error) throw error;
          // Apple shares the name only on the very first sign-in.
          const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ');
          if (fullName && data.user) {
            await supabase.from('profiles').update({ display_name: fullName }).eq('id', data.user.id).is('display_name', null);
          }
          return true;
        } catch (e) {
          if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false;
          throw e;
        }
      },

      signOut: async () => {
        await clearUserCache(session?.user.id);
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },

      // App Store guideline 5.1.1(v): in-app account deletion.
      deleteAccount: async () => {
        const userId = session?.user.id;
        if (!userId) return;
        await removeAllUserImages(userId);
        const { error } = await supabase.rpc('delete_my_account');
        if (error) throw error;
        await clearUserCache(userId);
        // The user no longer exists on the server; just drop the local session.
        await supabase.auth.signOut({ scope: 'local' });
      },
    }),
    [session, ready, appleAvailable],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
