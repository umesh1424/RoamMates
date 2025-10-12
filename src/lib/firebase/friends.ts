/**
 * Friend Management Service
 *
 * Handles all friend-related operations including:
 * - Searching for users
 * - Sending/accepting/rejecting friend requests
 * - Managing friendships
 */

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  runTransaction,
  orderBy,
  limit,
  Timestamp,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { firestore } from './config';

// =============================================================================
// TYPES
// =============================================================================

export interface PublicUserProfile {
  id: string;
  name: string;
  bio?: string;
  vibes: string[];
  profileImageUrl?: string;
  isVerified?: boolean;
  statusMessage?: string;
  createdAt: Timestamp;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  fromUser?: PublicUserProfile; // Populated when querying
  toUser?: PublicUserProfile; // Populated when querying
}

export interface Friendship {
  id: string;
  userId: string;
  friendId: string;
  createdAt: Timestamp;
  friend?: PublicUserProfile; // Populated when querying
}

export type FriendshipStatus = 'friends' | 'pending_sent' | 'pending_received' | 'none';

// =============================================================================
// SEARCH USERS
// =============================================================================

/**
 * Search for users by name
 * Excludes current user and existing friends
 */
export async function searchUsers(
  searchQuery: string,
  currentUserId: string
): Promise<PublicUserProfile[]> {
  try {
    if (!searchQuery || searchQuery.trim().length < 2) {
      return [];
    }

    const searchLower = searchQuery.toLowerCase();

    // Get existing friends to exclude from results
    const friends = await getFriends(currentUserId);
    const friendIds = friends.map((f) => f.friendId);

    // Query users_public collection
    const usersRef = collection(firestore, 'users_public');
    const usersQuery = query(usersRef, orderBy('name'), limit(50));

    const snapshot = await getDocs(usersQuery);

    // Filter results on client side (Firestore doesn't support case-insensitive search)
    const results = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      } as PublicUserProfile))
      .filter((user) => {
        // Exclude current user
        if (user.id === currentUserId) return false;

        // Exclude existing friends
        if (friendIds.includes(user.id)) return false;

        // Filter by search query (case-insensitive)
        const nameLower = user.name?.toLowerCase() || '';
        return nameLower.includes(searchLower);
      })
      .slice(0, 20); // Limit to 20 results

    return results;
  } catch (error) {
    console.error('Error searching users:', error);
    throw new Error('Failed to search users');
  }
}

// =============================================================================
// SEND FRIEND REQUEST
// =============================================================================

/**
 * Send a friend request to another user
 * Handles edge cases: deleted users, existing requests, already friends
 */
export async function sendFriendRequest(
  fromUserId: string,
  toUserId: string
): Promise<string> {
  try {
    // Edge case: Check if target user exists
    const targetUser = await getPublicUserProfile(toUserId);
    if (!targetUser) {
      throw new Error('User not found. They may have deleted their account.');
    }

    // Edge case: Check if request already exists in either direction
    const existingRequest = await checkExistingRequest(fromUserId, toUserId);
    if (existingRequest) {
      throw new Error('Friend request already exists');
    }

    // Edge case: Check if already friends
    const status = await checkFriendshipStatus(fromUserId, toUserId);
    if (status === 'friends') {
      throw new Error('Already friends with this user');
    }

    // Edge case: Can't send request to yourself
    if (fromUserId === toUserId) {
      throw new Error('Cannot send friend request to yourself');
    }

    // Create friend request
    const requestsRef = collection(firestore, 'friend_requests');
    const docRef = await addDoc(requestsRef, {
      fromUserId,
      toUserId,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error: any) {
    console.error('Error sending friend request:', error);
    throw error;
  }
}

// =============================================================================
// GET FRIEND REQUESTS
// =============================================================================

/**
 * Get friend requests (received or sent)
 */
export async function getFriendRequests(
  userId: string,
  type: 'received' | 'sent'
): Promise<FriendRequest[]> {
  try {
    const requestsRef = collection(firestore, 'friend_requests');
    const field = type === 'received' ? 'toUserId' : 'fromUserId';

    const q = query(
      requestsRef,
      where(field, '==', userId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    // Get user details for each request
    const requests = await Promise.all(
      snapshot.docs.map(async (docSnap) => {
        const data = docSnap.data();
        const request: FriendRequest = {
          id: docSnap.id,
          fromUserId: data.fromUserId,
          toUserId: data.toUserId,
          status: data.status,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };

        // Populate user details
        if (type === 'received') {
          // Get sender's details
          request.fromUser = await getPublicUserProfile(data.fromUserId);
        } else {
          // Get recipient's details
          request.toUser = await getPublicUserProfile(data.toUserId);
        }

        return request;
      })
    );

    return requests;
  } catch (error) {
    console.error('Error getting friend requests:', error);
    throw new Error('Failed to get friend requests');
  }
}

// =============================================================================
// ACCEPT FRIEND REQUEST
// =============================================================================

/**
 * Accept a friend request
 * Creates bidirectional friendship using transaction
 * Handles edge cases: deleted users, invalid request state
 */
export async function acceptFriendRequest(requestId: string): Promise<void> {
  try {
    await runTransaction(firestore, async (transaction) => {
      // Get the request document
      const requestRef = doc(firestore, 'friend_requests', requestId);
      const requestSnap = await transaction.get(requestRef);

      // Edge case: Request doesn't exist
      if (!requestSnap.exists()) {
        throw new Error('Friend request not found. It may have been canceled.');
      }

      const requestData = requestSnap.data();

      // Edge case: Request is not pending anymore
      if (requestData.status !== 'pending') {
        throw new Error('Friend request is no longer pending');
      }

      const { fromUserId, toUserId } = requestData;

      // Edge case: Check if both users still exist (outside transaction for simplicity)
      // Note: We do this check before the transaction for better error messages
    });

    // Verify users exist before transaction
    const requestRef = doc(firestore, 'friend_requests', requestId);
    const requestSnap = await getDoc(requestRef);

    if (!requestSnap.exists()) {
      throw new Error('Friend request not found');
    }

    const requestData = requestSnap.data();
    const { fromUserId, toUserId } = requestData;

    const [fromUser, toUser] = await Promise.all([
      getPublicUserProfile(fromUserId),
      getPublicUserProfile(toUserId),
    ]);

    if (!fromUser) {
      throw new Error('The user who sent this request no longer exists');
    }

    if (!toUser) {
      throw new Error('Your account was not found');
    }

    // Now perform the transaction
    await runTransaction(firestore, async (transaction) => {
      const requestRef = doc(firestore, 'friend_requests', requestId);
      const requestSnap = await transaction.get(requestRef);

      if (!requestSnap.exists()) {
        throw new Error('Friend request not found');
      }

      const requestData = requestSnap.data();

      if (requestData.status !== 'pending') {
        throw new Error('Friend request is no longer pending');
      }

      const { fromUserId, toUserId } = requestData;

      // Create bidirectional friendship
      const friendshipsRef = collection(firestore, 'friendships');

      // Friendship 1: fromUserId -> toUserId
      const friendship1Ref = doc(friendshipsRef);
      transaction.set(friendship1Ref, {
        userId: fromUserId,
        friendId: toUserId,
        createdAt: serverTimestamp(),
      });

      // Friendship 2: toUserId -> fromUserId
      const friendship2Ref = doc(friendshipsRef);
      transaction.set(friendship2Ref, {
        userId: toUserId,
        friendId: fromUserId,
        createdAt: serverTimestamp(),
      });

      // Update request status
      transaction.update(requestRef, {
        status: 'accepted',
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error: any) {
    console.error('Error accepting friend request:', error);
    throw error;
  }
}

// =============================================================================
// REJECT FRIEND REQUEST
// =============================================================================

/**
 * Reject a friend request
 */
export async function rejectFriendRequest(requestId: string): Promise<void> {
  try {
    const requestRef = doc(firestore, 'friend_requests', requestId);
    await updateDoc(requestRef, {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error rejecting friend request:', error);
    throw new Error('Failed to reject friend request');
  }
}

// =============================================================================
// CANCEL FRIEND REQUEST
// =============================================================================

/**
 * Cancel a sent friend request
 */
export async function cancelFriendRequest(requestId: string): Promise<void> {
  try {
    const requestRef = doc(firestore, 'friend_requests', requestId);
    await deleteDoc(requestRef);
  } catch (error) {
    console.error('Error canceling friend request:', error);
    throw new Error('Failed to cancel friend request');
  }
}

// =============================================================================
// REAL-TIME LISTENERS
// =============================================================================

/**
 * Subscribe to friend requests in real-time
 */
export function subscribeFriendRequests(
  userId: string,
  type: 'received' | 'sent',
  onUpdate: (requests: FriendRequest[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const requestsRef = collection(firestore, 'friend_requests');
  const field = type === 'received' ? 'toUserId' : 'fromUserId';

  const q = query(
    requestsRef,
    where(field, '==', userId),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        // Get user details for each request
        const requests = await Promise.all(
          snapshot.docs.map(async (docSnap) => {
            const data = docSnap.data();
            const request: FriendRequest = {
              id: docSnap.id,
              fromUserId: data.fromUserId,
              toUserId: data.toUserId,
              status: data.status,
              createdAt: data.createdAt,
              updatedAt: data.updatedAt,
            };

            // Populate user details
            if (type === 'received') {
              request.fromUser = await getPublicUserProfile(data.fromUserId);
            } else {
              request.toUser = await getPublicUserProfile(data.toUserId);
            }

            return request;
          })
        );

        onUpdate(requests);
      } catch (error: any) {
        if (onError) {
          onError(error);
        } else {
          console.error('Error in friend requests listener:', error);
        }
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error in friend requests listener:', error);
      }
    }
  );
}

/**
 * Subscribe to friends list in real-time
 */
export function subscribeFriends(
  userId: string,
  onUpdate: (friends: Friendship[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const friendshipsRef = collection(firestore, 'friendships');
  const q = query(friendshipsRef, where('userId', '==', userId));

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        // Get friend details for each friendship
        const friendships = await Promise.all(
          snapshot.docs.map(async (docSnap) => {
            const data = docSnap.data();
            const friendship: Friendship = {
              id: docSnap.id,
              userId: data.userId,
              friendId: data.friendId,
              createdAt: data.createdAt,
            };

            // Populate friend's profile
            friendship.friend = await getPublicUserProfile(data.friendId);

            return friendship;
          })
        );

        // Sort alphabetically by name
        friendships.sort((a, b) => {
          const nameA = a.friend?.name || '';
          const nameB = b.friend?.name || '';
          return nameA.localeCompare(nameB);
        });

        onUpdate(friendships);
      } catch (error: any) {
        if (onError) {
          onError(error);
        } else {
          console.error('Error in friends listener:', error);
        }
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error in friends listener:', error);
      }
    }
  );
}

/**
 * Get count of pending friend requests
 */
export async function getPendingRequestsCount(userId: string): Promise<number> {
  try {
    const requestsRef = collection(firestore, 'friend_requests');
    const q = query(
      requestsRef,
      where('toUserId', '==', userId),
      where('status', '==', 'pending')
    );

    const snapshot = await getDocs(q);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting pending requests count:', error);
    return 0;
  }
}

/**
 * Subscribe to pending friend requests count
 */
export function subscribePendingRequestsCount(
  userId: string,
  onUpdate: (count: number) => void
): Unsubscribe {
  const requestsRef = collection(firestore, 'friend_requests');
  const q = query(
    requestsRef,
    where('toUserId', '==', userId),
    where('status', '==', 'pending')
  );

  return onSnapshot(q, (snapshot) => {
    onUpdate(snapshot.size);
  });
}

// =============================================================================
// GET FRIENDS
// =============================================================================

/**
 * Get user's friends list
 */
export async function getFriends(userId: string): Promise<Friendship[]> {
  try {
    const friendshipsRef = collection(firestore, 'friendships');
    const q = query(friendshipsRef, where('userId', '==', userId));

    const snapshot = await getDocs(q);

    // Get friend details for each friendship
    const friendships = await Promise.all(
      snapshot.docs.map(async (docSnap) => {
        const data = docSnap.data();
        const friendship: Friendship = {
          id: docSnap.id,
          userId: data.userId,
          friendId: data.friendId,
          createdAt: data.createdAt,
        };

        // Populate friend's profile
        friendship.friend = await getPublicUserProfile(data.friendId);

        return friendship;
      })
    );

    // Sort alphabetically by name
    friendships.sort((a, b) => {
      const nameA = a.friend?.name || '';
      const nameB = b.friend?.name || '';
      return nameA.localeCompare(nameB);
    });

    return friendships;
  } catch (error) {
    console.error('Error getting friends:', error);
    throw new Error('Failed to get friends');
  }
}

// =============================================================================
// REMOVE FRIEND
// =============================================================================

/**
 * Remove a friend (delete both friendship documents)
 */
export async function removeFriend(userId: string, friendId: string): Promise<void> {
  try {
    // Find both friendship documents
    const friendshipsRef = collection(firestore, 'friendships');

    // Find friendship 1: userId -> friendId
    const q1 = query(
      friendshipsRef,
      where('userId', '==', userId),
      where('friendId', '==', friendId)
    );
    const snapshot1 = await getDocs(q1);

    // Find friendship 2: friendId -> userId
    const q2 = query(
      friendshipsRef,
      where('userId', '==', friendId),
      where('friendId', '==', userId)
    );
    const snapshot2 = await getDocs(q2);

    // Delete both documents
    const deletePromises: Promise<void>[] = [];

    snapshot1.forEach((doc) => {
      deletePromises.push(deleteDoc(doc.ref));
    });

    snapshot2.forEach((doc) => {
      deletePromises.push(deleteDoc(doc.ref));
    });

    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error removing friend:', error);
    throw new Error('Failed to remove friend');
  }
}

// =============================================================================
// CHECK FRIENDSHIP STATUS
// =============================================================================

/**
 * Check the friendship status between two users
 */
export async function checkFriendshipStatus(
  userId: string,
  otherUserId: string
): Promise<FriendshipStatus> {
  try {
    // Check if friends
    const friendshipsRef = collection(firestore, 'friendships');
    const friendshipQuery = query(
      friendshipsRef,
      where('userId', '==', userId),
      where('friendId', '==', otherUserId)
    );
    const friendshipSnapshot = await getDocs(friendshipQuery);

    if (!friendshipSnapshot.empty) {
      return 'friends';
    }

    // Check for pending requests
    const requestsRef = collection(firestore, 'friend_requests');

    // Check sent requests
    const sentQuery = query(
      requestsRef,
      where('fromUserId', '==', userId),
      where('toUserId', '==', otherUserId),
      where('status', '==', 'pending')
    );
    const sentSnapshot = await getDocs(sentQuery);

    if (!sentSnapshot.empty) {
      return 'pending_sent';
    }

    // Check received requests
    const receivedQuery = query(
      requestsRef,
      where('fromUserId', '==', otherUserId),
      where('toUserId', '==', userId),
      where('status', '==', 'pending')
    );
    const receivedSnapshot = await getDocs(receivedQuery);

    if (!receivedSnapshot.empty) {
      return 'pending_received';
    }

    return 'none';
  } catch (error) {
    console.error('Error checking friendship status:', error);
    throw new Error('Failed to check friendship status');
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get public user profile
 * Returns undefined if user doesn't exist (edge case: deleted account)
 */
async function getPublicUserProfile(userId: string): Promise<PublicUserProfile | undefined> {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      console.warn(`User profile not found: ${userId} (account may be deleted)`);
      return undefined;
    }

    return {
      id: userSnap.id,
      ...userSnap.data(),
    } as PublicUserProfile;
  } catch (error) {
    console.error('Error getting public user profile:', error);
    return undefined;
  }
}

/**
 * Check if a friend request already exists between two users
 */
async function checkExistingRequest(
  fromUserId: string,
  toUserId: string
): Promise<boolean> {
  try {
    const requestsRef = collection(firestore, 'friend_requests');

    // Check for existing pending request in either direction
    const q1 = query(
      requestsRef,
      where('fromUserId', '==', fromUserId),
      where('toUserId', '==', toUserId),
      where('status', '==', 'pending')
    );

    const q2 = query(
      requestsRef,
      where('fromUserId', '==', toUserId),
      where('toUserId', '==', fromUserId),
      where('status', '==', 'pending')
    );

    const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

    return !snapshot1.empty || !snapshot2.empty;
  } catch (error) {
    console.error('Error checking existing request:', error);
    return false;
  }
}
