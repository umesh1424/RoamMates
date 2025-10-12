/**
 * Firestore Query Functions
 *
 * These functions will automatically trigger Firebase to suggest composite indexes
 * when you run them for the first time. Click the links in the error messages
 * to auto-create the required indexes.
 */

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Timestamp,
  GeoPoint,
} from 'firebase/firestore';
import { firestore } from './config';
import type {
  Plan,
  UserPublic,
  Post,
  Message,
  Chat,
  Friendship,
  FriendRequest,
  Booking,
  Partner,
  VibeTagId,
} from '../types';

// =============================================================================
// PLANS QUERIES
// =============================================================================

/**
 * Find public upcoming plans
 * Index: plans (isPublic ASC, status ASC, dateTime ASC)
 */
export const getPublicUpcomingPlans = async (limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('isPublic', '==', true),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

/**
 * Find plans by vibes
 * Index: plans (vibes ARRAY_CONTAINS, status ASC, dateTime ASC)
 */
export const getPlansByVibes = async (vibe: VibeTagId, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('vibes', 'array-contains', vibe),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

/**
 * Find public plans by vibes
 * Index: plans (isPublic ASC, vibes ARRAY_CONTAINS, status ASC, dateTime ASC)
 */
export const getPublicPlansByVibes = async (vibe: VibeTagId, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('isPublic', '==', true),
    where('vibes', 'array-contains', vibe),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

/**
 * Find plans by creator
 * Index: plans (creatorId ASC, status ASC, dateTime DESC)
 */
export const getPlansByCreator = async (creatorId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('creatorId', '==', creatorId),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

/**
 * Find plans by participant
 * Index: plans (participantIds ARRAY_CONTAINS, status ASC, dateTime ASC)
 */
export const getPlansByParticipant = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('participantIds', 'array-contains', userId),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

/**
 * Find plans at a hotel
 * Index: plans (location.hotelId ASC, status ASC, dateTime ASC)
 */
export const getPlansByHotel = async (hotelId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'plans'),
    where('location.hotelId', '==', hotelId),
    where('status', '==', 'upcoming'),
    orderBy('dateTime', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Plan));
};

// =============================================================================
// USERS QUERIES
// =============================================================================

/**
 * Find online users at a hotel
 * Index: users_public (currentHotelId ASC, isOnline ASC, lastActiveAt DESC)
 */
export const getOnlineUsersAtHotel = async (hotelId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'users_public'),
    where('currentHotelId', '==', hotelId),
    where('isOnline', '==', true),
    orderBy('lastActiveAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as UserPublic));
};

/**
 * Find online users by vibes
 * Index: users_public (vibes ARRAY_CONTAINS, isOnline ASC, lastActiveAt DESC)
 */
export const getOnlineUsersByVibes = async (vibe: VibeTagId, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'users_public'),
    where('vibes', 'array-contains', vibe),
    where('isOnline', '==', true),
    orderBy('lastActiveAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as UserPublic));
};

/**
 * Find verified users at hotel
 * Index: users_public (currentHotelId ASC, verified ASC, lastActiveAt DESC)
 */
export const getVerifiedUsersAtHotel = async (hotelId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'users_public'),
    where('currentHotelId', '==', hotelId),
    where('verified', '==', true),
    orderBy('lastActiveAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as UserPublic));
};

// =============================================================================
// POSTS QUERIES
// =============================================================================

/**
 * Find posts by author
 * Index: posts (authorId ASC, visibility ASC, status ASC, createdAt DESC)
 */
export const getPostsByAuthor = async (authorId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'posts'),
    where('authorId', '==', authorId),
    where('visibility', '==', 'public'),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Post));
};

/**
 * Find posts by vibes
 * Index: posts (vibes ARRAY_CONTAINS, visibility ASC, status ASC, createdAt DESC)
 */
export const getPostsByVibes = async (vibe: VibeTagId, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'posts'),
    where('vibes', 'array-contains', vibe),
    where('visibility', '==', 'public'),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Post));
};

/**
 * Find posts by plan
 * Index: posts (planId ASC, status ASC, createdAt DESC)
 */
export const getPostsByPlan = async (planId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'posts'),
    where('planId', '==', planId),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Post));
};

// =============================================================================
// MESSAGES & CHATS QUERIES
// =============================================================================

/**
 * Get messages in a chat
 * Index: messages (chatId ASC, createdAt ASC)
 */
export const getMessagesInChat = async (chatId: string, limitCount: number = 50) => {
  const q = query(
    collection(firestore, 'messages'),
    where('chatId', '==', chatId),
    orderBy('createdAt', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Message));
};

/**
 * Get unread messages in a chat
 * Index: messages (chatId ASC, status ASC, createdAt ASC)
 */
export const getUnreadMessagesInChat = async (chatId: string, limitCount: number = 50) => {
  const q = query(
    collection(firestore, 'messages'),
    where('chatId', '==', chatId),
    where('status', '==', 'sent'),
    orderBy('createdAt', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Message));
};

/**
 * Get chats for a user
 * Index: chats (participantIds ARRAY_CONTAINS, updatedAt DESC)
 */
export const getChatsForUser = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'chats'),
    where('participantIds', 'array-contains', userId),
    orderBy('updatedAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Chat));
};

/**
 * Get group chats for a user
 * Index: chats (participantIds ARRAY_CONTAINS, type ASC, updatedAt DESC)
 */
export const getGroupChatsForUser = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'chats'),
    where('participantIds', 'array-contains', userId),
    where('type', '==', 'group'),
    orderBy('updatedAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Chat));
};

// =============================================================================
// FRIENDSHIPS & FRIEND REQUESTS QUERIES
// =============================================================================

/**
 * Get friendships for a user
 * Index: friendships (userIds ARRAY_CONTAINS, status ASC, createdAt DESC)
 */
export const getFriendshipsForUser = async (userId: string, limitCount: number = 100) => {
  const q = query(
    collection(firestore, 'friendships'),
    where('userIds', 'array-contains', userId),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Friendship));
};

/**
 * Get pending friend requests received
 * Index: friend_requests (toUserId ASC, status ASC, createdAt DESC)
 */
export const getPendingFriendRequestsReceived = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'friend_requests'),
    where('toUserId', '==', userId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FriendRequest));
};

/**
 * Get pending friend requests sent
 * Index: friend_requests (fromUserId ASC, status ASC, createdAt DESC)
 */
export const getPendingFriendRequestsSent = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'friend_requests'),
    where('fromUserId', '==', userId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as FriendRequest));
};

// =============================================================================
// BOOKINGS QUERIES
// =============================================================================

/**
 * Get bookings for a user
 * Index: bookings (userId ASC, status ASC, checkInDate ASC)
 */
export const getBookingsForUser = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'bookings'),
    where('userId', '==', userId),
    where('status', '==', 'active'),
    orderBy('checkInDate', 'asc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Booking));
};

/**
 * Get verified bookings for a user
 * Index: bookings (userId ASC, verified ASC, checkInDate DESC)
 */
export const getVerifiedBookingsForUser = async (userId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'bookings'),
    where('userId', '==', userId),
    where('verified', '==', true),
    orderBy('checkInDate', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Booking));
};

// =============================================================================
// PARTNERS QUERIES
// =============================================================================

/**
 * Get partners by vibes
 * Index: partners (vibes ARRAY_CONTAINS, isActive ASC, rating DESC)
 */
export const getPartnersByVibes = async (vibe: VibeTagId, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'partners'),
    where('vibes', 'array-contains', vibe),
    where('isActive', '==', true),
    orderBy('rating', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Partner));
};

/**
 * Get partners by category
 * Index: partners (category ASC, isActive ASC, rating DESC)
 */
export const getPartnersByCategory = async (category: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'partners'),
    where('category', '==', category),
    where('isActive', '==', true),
    orderBy('rating', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Partner));
};

/**
 * Get partners associated with a hotel
 * Index: partners (hotelIds ARRAY_CONTAINS, isActive ASC, rating DESC)
 */
export const getPartnersByHotel = async (hotelId: string, limitCount: number = 20) => {
  const q = query(
    collection(firestore, 'partners'),
    where('hotelIds', 'array-contains', hotelId),
    where('isActive', '==', true),
    orderBy('rating', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Partner));
};
