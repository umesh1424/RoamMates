/**
 * Firebase Authentication Service
 *
 * Handles anonymous authentication for Marriott Connect.
 * Users sign in anonymously on first launch, then create their profile.
 */

import {
  signInAnonymously as firebaseSignInAnonymously,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  User,
  Auth,
} from 'firebase/auth';
import { firebaseAuth } from './config';

// =============================================================================
// AUTHENTICATION FUNCTIONS
// =============================================================================

/**
 * Sign in anonymously
 * This creates a temporary Firebase user without requiring email/password.
 * The user can later link their account to email/social providers.
 */
export const signInAnonymously = async (): Promise<User> => {
  try {
    const userCredential = await firebaseSignInAnonymously(firebaseAuth);
    console.log('✅ Anonymous sign-in successful:', userCredential.user.uid);
    return userCredential.user;
  } catch (error: any) {
    console.error('❌ Anonymous sign-in failed:', error.message);
    throw new Error(`Failed to sign in: ${error.message}`);
  }
};

/**
 * Get the currently authenticated user
 * Returns null if no user is signed in
 */
export const getCurrentUser = (): User | null => {
  return firebaseAuth.currentUser;
};

/**
 * Check if a user is currently authenticated
 */
export const isAuthenticated = (): boolean => {
  return firebaseAuth.currentUser !== null;
};

/**
 * Get current user ID
 * Returns null if no user is authenticated
 */
export const getCurrentUserId = (): string | null => {
  return firebaseAuth.currentUser?.uid || null;
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(firebaseAuth);
    console.log('✅ Sign out successful');
  } catch (error: any) {
    console.error('❌ Sign out failed:', error.message);
    throw new Error(`Failed to sign out: ${error.message}`);
  }
};

/**
 * Listen to authentication state changes
 * This is the primary way to track when users sign in/out
 *
 * @param callback - Function to call when auth state changes
 * @returns Unsubscribe function to stop listening
 *
 * @example
 * const unsubscribe = onAuthStateChanged((user) => {
 *   if (user) {
 *     console.log('User signed in:', user.uid);
 *   } else {
 *     console.log('User signed out');
 *   }
 * });
 *
 * // Later, stop listening:
 * unsubscribe();
 */
export const onAuthStateChanged = (
  callback: (user: User | null) => void | Promise<void>
): (() => void) => {
  return firebaseOnAuthStateChanged(firebaseAuth, callback);
};

// =============================================================================
// USER INFO HELPERS
// =============================================================================

/**
 * Get user information
 * Returns key user properties in a convenient format
 */
export const getUserInfo = () => {
  const user = firebaseAuth.currentUser;

  if (!user) {
    return null;
  }

  return {
    uid: user.uid,
    isAnonymous: user.isAnonymous,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: user.emailVerified,
    creationTime: user.metadata.creationTime,
    lastSignInTime: user.metadata.lastSignInTime,
  };
};

/**
 * Check if current user is anonymous
 */
export const isAnonymousUser = (): boolean => {
  return firebaseAuth.currentUser?.isAnonymous || false;
};

// =============================================================================
// FUTURE: ACCOUNT LINKING (for later implementation)
// =============================================================================

/**
 * Link anonymous account to email/password
 * This converts an anonymous account to a permanent account
 * (To be implemented when email auth is added)
 */
export const linkWithEmail = async (email: string, password: string): Promise<void> => {
  // TODO: Implement email linking
  // import { EmailAuthProvider, linkWithCredential } from 'firebase/auth';
  // const credential = EmailAuthProvider.credential(email, password);
  // await linkWithCredential(firebaseAuth.currentUser!, credential);
  console.warn('Email linking not yet implemented');
};

/**
 * Link anonymous account to social provider
 * (To be implemented when social auth is added)
 */
export const linkWithSocialProvider = async (provider: string): Promise<void> => {
  // TODO: Implement social provider linking
  console.warn('Social provider linking not yet implemented');
};

// =============================================================================
// EXPORTS
// =============================================================================

export { User, Auth };
export default {
  signInAnonymously,
  getCurrentUser,
  getCurrentUserId,
  isAuthenticated,
  signOut,
  onAuthStateChanged,
  getUserInfo,
  isAnonymousUser,
};
