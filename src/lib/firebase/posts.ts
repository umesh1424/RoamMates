/**
 * Posts Service
 *
 * CRUD operations for social posts in the feed.
 * Handles:
 * - Manual posts created by users
 * - Auto-generated "I'm going" posts when RSVPing to events
 * - Post retrieval filtered by hotel and vibes
 * - Post deletion with ownership verification
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { firestore } from './config';
import type { VibeTagId } from '../types';
import { cleanFirestoreData } from '../utils/validation';

// =============================================================================
// TYPES
// =============================================================================

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorProfileImage: string | null;
  hotelId: string;
  content: string;
  vibes: VibeTagId[];
  type: 'manual' | 'going_out' | 'rsvp'; // Type of post
  planId?: string; // If linked to an event
  planTitle?: string; // Event title for RSVP posts
  likeCount: number;
  commentCount: number;
  likedBy: string[]; // User IDs who liked
  moderationStatus: 'pending' | 'approved' | 'rejected';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CreatePostData {
  content: string;
  vibes: VibeTagId[];
  planId?: string;
  type?: 'manual' | 'going_out' | 'rsvp';
}

// =============================================================================
// CREATE POSTS
// =============================================================================

/**
 * Create a new post
 */
export const createPost = async (
  userId: string,
  data: CreatePostData
): Promise<string> => {
  try {
    // Get user profile for name and image
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      throw new Error('User profile not found');
    }

    const userData = userSnap.data();

    // Validate content
    if (!data.content || data.content.trim().length === 0) {
      throw new Error('Post content cannot be empty');
    }

    if (data.content.length > 280) {
      throw new Error('Post content must be 280 characters or less');
    }

    // Get plan details if linked
    let planData = null;
    if (data.planId) {
      const planRef = doc(firestore, 'plans', data.planId);
      const planSnap = await getDoc(planRef);
      if (planSnap.exists()) {
        planData = planSnap.data();
      }
    }

    const postData = {
      authorId: userId,
      authorName: userData.displayName || `${userData.firstName} ${userData.lastName}`,
      authorProfileImage: userData.profileImageUrl || null,
      hotelId: userData.currentHotelId || null,
      content: data.content.trim(),
      vibes: data.vibes,
      type: data.type || 'manual',
      planId: data.planId || null,
      planTitle: planData?.title || null,
      likeCount: 0,
      commentCount: 0,
      likedBy: [],
      moderationStatus: 'approved' as const, // Auto-approve for MVP
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    // Clean undefined values
    const cleanedData = cleanFirestoreData(postData);

    // Create post document
    const postsRef = collection(firestore, 'posts');
    const postDoc = await addDoc(postsRef, cleanedData);

    console.log('✅ Post created:', postDoc.id);
    return postDoc.id;
  } catch (error: any) {
    console.error('❌ Error creating post:', error);
    throw new Error(`Failed to create post: ${error.message}`);
  }
};

/**
 * Create "I'm going" post when user RSVPs to event
 */
export const createRSVPPost = async (
  userId: string,
  planId: string
): Promise<string> => {
  try {
    // Get plan details
    const planRef = doc(firestore, 'plans', planId);
    const planSnap = await getDoc(planRef);

    if (!planSnap.exists()) {
      throw new Error('Plan not found');
    }

    const planData = planSnap.data();

    // Create RSVP post
    const postData: CreatePostData = {
      content: `I'm going to ${planData.title}! 🎉`,
      vibes: planData.vibes || [],
      planId: planId,
      type: 'rsvp',
    };

    return await createPost(userId, postData);
  } catch (error: any) {
    console.error('❌ Error creating RSVP post:', error);
    throw new Error(`Failed to create RSVP post: ${error.message}`);
  }
};

// =============================================================================
// READ POSTS
// =============================================================================

/**
 * Get posts for a specific hotel with smart filtering
 */
export const getPosts = async (
  hotelId: string,
  userId: string,
  limitCount: number = 20
): Promise<Post[]> => {
  try {
    const postsRef = collection(firestore, 'posts');

    // Query posts for this hotel, approved only, ordered by recency
    const q = query(
      postsRef,
      where('hotelId', '==', hotelId),
      where('moderationStatus', '==', 'approved'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);

    const posts: Post[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Post));

    console.log(`✅ Fetched ${posts.length} posts for hotel:`, hotelId);
    return posts;
  } catch (error: any) {
    console.error('❌ Error getting posts:', error);
    throw new Error(`Failed to get posts: ${error.message}`);
  }
};

/**
 * Get all posts by a specific user (for profile view)
 */
export const getUserPosts = async (
  userId: string,
  limitCount: number = 50
): Promise<Post[]> => {
  try {
    const postsRef = collection(firestore, 'posts');

    const q = query(
      postsRef,
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const snapshot = await getDocs(q);

    const posts: Post[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    } as Post));

    console.log(`✅ Fetched ${posts.length} posts for user:`, userId);
    return posts;
  } catch (error: any) {
    console.error('❌ Error getting user posts:', error);
    throw new Error(`Failed to get user posts: ${error.message}`);
  }
};

/**
 * Get a single post by ID
 */
export const getPost = async (postId: string): Promise<Post | null> => {
  try {
    const postRef = doc(firestore, 'posts', postId);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists()) {
      return null;
    }

    return { id: postSnap.id, ...postSnap.data() } as Post;
  } catch (error: any) {
    console.error('❌ Error getting post:', error);
    throw new Error(`Failed to get post: ${error.message}`);
  }
};

// =============================================================================
// DELETE POSTS
// =============================================================================

/**
 * Delete a post (only by author)
 */
export const deletePost = async (
  postId: string,
  userId: string
): Promise<void> => {
  try {
    // Get post to verify ownership
    const post = await getPost(postId);

    if (!post) {
      throw new Error('Post not found');
    }

    if (post.authorId !== userId) {
      throw new Error('You can only delete your own posts');
    }

    // Delete post
    const postRef = doc(firestore, 'posts', postId);
    await deleteDoc(postRef);

    console.log('✅ Post deleted:', postId);
  } catch (error: any) {
    console.error('❌ Error deleting post:', error);
    throw new Error(`Failed to delete post: ${error.message}`);
  }
};

// =============================================================================
// LIKE POSTS (Placeholder for future)
// =============================================================================

/**
 * Like/unlike a post
 * TODO: Implement in future iteration
 */
export const toggleLikePost = async (
  postId: string,
  userId: string
): Promise<void> => {
  // Placeholder for future implementation
  console.log('toggleLikePost not yet implemented');
};

// =============================================================================
// REPORT POSTS (Placeholder for future)
// =============================================================================

/**
 * Report a post for moderation
 * TODO: Implement in future iteration
 */
export const reportPost = async (
  postId: string,
  userId: string,
  reason: string
): Promise<void> => {
  // Placeholder for future implementation
  console.log('reportPost not yet implemented');
};

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  createPost,
  createRSVPPost,
  getPosts,
  getUserPosts,
  getPost,
  deletePost,
  toggleLikePost,
  reportPost,
};
