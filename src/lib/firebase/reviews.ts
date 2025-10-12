/**
 * Reviews Service
 *
 * Handles post-event user reviews for building trust
 * - Create reviews after events end
 * - Fetch user reviews and ratings
 * - Calculate average ratings
 */

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from './config';

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewedUserId: string;
  eventId: string;
  eventTitle: string;
  rating: number; // 1-5
  comment?: string; // Optional, max 280 chars
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRating {
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: {
    '5': number;
    '4': number;
    '3': number;
    '2': number;
    '1': number;
  };
}

/**
 * Create a new review
 */
export async function createReview(
  reviewerId: string,
  reviewerName: string,
  reviewedUserId: string,
  eventId: string,
  eventTitle: string,
  rating: number,
  comment?: string
): Promise<string> {
  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  if (comment && comment.length > 280) {
    throw new Error('Comment must be 280 characters or less');
  }

  try {
    // Check if review already exists for this event and user pair
    const existingQuery = query(
      collection(db, 'reviews'),
      where('reviewerId', '==', reviewerId),
      where('reviewedUserId', '==', reviewedUserId),
      where('eventId', '==', eventId)
    );
    const existingSnapshot = await getDocs(existingQuery);

    if (!existingSnapshot.empty) {
      throw new Error('You have already reviewed this user for this event');
    }

    // Create review
    const reviewData = {
      reviewerId,
      reviewerName,
      reviewedUserId,
      eventId,
      eventTitle,
      rating,
      comment: comment || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = await addDoc(collection(db, 'reviews'), reviewData);

    // Update user's rating summary in users collection
    await updateUserRating(reviewedUserId, rating);

    return docRef.id;
  } catch (error) {
    console.error('Error creating review:', error);
    throw error;
  }
}

/**
 * Update user's rating summary
 */
async function updateUserRating(userId: string, newRating: number): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return;
    }

    const userData = userDoc.data();
    const currentRating = userData.averageRating || 0;
    const currentCount = userData.reviewCount || 0;

    // Calculate new average
    const newCount = currentCount + 1;
    const newAverage = ((currentRating * currentCount) + newRating) / newCount;

    // Update rating breakdown
    const ratingBreakdown = userData.ratingBreakdown || {
      '5': 0,
      '4': 0,
      '3': 0,
      '2': 0,
      '1': 0,
    };
    ratingBreakdown[newRating.toString() as '1' | '2' | '3' | '4' | '5']++;

    await updateDoc(userRef, {
      averageRating: newAverage,
      reviewCount: newCount,
      ratingBreakdown,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating user rating:', error);
    throw error;
  }
}

/**
 * Get reviews for a user
 */
export async function getUserReviews(userId: string): Promise<Review[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('reviewedUserId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      } as Review;
    });
  } catch (error) {
    console.error('Error getting user reviews:', error);
    throw new Error('Failed to load reviews');
  }
}

/**
 * Get user's rating summary
 */
export async function getUserRating(userId: string): Promise<UserRating> {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingBreakdown: {
          '5': 0,
          '4': 0,
          '3': 0,
          '2': 0,
          '1': 0,
        },
      };
    }

    const data = userDoc.data();
    return {
      averageRating: data.averageRating || 0,
      totalReviews: data.reviewCount || 0,
      ratingBreakdown: data.ratingBreakdown || {
        '5': 0,
        '4': 0,
        '3': 0,
        '2': 0,
        '1': 0,
      },
    };
  } catch (error) {
    console.error('Error getting user rating:', error);
    return {
      averageRating: 0,
      totalReviews: 0,
      ratingBreakdown: {
        '5': 0,
        '4': 0,
        '3': 0,
        '2': 0,
        '1': 0,
      },
    };
  }
}

/**
 * Check if user can review another user for a specific event
 */
export async function canReviewUser(
  reviewerId: string,
  reviewedUserId: string,
  eventId: string
): Promise<boolean> {
  try {
    // Can't review yourself
    if (reviewerId === reviewedUserId) {
      return false;
    }

    // Check if already reviewed
    const existingQuery = query(
      collection(db, 'reviews'),
      where('reviewerId', '==', reviewerId),
      where('reviewedUserId', '==', reviewedUserId),
      where('eventId', '==', eventId)
    );
    const existingSnapshot = await getDocs(existingQuery);

    return existingSnapshot.empty;
  } catch (error) {
    console.error('Error checking review eligibility:', error);
    return false;
  }
}

/**
 * Get events where user can leave reviews
 * (Events that ended more than 24 hours ago and user attended)
 */
export async function getReviewableEvents(userId: string): Promise<any[]> {
  try {
    // Get events user attended
    const attendeesQuery = query(
      collection(db, 'event_attendees'),
      where('userId', '==', userId),
      where('status', '==', 'going')
    );
    const attendeesSnapshot = await getDocs(attendeesQuery);

    const eventIds = attendeesSnapshot.docs.map((doc) => doc.data().eventId);

    if (eventIds.length === 0) {
      return [];
    }

    // Calculate cutoff time (24 hours ago)
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - 24);

    // Get ended events
    const reviewableEvents: any[] = [];

    for (const eventId of eventIds) {
      const eventRef = doc(db, 'events', eventId);
      const eventDoc = await getDoc(eventRef);

      if (eventDoc.exists()) {
        const eventData = eventDoc.data();
        const endTime = eventData.endTime?.toDate?.() || new Date();

        // Check if event ended more than 24 hours ago
        if (endTime < cutoffTime) {
          // Get other attendees to review
          const otherAttendeesQuery = query(
            collection(db, 'event_attendees'),
            where('eventId', '==', eventId),
            where('status', '==', 'going')
          );
          const otherAttendeesSnapshot = await getDocs(otherAttendeesQuery);

          const attendeesToReview = otherAttendeesSnapshot.docs
            .map((doc) => doc.data().userId)
            .filter((id) => id !== userId);

          if (attendeesToReview.length > 0) {
            reviewableEvents.push({
              id: eventId,
              ...eventData,
              endTime,
              attendeesToReview,
            });
          }
        }
      }
    }

    return reviewableEvents;
  } catch (error) {
    console.error('Error getting reviewable events:', error);
    return [];
  }
}

/**
 * Format rating for display (e.g., "4.5")
 */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

/**
 * Get star emoji string for rating
 */
export function getStarDisplay(rating: number): string {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return '★'.repeat(fullStars) + (hasHalfStar ? '½' : '') + '☆'.repeat(emptyStars);
}
