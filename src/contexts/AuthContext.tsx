/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authClient } from '../lib/auth-client';

interface User {
  id: string;
  email: string;
  name?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  createPasskey: (options?: { name?: string; authenticatorAttachment?: 'platform' | 'cross-platform' }) => Promise<void>;
  signInWithPasskey: () => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  // Initialize Google One Tap when user is not authenticated
  useEffect(() => {
    if (!loading && !user) {
      const initOneTap = async () => {
        try {
          if (authClient.oneTap) {
            await authClient.oneTap({
              onPromptNotification: (notification) => {
                console.debug('One Tap prompt:', notification);
              },
            });
            
            // Poll for session changes after One Tap is initialized
            // Google handles auth in background, so we check periodically
            const pollInterval = setInterval(async () => {
              const session = await authClient.getSession();
              if (session.data?.user) {
                setUser(session.data.user as User);
                clearInterval(pollInterval);
              }
            }, 500);
            
            // Stop polling after 10 seconds
            setTimeout(() => clearInterval(pollInterval), 10000);
          }
        } catch (error) {
          console.error('Failed to initialize Google One Tap:', error);
        }
      };
      initOneTap();
    }
  }, [loading, user]);

  const checkAuth = async () => {
    try {
      const session = await authClient.getSession();
      console.log('Session check:', session);
      if (session.data?.user) {
        console.log('User found in session:', session.data.user);
        setUser(session.data.user as User);
      } else {
        console.log('No user in session');
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await checkAuth();
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const response = await authClient.signUp.email({
        email,
        password,
        name: name || email.split('@')[0],
      });
      
      if (response.data?.user) {
        setUser(response.data.user as User);
      }
    } catch (error) {
      console.error('Sign up failed:', error);
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authClient.signIn.email({
        email,
        password,
      });

      if (response.data?.user) {
        setUser(response.data.user as User);
      }
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authClient.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out failed:', error);
      throw error;
    }
  };

  const createPasskey = async (options?: { name?: string; authenticatorAttachment?: 'platform' | 'cross-platform' }) => {
    try {
      
        const data = await authClient.passkey.addPasskey(options || {
          name: "example-passkey-name",
          authenticatorAttachment: "cross-platform",
        });
      console.log('Create passkey response data:', data);
      await refresh();
    } catch (error) {
      console.error('Create passkey failed:', error);
      throw error;
    }
  };

  const signInWithPasskey = async () => {
    try {
      const data = await authClient.signIn.passkey();
      console.log('Passkey sign-in data:', data);
      await refresh();
    } catch (error) {
      console.error('Passkey sign-in failed:', error);
      throw error;
    }
  };

  const linkGoogleAccount = async () => {
    try {
      if (authClient.linkSocial) {
        await authClient.linkSocial({
          provider: 'google',
        });
        await refresh();
      } else {
        throw new Error('Account linking not available. Enable the social account plugin on the backend.');
      }
    } catch (error) {
      console.error('Link Google account failed:', error);
      throw error;
    }
  };

    return (
      <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, createPasskey, signInWithPasskey, linkGoogleAccount, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
