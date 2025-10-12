/**
 * Firebase Configuration for Node.js
 *
 * This version reads from process.env instead of @env for use in scripts
 */

import { initializeApp, FirebaseApp, getApps } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID,
};

// Validate configuration
const validateConfig = () => {
  const required = {
    FIREBASE_API_KEY: process.env.FIREBASE_API_KEY,
    FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN,
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID,
    FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET,
    FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID,
    FIREBASE_APP_ID: process.env.FIREBASE_APP_ID,
  };

  const missing = Object.entries(required)
    .filter(([key, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase configuration: ${missing.join(', ')}\n` +
      'Please ensure all required environment variables are set in your .env file'
    );
  }

  return true;
};

let _app: FirebaseApp;
let _auth: Auth;
let _db: Firestore;
let _storage: FirebaseStorage;

const initializeFirebaseApp = () => {
  try {
    validateConfig();

    if (getApps().length === 0) {
      _app = initializeApp(firebaseConfig);
      console.log('Firebase App initialized successfully');

      _auth = getAuth(_app);
      _db = getFirestore(_app);
      _storage = getStorage(_app);
    } else {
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

const firebase = initializeFirebaseApp();

export const firebaseApp = firebase.app;
export const app = firebase.app;
export const firebaseAuth = firebase.auth;
export const auth = firebase.auth;
export const db = firebase.db;
export const firestore = firebase.db;
export const firebaseStorage = firebase.storage;
export const storage = firebase.storage;

export type { FirebaseApp, Auth, Firestore, FirebaseStorage };
