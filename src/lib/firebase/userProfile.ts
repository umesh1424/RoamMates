/**
 * User Profile Service
 *
 * Handles extended user profile operations including:
 * - Fetching detailed user profiles
 * - User stats (friends count, events attended)
 * - Current plan/activity
 * - Mutual friends
 * - Recent activity
 * - Blocking/reporting users
 */

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  orderBy,
  limit as firestoreLimit,
  Timestamp,
  addDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { firestore } from './config';
import { PublicUserProfile, getFriends, checkFriendshipStatus, FriendshipStatus } from './friends';
import { PlanFeedItem } from './feed';

// =============================================================================
// TYPES
// =============================================================================

export interface UserStats {
  friendsCount: number;
  eventsAttended: number;
  eventsHosted: number;
  joinedDate: Timestamp;
}

export interface UserActivity {
  id: string;
  type: 'post' | 'plan_rsvp' | 'plan_created';
  content?: string;
  planId?: string;
  planTitle?: string;
  timestamp: Timestamp;
}

export interface ExtendedUserProfile extends PublicUserProfile {
  coverImageUrl?: string;
  currentPlanId?: string;
  currentPlan?: PlanFeedItem;
  stats: UserStats;
  relationshipStatus: FriendshipStatus;
  mutualFriends: PublicUserProfile[];
  recentActivity: UserActivity[];
}

export interface BlockedUser {
  id: string;
  userId: string;
  blockedUserId: string;
  createdAt: Timestamp;
}

export interface ReportedUser {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  description?: string;
  createdAt: Timestamp;
}

// =============================================================================
// GET EXTENDED USER PROFILE
// =============================================================================

/**
 * Get comprehensive user profile with stats, relationship status, and activity
 */
export async function getExtendedUserProfile(
  userId: string,
  currentUserId: string
): Promise<ExtendedUserProfile | null> {
  try {
    // Get basic profile
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    const userData = userSnap.data();
    const basicProfile: PublicUserProfile = {
      id: userSnap.id,
      name: userData.name,
      bio: userData.bio,
      vibes: userData.vibes || [],
      profileImageUrl: userData.profileImageUrl,
      isVerified: userData.isVerified,
      statusMessage: userData.statusMessage,
      createdAt: userData.createdAt,
    };

    // Get all data in parallel
    const [stats, relationshipStatus, mutualFriends, recentActivity, currentPlan] =
      await Promise.all([
        getUserStats(userId),
        checkFriendshipStatus(currentUserId, userId),
        getMutualFriends(currentUserId, userId),
        getRecentActivity(userId, 10),
        userData.currentPlanId ? getPlanById(userData.currentPlanId) : Promise.resolve(undefined),
      ]);

    return {
      ...basicProfile,
      coverImageUrl: userData.coverImageUrl,
      currentPlanId: userData.currentPlanId,
      currentPlan,
      stats,
      relationshipStatus,
      mutualFriends,
      recentActivity,
    };
  } catch (error) {
    console.error('Error getting extended user profile:', error);
    throw new Error('Failed to load user profile');
  }
}

// =============================================================================
// GET USER STATS
// =============================================================================

/**
 * Get user statistics
 */
export async function getUserStats(userId: string): Promise<UserStats> {
  try {
    // Get user creation date
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);
    const joinedDate = userSnap.exists() ? userSnap.data().createdAt : Timestamp.now();

    // Get friends count
    const friendshipsRef = collection(firestore, 'friendships');
    const friendsQuery = query(friendshipsRef, where('userId', '==', userId));
    const friendsSnapshot = await getDocs(friendsQuery);
    const friendsCount = friendsSnapshot.size;

    // Get events attended (RSVPs)
    const rsvpsRef = collection(firestore, 'plan_rsvps');
    const rsvpsQuery = query(rsvpsRef, where('userId', '==', userId));
    const rsvpsSnapshot = await getDocs(rsvpsQuery);
    const eventsAttended = rsvpsSnapshot.size;

    // Get events hosted (created plans)
    const plansRef = collection(firestore, 'plans');
    const hostedQuery = query(plansRef, where('creatorId', '==', userId));
    const hostedSnapshot = await getDocs(hostedQuery);
    const eventsHosted = hostedSnapshot.size;

    return {
      friendsCount,
      eventsAttended,
      eventsHosted,
      joinedDate,
    };
  } catch (error) {
    console.error('Error getting user stats:', error);
    return {
      friendsCount: 0,
      eventsAttended: 0,
      eventsHosted: 0,
      joinedDate: Timestamp.now(),
    };
  }
}

// =============================================================================
// GET MUTUAL FRIENDS
// =============================================================================

/**
 * Get friends in common between two users
 */
export async function getMutualFriends(
  userId: string,
  otherUserId: string
): Promise<PublicUserProfile[]> {
  try {
    // Get both users' friends
    const [userFriends, otherUserFriends] = await Promise.all([
      getFriends(userId),
      getFriends(otherUserId),
    ]);

    const userFriendIds = new Set(userFriends.map((f) => f.friendId));
    const mutualFriendIds = otherUserFriends
      .filter((f) => userFriendIds.has(f.friendId))
      .map((f) => f.friend)
      .filter((f): f is PublicUserProfile => f !== undefined);

    return mutualFriendIds.slice(0, 10); // Limit to 10
  } catch (error) {
    console.error('Error getting mutual friends:', error);
    return [];
  }
}

// =============================================================================
// GET RECENT ACTIVITY
// =============================================================================

/**
 * Get user's recent activity (posts, RSVPs, created plans)
 */
export async function getRecentActivity(
  userId: string,
  limit: number = 10
): Promise<UserActivity[]> {
  try {
    const activities: UserActivity[] = [];

    // Get recent posts
    const postsRef = collection(firestore, 'posts');
    const postsQuery = query(
      postsRef,
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc'),
      firestoreLimit(5)
    );
    const postsSnapshot = await getDocs(postsQuery);

    postsSnapshot.forEach((doc) => {
      const data = doc.data();
      activities.push({
        id: doc.id,
        type: 'post',
        content: data.content,
        timestamp: data.createdAt,
      });
    });

    // Get recent RSVPs
    const rsvpsRef = collection(firestore, 'plan_rsvps');
    const rsvpsQuery = query(
      rsvpsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      firestoreLimit(5)
    );
    const rsvpsSnapshot = await getDocs(rsvpsQuery);

    for (const docSnap of rsvpsSnapshot.docs) {
      const data = docSnap.data();
      const planId = data.planId;

      // Get plan title
      const planRef = doc(firestore, 'plans', planId);
      const planDoc = await getDoc(planRef);
      const planTitle = planDoc.exists() ? planDoc.data()?.title : 'Unknown Plan';

      activities.push({
        id: docSnap.id,
        type: 'plan_rsvp',
        planId,
        planTitle,
        timestamp: data.createdAt,
      });
    }

    // Get recent created plans
    const plansRef = collection(firestore, 'plans');
    const plansQuery = query(
      plansRef,
      where('creatorId', '==', userId),
      orderBy('createdAt', 'desc'),
      firestoreLimit(5)
    );
    const plansSnapshot = await getDocs(plansQuery);

    plansSnapshot.forEach((doc) => {
      const data = doc.data();
      activities.push({
        id: doc.id,
        type: 'plan_created',
        planId: doc.id,
        planTitle: data.title,
        timestamp: data.createdAt,
      });
    });

    // Sort all activities by timestamp and return limited amount
    activities.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());
    return activities.slice(0, limit);
  } catch (error) {
    console.error('Error getting recent activity:', error);
    return [];
  }
}

// =============================================================================
// GET PLAN BY ID
// =============================================================================

/**
 * Get plan details by ID
 */
async function getPlanById(planId: string): Promise<PlanFeedItem | undefined> {
  try {
    const planRef = doc(firestore, 'plans', planId);
    const planSnap = await getDoc(planRef);

    if (!planSnap.exists()) {
      return undefined;
    }

    const planData = planSnap.data();

    return {
      id: planSnap.id,
      type: 'plan',
      matchScore: 0,
      matchingVibes: [],
      timestamp: planData.createdAt || Timestamp.now(),
      title: planData.title,
      description: planData.description,
      venue: {
        name: planData.venueName || 'Venue',
        location: planData.location || '',
      },
      startTime: planData.startTime,
      endTime: planData.endTime,
      price: planData.price || 0,
      capacity: planData.capacity || 0,
      attendees: planData.attendees || 0,
      attendeeAvatars: planData.attendeeAvatars || [],
      imageUrl: planData.imageUrl,
      bonvoyPoints: planData.bonvoyPoints || 0,
      isSponsored: planData.isSponsored || false,
      sponsoredRank: planData.sponsoredRank,
      hotelId: planData.hotelId,
      vibes: planData.vibes || [],
      creatorId: planData.creatorId,
    };
  } catch (error) {
    console.error('Error getting plan by ID:', error);
    return undefined;
  }
}

// =============================================================================
// BLOCK USER
// =============================================================================

/**
 * Block a user
 */
export async function blockUser(userId: string, blockedUserId: string): Promise<void> {
  try {
    // Check if already blocked
    const blockedRef = collection(firestore, 'blocked_users');
    const existingQuery = query(
      blockedRef,
      where('userId', '==', userId),
      where('blockedUserId', '==', blockedUserId)
    );
    const existingSnapshot = await getDocs(existingQuery);

    if (!existingSnapshot.empty) {
      throw new Error('User is already blocked');
    }

    // Add block
    await addDoc(blockedRef, {
      userId,
      blockedUserId,
      createdAt: serverTimestamp(),
    });
  } catch (error: any) {
    console.error('Error blocking user:', error);
    throw error;
  }
}

// =============================================================================
// UNBLOCK USER
// =============================================================================

/**
 * Unblock a user
 */
export async function unblockUser(userId: string, blockedUserId: string): Promise<void> {
  try {
    const blockedRef = collection(firestore, 'blocked_users');
    const q = query(
      blockedRef,
      where('userId', '==', userId),
      where('blockedUserId', '==', blockedUserId)
    );
    const snapshot = await getDocs(q);

    // Delete all matching block records
    const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error unblocking user:', error);
    throw new Error('Failed to unblock user');
  }
}

// =============================================================================
// CHECK IF BLOCKED
// =============================================================================

/**
 * Check if a user is blocked
 */
export async function isUserBlocked(
  userId: string,
  otherUserId: string
): Promise<boolean> {
  try {
    const blockedRef = collection(firestore, 'blocked_users');

    // Check if userId blocked otherUserId
    const q1 = query(
      blockedRef,
      where('userId', '==', userId),
      where('blockedUserId', '==', otherUserId)
    );

    // Check if otherUserId blocked userId
    const q2 = query(
      blockedRef,
      where('userId', '==', otherUserId),
      where('blockedUserId', '==', userId)
    );

    const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

    return !snapshot1.empty || !snapshot2.empty;
  } catch (error) {
    console.error('Error checking if user is blocked:', error);
    return false;
  }
}

// =============================================================================
// REPORT USER
// =============================================================================

/**
 * Report a user for inappropriate behavior
 */
export async function reportUser(
  reporterId: string,
  reportedUserId: string,
  reason: string,
  description?: string
): Promise<void> {
  try {
    const reportsRef = collection(firestore, 'user_reports');
    await addDoc(reportsRef, {
      reporterId,
      reportedUserId,
      reason,
      description: description || '',
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error reporting user:', error);
    throw new Error('Failed to report user');
  }
}
