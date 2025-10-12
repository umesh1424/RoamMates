/**
 * Authentication Context
 *
 * Provides authentication state and methods to the entire app.
 * Automatically signs in users anonymously on first launch.
 */

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import * as authService from '../lib/firebase/auth';

// =============================================================================
// TYPES
// =============================================================================

interface AuthContextType {
  // Current authenticated user (null if not authenticated)
  user: User | null;

  // Loading state (true while checking auth status or signing in)
  loading: boolean;

  // Whether user has a profile created
  hasProfile: boolean;

  // Authentication methods
  signInAnonymously: () => Promise<User>;
  signOut: () => Promise<void>;
  logout: () => Promise<void>; // Alias for signOut
  refreshUser: () => void;

  // Profile management
  setHasProfile: (hasProfile: boolean) => void;
}

// =============================================================================
// CONTEXT
// =============================================================================

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// =============================================================================
// PROVIDER COMPONENT
// =============================================================================

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasProfile, setHasProfile] = useState<boolean>(false);

  // ==========================================================================
  // AUTHENTICATION STATE LISTENER
  // ==========================================================================

  useEffect(() => {
    console.log('🔐 Setting up auth state listener...');

    // Listen for authentication state changes
    const unsubscribe = authService.onAuthStateChanged(async (authUser) => {
      if (authUser) {
        console.log('✅ User authenticated:', authUser.uid);
        console.log('   Anonymous:', authUser.isAnonymous);
        setUser(authUser);
      } else {
        console.log('❌ No user authenticated');
        setUser(null);
        setHasProfile(false);
      }

      setLoading(false);
    });

    // Cleanup listener on unmount
    return () => {
      console.log('🔐 Cleaning up auth state listener');
      unsubscribe();
    };
  }, []);

  // ==========================================================================
  // AUTO SIGN-IN ON MOUNT
  // ==========================================================================

  useEffect(() => {
    // If no user is authenticated after initial check, sign in anonymously
    if (!loading && !user) {
      console.log('🔓 No user found, attempting anonymous sign-in...');
      handleSignInAnonymously();
    }
  }, [loading, user]);

  // ==========================================================================
  // AUTHENTICATION METHODS
  // ==========================================================================

  /**
   * Sign in anonymously
   */
  const handleSignInAnonymously = async (): Promise<User> => {
    try {
      setLoading(true);
      const authUser = await authService.signInAnonymously();
      // User state will be updated by onAuthStateChanged listener
      return authUser;
    } catch (error: any) {
      console.error('Failed to sign in:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign out current user
   */
  const handleSignOut = async (): Promise<void> => {
    try {
      setLoading(true);
      await authService.signOut();
      setUser(null);
      setHasProfile(false);
      // User will be signed back in automatically by the useEffect above
    } catch (error: any) {
      console.error('Failed to sign out:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Refresh current user data
   * Useful after updating profile
   */
  const refreshUser = () => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  };

  // ==========================================================================
  // CONTEXT VALUE
  // ==========================================================================

  const value: AuthContextType = {
    user,
    loading,
    hasProfile,
    signInAnonymously: handleSignInAnonymously,
    signOut: handleSignOut,
    logout: handleSignOut, // Alias for signOut
    refreshUser,
    setHasProfile,
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// =============================================================================
// DISPLAY NAME (for debugging)
// =============================================================================

AuthProvider.displayName = 'AuthProvider';
