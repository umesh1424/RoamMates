/**
 * Preferences Service
 *
 * Manages user preferences and settings stored in Firestore.
 * Stored in users_private collection for privacy.
 */

import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './config';

export interface UserPreferences {
  // Notifications
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  friendRequestNotifications: boolean;
  messageNotifications: boolean;
  eventNotifications: boolean;

  // Location
  locationServicesEnabled: boolean;
  shareLocationWithFriends: boolean;

  // Privacy
  privateAccount: boolean;
  profileVisibility: 'everyone' | 'friends' | 'friends-of-friends';
  whoCanMessage: 'everyone' | 'friends' | 'no-one';
  showOnlineStatus: boolean;

  // Language & Region
  language: string;
  timezone: string;

  // Verification
  verificationStatus: 'none' | 'phone' | 'email' | 'id-pending' | 'id-verified';
  phoneVerified: boolean;
  emailVerified: boolean;
  idVerificationStatus: 'none' | 'pending' | 'approved' | 'rejected';

  // Other
  blockedUsers: string[];

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Default preferences for new users
 */
const DEFAULT_PREFERENCES: Partial<UserPreferences> = {
  notificationsEnabled: true,
  emailNotifications: true,
  pushNotifications: true,
  friendRequestNotifications: true,
  messageNotifications: true,
  eventNotifications: true,
  locationServicesEnabled: true,
  shareLocationWithFriends: true,
  privateAccount: false,
  profileVisibility: 'everyone',
  whoCanMessage: 'everyone',
  showOnlineStatus: true,
  language: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  verificationStatus: 'none',
  phoneVerified: false,
  emailVerified: false,
  idVerificationStatus: 'none',
  blockedUsers: [],
};

/**
 * Get user preferences
 */
export async function getUserPreferences(userId: string): Promise<UserPreferences> {
  try {
    const docRef = doc(db, 'users_private', userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        ...DEFAULT_PREFERENCES,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      } as UserPreferences;
    }

    // If no preferences exist, create default ones
    const newPrefs: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as UserPreferences;

    await setDoc(docRef, {
      ...newPrefs,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return newPrefs;
  } catch (error) {
    console.error('Error getting user preferences:', error);
    throw new Error('Failed to load preferences');
  }
}

/**
 * Update user preferences
 */
export async function updateUserPreferences(
  userId: string,
  updates: Partial<UserPreferences>
): Promise<void> {
  try {
    const docRef = doc(db, 'users_private', userId);

    // Clean undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await updateDoc(docRef, {
      ...cleanUpdates,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    throw new Error('Failed to update preferences');
  }
}

/**
 * Block a user
 */
export async function blockUser(userId: string, userToBlockId: string): Promise<void> {
  try {
    const prefs = await getUserPreferences(userId);
    const blockedUsers = prefs.blockedUsers || [];

    if (!blockedUsers.includes(userToBlockId)) {
      blockedUsers.push(userToBlockId);
      await updateUserPreferences(userId, { blockedUsers });
    }
  } catch (error) {
    console.error('Error blocking user:', error);
    throw new Error('Failed to block user');
  }
}

/**
 * Unblock a user
 */
export async function unblockUser(userId: string, userToUnblockId: string): Promise<void> {
  try {
    const prefs = await getUserPreferences(userId);
    const blockedUsers = (prefs.blockedUsers || []).filter(id => id !== userToUnblockId);

    await updateUserPreferences(userId, { blockedUsers });
  } catch (error) {
    console.error('Error unblocking user:', error);
    throw new Error('Failed to unblock user');
  }
}

/**
 * Update verification status
 */
export async function updateVerificationStatus(
  userId: string,
  status: {
    phoneVerified?: boolean;
    emailVerified?: boolean;
    idVerificationStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  }
): Promise<void> {
  try {
    await updateUserPreferences(userId, status);
  } catch (error) {
    console.error('Error updating verification status:', error);
    throw new Error('Failed to update verification status');
  }
}

/**
 * Get blocked users list with profile data
 */
export async function getBlockedUsersWithProfiles(userId: string): Promise<any[]> {
  try {
    const prefs = await getUserPreferences(userId);
    const blockedUserIds = prefs.blockedUsers || [];

    if (blockedUserIds.length === 0) {
      return [];
    }

    // Fetch profiles for blocked users
    const { getUserProfile } = await import('./users');
    const profiles = await Promise.all(
      blockedUserIds.map(async (blockedUserId) => {
        try {
          const profile = await getUserProfile(blockedUserId);
          return { ...profile, id: blockedUserId };
        } catch (error) {
          console.error(`Error fetching profile for ${blockedUserId}:`, error);
          return null;
        }
      })
    );

    return profiles.filter(p => p !== null);
  } catch (error) {
    console.error('Error getting blocked users:', error);
    throw new Error('Failed to load blocked users');
  }
}
