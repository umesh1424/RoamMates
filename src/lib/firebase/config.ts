/**
 * Firebase Configuration and Initialization
 *
 * This file initializes Firebase services for the Marriott Connect app:
 * - Firebase App
 * - Authentication
 * - Cloud Firestore (with offline persistence)
 * - Cloud Storage
 */

import { initializeApp, FirebaseApp, getApps } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  Auth,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  Firestore,
} from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID,
  FIREBASE_MEASUREMENT_ID,
} from '@env';

// =============================================================================
// FIREBASE CONFIGURATION
// =============================================================================

const firebaseConfig = {
  apiKey: FIREBASE_API_KEY,
  authDomain: FIREBASE_AUTH_DOMAIN,
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: FIREBASE_STORAGE_BUCKET,
  messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
  appId: FIREBASE_APP_ID,
  measurementId: FIREBASE_MEASUREMENT_ID, // Optional
};

// =============================================================================
// VALIDATE CONFIGURATION
// =============================================================================

const validateConfig = () => {
  const required = {
    FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID,
  };

  const missing = Object.entries(required)
    .filter(([key, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    console.error(
      'Missing Firebase configuration:',
      missing.join(', ')
    );
    console.error(
      'Please ensure all required environment variables are set in your .env file'
    );
    return false;
  }

  return true;
};

// =============================================================================
// INITIALIZE FIREBASE
// =============================================================================

let _app: FirebaseApp;
let _auth: Auth;
let _db: Firestore;
let _storage: FirebaseStorage;

const initializeFirebaseApp = () => {
  try {
    // Validate configuration before initializing
    if (!validateConfig()) {
      throw new Error('Firebase configuration is incomplete');
    }

    // Check if Firebase is already initialized
    if (getApps().length === 0) {
      // Initialize Firebase App
      _app = initializeApp(firebaseConfig);
      console.log('Firebase App initialized successfully');

      // Initialize Auth with AsyncStorage persistence
      _auth = initializeAuth(_app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
      console.log('Firebase Auth initialized with AsyncStorage persistence');

      // Initialize Firestore with offline persistence
      _db = initializeFirestore(_app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
      console.log('Firestore initialized with offline persistence');

      // Initialize Storage
      _storage = getStorage(_app);
      console.log('Firebase Storage initialized');
    } else {
      // Use existing Firebase instances
      _app = getApps()[0];
      _auth = getAuth(_app);
      _db = getFirestore(_app);
      _storage = getStorage(_app);
      console.log('Using existing Firebase instances');
    }

    return { app: _app, auth: _auth, db: _db, storage: _storage };
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    throw error;
  }
};

// Initialize Firebase immediately
const firebase = initializeFirebaseApp();

// =============================================================================
// EXPORTS
// =============================================================================

export const firebaseApp = firebase.app;
export const app = firebase.app; // Alias for convenience
export const firebaseAuth = firebase.auth;
export const auth = firebase.auth; // Alias for convenience
export const db = firebase.db;
export const firestore = firebase.db; // Alias for convenience
export const firebaseStorage = firebase.storage;
export const storage = firebase.storage; // Alias for convenience

// Export types for convenience
export type { FirebaseApp, Auth, Firestore, FirebaseStorage };

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Check if Firebase is properly configured and initialized
 */
export const isFirebaseConfigured = (): boolean => {
  try {
    return (
      firebaseApp !== undefined &&
      firebaseAuth !== undefined &&
      firestore !== undefined &&
      firebaseStorage !== undefined
    );
  } catch {
    return false;
  }
};

/**
 * Get current Firebase configuration (sanitized, no sensitive data)
 */
export const getFirebaseConfig = () => ({
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  storageBucket: firebaseConfig.storageBucket,
  configured: isFirebaseConfigured(),
});
