/**
 * Firebase Verification Service
 *
 * Handles email and phone verification through Firebase Auth
 */

import {
  sendEmailVerification,
  sendSignInLinkToEmail,
  reload,
  User,
} from 'firebase/auth';
import { auth } from './config';
import { updateVerificationStatus } from './preferences';

/**
 * Send email verification to current user
 */
export async function sendVerificationEmail(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('No user logged in');
  }

  if (user.emailVerified) {
    throw new Error('Email already verified');
  }

  try {
    await sendEmailVerification(user);
  } catch (error: any) {
    console.error('Error sending verification email:', error);
    throw new Error(error.message || 'Failed to send verification email');
  }
}

/**
 * Check if email is verified and update preferences
 */
export async function checkEmailVerification(userId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) {
    return false;
  }

  // Reload user to get latest verification status
  await reload(user);

  if (user.emailVerified) {
    // Update preferences
    await updateVerificationStatus(userId, {
      emailVerified: true,
    });
    return true;
  }

  return false;
}

/**
 * Check if phone is verified
 * In Firebase, if phoneNumber exists on the user, it's verified
 */
export async function checkPhoneVerification(userId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) {
    return false;
  }

  if (user.phoneNumber) {
    // Update preferences
    await updateVerificationStatus(userId, {
      phoneVerified: true,
    });
    return true;
  }

  return false;
}

/**
 * Get verification level based on current status
 */
export function getVerificationLevel(
  emailVerified: boolean,
  phoneVerified: boolean,
  idVerified: boolean
): 'none' | 'silver' | 'gold' {
  if (idVerified) return 'gold';
  if (emailVerified && phoneVerified) return 'silver';
  return 'none';
}

/**
 * Check all verifications and return status
 */
export async function checkAllVerifications(userId: string): Promise<{
  emailVerified: boolean;
  phoneVerified: boolean;
  level: 'none' | 'silver' | 'gold';
}> {
  const user = auth.currentUser;
  if (!user) {
    return {
      emailVerified: false,
      phoneVerified: false,
      level: 'none',
    };
  }

  // Reload to get latest status
  await reload(user);

  const emailVerified = user.emailVerified;
  const phoneVerified = !!user.phoneNumber;

  // Update preferences
  await updateVerificationStatus(userId, {
    emailVerified,
    phoneVerified,
  });

  return {
    emailVerified,
    phoneVerified,
    level: getVerificationLevel(emailVerified, phoneVerified, false),
  };
}

/**
 * Mock phone verification for MVP
 * In production, use Firebase Phone Auth with reCAPTCHA
 */
export async function mockVerifyPhone(userId: string): Promise<void> {
  // Mock verification - just update the preference
  await updateVerificationStatus(userId, {
    phoneVerified: true,
  });
}

/**
 * Start phone verification process
 * This is a simplified version for MVP
 * In production, implement full Firebase Phone Auth flow
 */
export async function startPhoneVerification(phoneNumber: string): Promise<void> {
  // For MVP, we'll just simulate verification
  // In production, use:
  // import { PhoneAuthProvider } from 'firebase/auth';
  // const provider = new PhoneAuthProvider(auth);
  // const verificationId = await provider.verifyPhoneNumber(phoneNumber, recaptchaVerifier);

  console.log('Phone verification started for:', phoneNumber);
  throw new Error('Phone verification not yet implemented. Use mock verification for demo.');
}

/**
 * Verify phone code
 * This is a placeholder for MVP
 */
export async function verifyPhoneCode(verificationId: string, code: string): Promise<void> {
  // For MVP, this is just a placeholder
  // In production, use:
  // import { PhoneAuthProvider } from 'firebase/auth';
  // const credential = PhoneAuthProvider.credential(verificationId, code);
  // await updatePhoneNumber(auth.currentUser, credential);

  console.log('Verifying code:', code);
  throw new Error('Phone verification not yet implemented. Use mock verification for demo.');
}
