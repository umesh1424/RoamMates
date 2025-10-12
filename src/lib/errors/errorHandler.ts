/**
 * Error Handler
 *
 * Centralized error handling utilities for the app
 */

import { FirebaseError } from 'firebase/app';

/**
 * Error types
 */
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  VALIDATION = 'VALIDATION',
  FIREBASE = 'FIREBASE',
  PERMISSION = 'PERMISSION',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN',
}

/**
 * App Error class
 */
export class AppError extends Error {
  type: ErrorType;
  userMessage: string;
  originalError?: Error;
  code?: string;

  constructor(
    type: ErrorType,
    message: string,
    userMessage: string,
    originalError?: Error,
    code?: string
  ) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.userMessage = userMessage;
    this.originalError = originalError;
    this.code = code;
  }
}

/**
 * Get user-friendly error message from Firebase error
 */
export function getFirebaseErrorMessage(error: FirebaseError): string {
  const errorCode = error.code;

  // Authentication errors
  if (errorCode.startsWith('auth/')) {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-not-found':
        return 'No account found with this email. Please sign up.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact support.';
      case 'auth/operation-not-allowed':
        return 'This sign-in method is not enabled. Please contact support.';
      case 'auth/invalid-credential':
        return 'Invalid credentials. Please check and try again.';
      case 'auth/account-exists-with-different-credential':
        return 'An account already exists with this email using a different sign-in method.';
      case 'auth/requires-recent-login':
        return 'Please log in again to complete this action.';
      default:
        return 'Authentication failed. Please try again.';
    }
  }

  // Firestore errors
  if (errorCode.startsWith('firestore/')) {
    switch (errorCode) {
      case 'firestore/permission-denied':
        return 'You don\'t have permission to access this data.';
      case 'firestore/not-found':
        return 'The requested data was not found.';
      case 'firestore/already-exists':
        return 'This data already exists.';
      case 'firestore/resource-exhausted':
        return 'Too many requests. Please try again in a moment.';
      case 'firestore/failed-precondition':
        return 'The operation could not be completed. Please try again.';
      case 'firestore/aborted':
        return 'The operation was aborted. Please try again.';
      case 'firestore/out-of-range':
        return 'Invalid data range. Please check your input.';
      case 'firestore/unimplemented':
        return 'This feature is not yet available.';
      case 'firestore/internal':
        return 'An internal error occurred. Please try again.';
      case 'firestore/unavailable':
        return 'Service temporarily unavailable. Please try again.';
      case 'firestore/data-loss':
        return 'Data loss detected. Please contact support.';
      default:
        return 'Database error. Please try again.';
    }
  }

  // Storage errors
  if (errorCode.startsWith('storage/')) {
    switch (errorCode) {
      case 'storage/unauthorized':
        return 'You don\'t have permission to upload this file.';
      case 'storage/canceled':
        return 'Upload was canceled.';
      case 'storage/unknown':
        return 'Upload failed. Please try again.';
      case 'storage/object-not-found':
        return 'File not found.';
      case 'storage/quota-exceeded':
        return 'Storage quota exceeded. Please contact support.';
      case 'storage/unauthenticated':
        return 'Please log in to upload files.';
      case 'storage/retry-limit-exceeded':
        return 'Upload failed after multiple attempts. Please try again.';
      default:
        return 'Upload failed. Please try again.';
    }
  }

  // Network errors
  if (errorCode === 'unavailable' || error.message.includes('network')) {
    return 'No internet connection. Please check your network and try again.';
  }

  // Default fallback
  return 'Something went wrong. Please try again.';
}

/**
 * Handle error and return user-friendly message
 */
export function handleError(error: unknown): AppError {
  console.error('Error caught:', error);

  // Firebase error
  if (error instanceof FirebaseError) {
    const userMessage = getFirebaseErrorMessage(error);
    return new AppError(
      ErrorType.FIREBASE,
      error.message,
      userMessage,
      error,
      error.code
    );
  }

  // App error (already processed)
  if (error instanceof AppError) {
    return error;
  }

  // Network error
  if (error instanceof Error && error.message.includes('network')) {
    return new AppError(
      ErrorType.NETWORK,
      error.message,
      'No internet connection. Please check your network and try again.',
      error
    );
  }

  // Generic error
  if (error instanceof Error) {
    return new AppError(
      ErrorType.UNKNOWN,
      error.message,
      'Something went wrong. Please try again.',
      error
    );
  }

  // Unknown error
  return new AppError(
    ErrorType.UNKNOWN,
    String(error),
    'An unexpected error occurred. Please try again.'
  );
}

/**
 * Log error to console and optionally to error tracking service
 */
export function logError(error: AppError | Error, context?: string): void {
  const timestamp = new Date().toISOString();
  const logPrefix = `[ERROR ${timestamp}]`;

  if (context) {
    console.error(`${logPrefix} [${context}]`, error);
  } else {
    console.error(logPrefix, error);
  }

  // In production, send to error tracking service (Sentry, etc.)
  if (!__DEV__) {
    // TODO: Send to Sentry or other error tracking service
    // Sentry.captureException(error, { tags: { context } });
  }
}

/**
 * Create a timeout promise
 */
export function createTimeout(ms: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(
        new AppError(
          ErrorType.TIMEOUT,
          `Operation timed out after ${ms}ms`,
          'This is taking longer than expected. Please try again.'
        )
      );
    }, ms);
  });
}

/**
 * Wrap a promise with timeout
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 10000
): Promise<T> {
  return Promise.race([promise, createTimeout(timeoutMs)]);
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxAttempts) {
        // Exponential backoff: wait longer between each retry
        const delay = delayMs * Math.pow(2, attempt - 1);
        console.log(`Retry attempt ${attempt}/${maxAttempts} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw new AppError(
    ErrorType.UNKNOWN,
    lastError?.message || 'Operation failed',
    'Operation failed after multiple attempts. Please try again later.',
    lastError
  );
}

/**
 * Safe async wrapper - catches errors and returns [error, data] tuple
 */
export async function safeAsync<T>(
  promise: Promise<T>
): Promise<[AppError | null, T | null]> {
  try {
    const data = await promise;
    return [null, data];
  } catch (error) {
    const appError = handleError(error);
    logError(appError);
    return [appError, null];
  }
}

/**
 * Validate required fields
 */
export function validateRequired(
  data: Record<string, any>,
  requiredFields: string[]
): string[] {
  const errors: string[] = [];

  requiredFields.forEach(field => {
    const value = data[field];
    if (value === undefined || value === null || value === '') {
      errors.push(`${field} is required`);
    }
  });

  return errors;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.type === ErrorType.NETWORK;
  }

  if (error instanceof FirebaseError) {
    return error.code === 'unavailable' || error.message.includes('network');
  }

  if (error instanceof Error) {
    return error.message.toLowerCase().includes('network');
  }

  return false;
}

/**
 * Check if error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.type === ErrorType.AUTHENTICATION;
  }

  if (error instanceof FirebaseError) {
    return error.code.startsWith('auth/');
  }

  return false;
}

/**
 * Check if error requires re-authentication
 */
export function requiresReauth(error: unknown): boolean {
  if (error instanceof FirebaseError) {
    return (
      error.code === 'auth/requires-recent-login' ||
      error.code === 'auth/user-token-expired'
    );
  }

  return false;
}

/**
 * Get retry-able error
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof AppError) {
    return (
      error.type === ErrorType.NETWORK ||
      error.type === ErrorType.TIMEOUT
    );
  }

  if (error instanceof FirebaseError) {
    const retryableCodes = [
      'unavailable',
      'deadline-exceeded',
      'resource-exhausted',
      'aborted',
    ];
    return retryableCodes.some(code => error.code.includes(code));
  }

  return false;
}
