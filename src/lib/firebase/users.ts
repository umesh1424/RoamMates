/**
 * User Service
 *
 * CRUD operations for user profiles in Firestore.
 * Manages both users_public and users_private collections.
 */

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { firestore } from './config';
import type {
  UserPublic,
  UserPrivate,
  CreateUserPublic,
  CreateUserPrivate,
  VibeTagId,
} from '../types';
import { cleanFirestoreData, validateRequiredFields, ensureArray } from '../utils/validation';

// =============================================================================
// USER PROFILE CRUD
// =============================================================================

/**
 * Check if a user profile exists
 * Checks the users_public collection
 */
export const checkUserExists = async (userId: string): Promise<boolean> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);
    return userSnap.exists();
  } catch (error: any) {
    console.error('Error checking user existence:', error);
    return false;
  }
};

/**
 * Create a new user profile
 * Creates both public and private user documents atomically
 *
 * @param userId - Firebase Auth user ID
 * @param publicData - Public profile data
 * @param privateData - Private user data
 */
export const createUserProfile = async (
  userId: string,
  publicData: {
    firstName: string;
    lastName: string;
    displayName: string;
    profileImageUrl?: string | null;
    bio?: string | null;
    vibes: VibeTagId[];
    marriottBonvoyNumber?: string | null;
    currentHotelId?: string | null;
  },
  privateData?: {
    email?: string;
    phoneNumber?: string | null;
    dateOfBirth?: Date | null;
    gender?: 'male' | 'female' | 'non-binary' | 'other' | 'prefer-not-to-say' | null;
  }
): Promise<void> => {
  try {
    // Validate required fields
    validateRequiredFields(publicData, ['firstName', 'lastName', 'displayName']);

    // Ensure vibes is an array
    const vibesArray = ensureArray(publicData.vibes);

    if (vibesArray.length === 0) {
      throw new Error('At least one vibe tag is required');
    }

    // Use batch for atomic writes
    const batch = writeBatch(firestore);

    // Create users_public document
    const publicRef = doc(firestore, 'users_public', userId);
    const publicProfile = {
      firstName: publicData.firstName.trim(),
      lastName: publicData.lastName.trim(),
      displayName: publicData.displayName.trim(),
      profileImageUrl: publicData.profileImageUrl || null,
      bio: publicData.bio || null,
      vibes: vibesArray,
      marriottBonvoyNumber: publicData.marriottBonvoyNumber || null,
      currentHotelId: publicData.currentHotelId || null,
      bonvoyPoints: 0,
      joinedAt: Timestamp.now(),
      lastActiveAt: Timestamp.now(),
      isOnline: true,
      totalFriends: 0,
      totalPlans: 0,
      totalPosts: 0,
      verified: false,
    };

    // Clean undefined values before writing
    const cleanedPublicProfile = cleanFirestoreData(publicProfile);
    batch.set(publicRef, cleanedPublicProfile);

    // Create users_private document
    const privateRef = doc(firestore, 'users_private', userId);
    const privateProfile = {
      email: privateData?.email || '',
      phoneNumber: privateData?.phoneNumber || null,
      dateOfBirth: privateData?.dateOfBirth ? Timestamp.fromDate(privateData.dateOfBirth) : null,
      gender: privateData?.gender || null,
      notificationSettings: {
        friendRequests: true,
        planInvites: true,
        messages: true,
        nearbyEvents: true,
        pushEnabled: true,
        emailEnabled: true,
      },
      privacySettings: {
        showLocation: true,
        showHotel: true,
        allowFriendRequests: true,
        profileVisibility: 'public',
      },
      blockedUserIds: [],
      deviceTokens: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Clean undefined values before writing
    const cleanedPrivateProfile = cleanFirestoreData(privateProfile);
    batch.set(privateRef, cleanedPrivateProfile);

    // Commit batch
    await batch.commit();
    console.log('✅ User profile created successfully for:', userId);
  } catch (error: any) {
    console.error('❌ Error creating user profile:', error);
    if (error.message.includes('Missing required fields')) {
      throw error;
    }
    throw new Error(`Failed to create user profile: ${error.message}`);
  }
};

/**
 * Get a user's public profile
 */
export const getUserProfile = async (userId: string): Promise<UserPublic | null> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    return { id: userSnap.id, ...userSnap.data() } as UserPublic;
  } catch (error: any) {
    console.error('Error getting user profile:', error);
    throw new Error(`Failed to get user profile: ${error.message}`);
  }
};

/**
 * Get a user's private data
 */
export const getUserPrivateData = async (userId: string): Promise<UserPrivate | null> => {
  try {
    const userRef = doc(firestore, 'users_private', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    return { id: userSnap.id, ...userSnap.data() } as UserPrivate;
  } catch (error: any) {
    console.error('Error getting user private data:', error);
    throw new Error(`Failed to get user private data: ${error.message}`);
  }
};

/**
 * Update a user's public profile
 * Only updates the fields provided
 */
export const updateUserProfile = async (
  userId: string,
  updates: Partial<Omit<UserPublic, 'id' | 'joinedAt' | 'bonvoyPoints' | 'totalFriends' | 'totalPlans' | 'totalPosts'>>
): Promise<void> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);

    // Add lastActiveAt timestamp
    const updateData = {
      ...updates,
      lastActiveAt: Timestamp.now(),
    };

    // Clean undefined values before writing
    const cleanedData = cleanFirestoreData(updateData);

    if (Object.keys(cleanedData).length === 0) {
      console.log('⚠️ No valid fields to update');
      return;
    }

    await updateDoc(userRef, cleanedData);
    console.log('✅ User profile updated:', userId);
  } catch (error: any) {
    console.error('❌ Error updating user profile:', error);
    throw new Error(`Failed to update user profile: ${error.message}`);
  }
};

/**
 * Update a user's private data
 */
export const updateUserPrivateData = async (
  userId: string,
  updates: Partial<Omit<UserPrivate, 'id' | 'email' | 'createdAt'>>
): Promise<void> => {
  try {
    const userRef = doc(firestore, 'users_private', userId);

    // Add updatedAt timestamp
    const updateData = {
      ...updates,
      updatedAt: Timestamp.now(),
    };

    // Clean undefined values before writing
    const cleanedData = cleanFirestoreData(updateData);

    if (Object.keys(cleanedData).length === 0) {
      console.log('⚠️ No valid fields to update');
      return;
    }

    await updateDoc(userRef, cleanedData);
    console.log('✅ User private data updated:', userId);
  } catch (error: any) {
    console.error('❌ Error updating user private data:', error);
    throw new Error(`Failed to update user private data: ${error.message}`);
  }
};

/**
 * Update user's online status
 */
export const updateOnlineStatus = async (userId: string, isOnline: boolean): Promise<void> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    await updateDoc(userRef, {
      isOnline,
      lastActiveAt: Timestamp.now(),
    });
  } catch (error: any) {
    console.error('Error updating online status:', error);
  }
};

// =============================================================================
// USER DISCOVERY
// =============================================================================

/**
 * Get users at a specific hotel
 */
export const getUsersByHotel = async (hotelId: string, limit: number = 20): Promise<UserPublic[]> => {
  try {
    const usersRef = collection(firestore, 'users_public');
    const q = query(
      usersRef,
      where('currentHotelId', '==', hotelId),
      where('isOnline', '==', true)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as UserPublic));
  } catch (error: any) {
    console.error('Error getting users by hotel:', error);
    throw new Error(`Failed to get users by hotel: ${error.message}`);
  }
};

/**
 * Get users by vibes
 */
export const getUsersByVibes = async (vibe: VibeTagId, limit: number = 20): Promise<UserPublic[]> => {
  try {
    const usersRef = collection(firestore, 'users_public');
    const q = query(
      usersRef,
      where('vibes', 'array-contains', vibe),
      where('isOnline', '==', true)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as UserPublic));
  } catch (error: any) {
    console.error('Error getting users by vibes:', error);
    throw new Error(`Failed to get users by vibes: ${error.message}`);
  }
};

// =============================================================================
// USER STATS
// =============================================================================

/**
 * Increment user's Bonvoy points
 * (Should be done via Cloud Function in production)
 */
export const incrementBonvoyPoints = async (userId: string, points: number): Promise<void> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentPoints = userSnap.data().bonvoyPoints || 0;
      await updateDoc(userRef, {
        bonvoyPoints: currentPoints + points,
      });
      console.log(`✅ Added ${points} Bonvoy points to user ${userId}`);
    }
  } catch (error: any) {
    console.error('Error incrementing Bonvoy points:', error);
  }
};

/**
 * Update user statistics
 * (Should be done via Cloud Function in production)
 */
export const updateUserStats = async (
  userId: string,
  stats: {
    totalFriends?: number;
    totalPlans?: number;
    totalPosts?: number;
  }
): Promise<void> => {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    await updateDoc(userRef, stats);
  } catch (error: any) {
    console.error('Error updating user stats:', error);
  }
};

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  checkUserExists,
  createUserProfile,
  getUserProfile,
  getUserPrivateData,
  updateUserProfile,
  updateUserPrivateData,
  updateOnlineStatus,
  getUsersByHotel,
  getUsersByVibes,
  incrementBonvoyPoints,
  updateUserStats,
};
