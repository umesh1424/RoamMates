/**
 * Marriott Connect - TypeScript Type Definitions
 *
 * Complete type definitions for all Firestore collections and app data structures.
 */

import { Timestamp, GeoPoint } from 'firebase/firestore';

// =============================================================================
// VIBE TAGS
// =============================================================================

export type VibeTagId =
  | 'foodie'
  | 'adventure'
  | 'nightlife'
  | 'culture'
  | 'wellness'
  | 'business'
  | 'shopping'
  | 'nature'
  | 'beach'
  | 'fitness'
  | 'art'
  | 'music';

// =============================================================================
// USER COLLECTIONS
// =============================================================================

/**
 * users_public Collection
 * Public profile information visible to other users
 */
export interface UserPublic {
  id: string; // Firebase Auth UID
  firstName: string;
  lastName: string;
  displayName: string;
  profileImageUrl?: string;
  bio?: string;
  vibes: VibeTagId[]; // Array of selected vibe tag IDs
  hometown?: string;
  marriottBonvoyNumber?: string; // Optional loyalty number
  bonvoyPoints: number; // Points earned through app
  joinedAt: Timestamp;
  lastActiveAt: Timestamp;
  isOnline: boolean;
  currentHotelId?: string; // Reference to current hotel check-in
  currentLocation?: GeoPoint; // Current location for discovery
  totalFriends: number;
  totalPlans: number;
  totalPosts: number;
  verified: boolean; // Verified guest status
}

/**
 * users_private Collection
 * Private user data not visible to other users
 */
export interface UserPrivate {
  id: string; // Same as Firebase Auth UID
  email: string;
  phoneNumber?: string;
  dateOfBirth?: Timestamp;
  gender?: 'male' | 'female' | 'non-binary' | 'other' | 'prefer-not-to-say';
  notificationSettings: {
    friendRequests: boolean;
    planInvites: boolean;
    messages: boolean;
    nearbyEvents: boolean;
    pushEnabled: boolean;
    emailEnabled: boolean;
  };
  privacySettings: {
    showLocation: boolean;
    showHotel: boolean;
    allowFriendRequests: boolean;
    profileVisibility: 'public' | 'friends' | 'private';
  };
  blockedUserIds: string[]; // Array of blocked user IDs
  deviceTokens: string[]; // Push notification tokens
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// =============================================================================
// FRIENDSHIP COLLECTIONS
// =============================================================================

/**
 * friendships Collection
 * Active friend connections between users
 */
export interface Friendship {
  id: string; // Auto-generated document ID
  userIds: [string, string]; // Array of exactly 2 user IDs (for querying)
  user1Id: string;
  user2Id: string;
  status: 'active'; // Always active (pending is in friend_requests)
  createdAt: Timestamp;
  lastInteractionAt?: Timestamp; // Last message or plan together
}

/**
 * friend_requests Collection
 * Pending friend requests between users
 */
export interface FriendRequest {
  id: string; // Auto-generated document ID
  fromUserId: string; // User who sent the request
  toUserId: string; // User who received the request
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  message?: string; // Optional message with request
  createdAt: Timestamp;
  respondedAt?: Timestamp;
}

// =============================================================================
// PLANS AND BOOKINGS
// =============================================================================

/**
 * plans Collection
 * Events, activities, and meetups created by users
 */
export interface Plan {
  id: string; // Auto-generated document ID
  creatorId: string; // User who created the plan
  title: string;
  description: string;
  vibes: VibeTagId[]; // Related vibe tags
  location: {
    address: string;
    geoPoint: GeoPoint;
    placeName?: string;
    hotelId?: string; // If at a hotel
  };
  dateTime: Timestamp; // When the plan happens
  duration?: number; // Duration in minutes
  maxParticipants?: number; // Max number of people (null = unlimited)
  currentParticipants: number; // Current participant count
  participantIds: string[]; // Array of user IDs attending
  invitedUserIds: string[]; // Users invited but not yet responded
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  isPublic: boolean; // Public plans visible to all nearby users
  imageUrl?: string;
  qrCodeData?: string; // QR code for check-ins
  checkedInUserIds: string[]; // Users who checked in via QR
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * bookings Collection
 * Hotel booking information for users
 */
export interface Booking {
  id: string; // Auto-generated document ID
  userId: string;
  hotelId: string; // Reference to hotel (could be separate collection)
  hotelName: string;
  hotelAddress: string;
  hotelLocation: GeoPoint;
  confirmationNumber: string;
  checkInDate: Timestamp;
  checkOutDate: Timestamp;
  roomNumber?: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  verified: boolean; // Verified via confirmation number
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// =============================================================================
// SOCIAL COLLECTIONS
// =============================================================================

/**
 * posts Collection
 * User posts, updates, and shared experiences
 */
export interface Post {
  id: string; // Auto-generated document ID
  authorId: string;
  content: string;
  imageUrls?: string[]; // Array of image URLs
  vibes: VibeTagId[]; // Related vibe tags
  location?: {
    address: string;
    geoPoint: GeoPoint;
    placeName?: string;
  };
  planId?: string; // Reference to related plan
  visibility: 'public' | 'friends' | 'private';
  likeCount: number;
  commentCount: number;
  likedByUserIds: string[]; // Users who liked this post
  status: 'active' | 'deleted';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * chats Collection
 * Chat conversation metadata between users
 */
export interface Chat {
  id: string; // Auto-generated document ID
  type: 'direct' | 'group' | 'plan'; // Chat type
  participantIds: string[]; // All users in the chat
  participantNames: { [userId: string]: string }; // User ID to display name map
  participantImages: { [userId: string]: string }; // User ID to profile image map
  lastMessage?: {
    senderId: string;
    content: string;
    timestamp: Timestamp;
    type: 'text' | 'image' | 'location';
  };
  planId?: string; // If this is a plan-related group chat
  unreadCounts: { [userId: string]: number }; // Unread count per user
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * messages Collection
 * Individual messages within chats
 */
export interface Message {
  id: string; // Auto-generated document ID
  chatId: string; // Reference to parent chat
  senderId: string;
  senderName: string; // Denormalized for performance
  senderImage?: string; // Denormalized for performance
  type: 'text' | 'image' | 'location' | 'plan-invite' | 'system';
  content: string; // Message text
  imageUrl?: string; // If type is 'image'
  location?: GeoPoint; // If type is 'location'
  metadata?: {
    planId?: string; // If type is 'plan-invite'
    planTitle?: string;
    [key: string]: any; // Flexible metadata
  };
  readBy: string[]; // Array of user IDs who read this message
  status: 'sent' | 'delivered' | 'read';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// =============================================================================
// PARTNERS COLLECTION
// =============================================================================

/**
 * partners Collection
 * Local businesses, activities, and experiences
 */
export interface Partner {
  id: string; // Auto-generated document ID
  name: string;
  description: string;
  category: string; // e.g., 'restaurant', 'tour', 'activity'
  vibes: VibeTagId[]; // Related vibe tags
  location: {
    address: string;
    geoPoint: GeoPoint;
    city: string;
    state: string;
    country: string;
  };
  contactInfo: {
    phone?: string;
    email?: string;
    website?: string;
  };
  imageUrls: string[];
  priceRange?: '$' | '$$' | '$$$' | '$$$$';
  rating?: number; // Average rating (0-5)
  reviewCount: number;
  bonvoyPointsReward?: number; // Points earned for booking
  hotelIds: string[]; // Hotels this partner is associated with
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// =============================================================================
// HELPER TYPES
// =============================================================================

/**
 * Type for Firestore document data (without id)
 */
export type FirestoreData<T> = Omit<T, 'id'>;

/**
 * Type for creating new documents (without auto-generated fields)
 */
export type CreateUserPublic = Omit<
  UserPublic,
  'id' | 'bonvoyPoints' | 'totalFriends' | 'totalPlans' | 'totalPosts'
>;

export type CreateUserPrivate = Omit<UserPrivate, 'id' | 'createdAt' | 'updatedAt'>;

export type CreatePlan = Omit<
  Plan,
  'id' | 'currentParticipants' | 'checkedInUserIds' | 'createdAt' | 'updatedAt'
>;

export type CreatePost = Omit<
  Post,
  'id' | 'likeCount' | 'commentCount' | 'likedByUserIds' | 'createdAt' | 'updatedAt'
>;

export type CreateMessage = Omit<Message, 'id' | 'readBy' | 'createdAt' | 'updatedAt'>;

// =============================================================================
// QUERY FILTER TYPES
// =============================================================================

/**
 * Filters for searching plans
 */
export interface PlanFilters {
  vibes?: VibeTagId[];
  location?: {
    center: GeoPoint;
    radiusMiles: number;
  };
  dateRange?: {
    start: Timestamp;
    end: Timestamp;
  };
  status?: Plan['status'];
  isPublic?: boolean;
}

/**
 * Filters for searching users
 */
export interface UserFilters {
  vibes?: VibeTagId[];
  location?: {
    center: GeoPoint;
    radiusMiles: number;
  };
  hotelId?: string;
  isOnline?: boolean;
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
  total?: number;
}
