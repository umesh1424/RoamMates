/**
 * Reports Service
 *
 * Handles user reports, blocking, and safety features
 */

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';

export type ReportCategory =
  | 'inappropriate_behavior'
  | 'spam_or_scam'
  | 'safety_concern'
  | 'fake_profile'
  | 'harassment'
  | 'other';

export type ReportStatus = 'pending' | 'under_review' | 'resolved' | 'dismissed';

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  reportedId: string;
  reportedName: string;
  category: ReportCategory;
  details: string;
  status: ReportStatus;
  context?: {
    type: 'user' | 'post' | 'message' | 'event';
    id: string;
  };
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  adminNotes?: string;
}

/**
 * Create a new report
 */
export async function createReport(
  reporterId: string,
  reporterName: string,
  reportedId: string,
  reportedName: string,
  category: ReportCategory,
  details: string,
  context?: { type: 'user' | 'post' | 'message' | 'event'; id: string }
): Promise<string> {
  try {
    const reportData = {
      reporterId,
      reporterName,
      reportedId,
      reportedName,
      category,
      details,
      status: 'pending' as ReportStatus,
      context: context || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Clean undefined values
    const cleanData = Object.fromEntries(
      Object.entries(reportData).filter(([_, v]) => v !== undefined)
    );

    const docRef = await addDoc(collection(db, 'moderation_events'), cleanData);

    return docRef.id;
  } catch (error) {
    console.error('Error creating report:', error);
    throw new Error('Failed to submit report');
  }
}

/**
 * Get reports submitted by a user
 */
export async function getUserReports(userId: string): Promise<Report[]> {
  try {
    const q = query(
      collection(db, 'moderation_events'),
      where('reporterId', '==', userId),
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
        resolvedAt: data.resolvedAt?.toDate?.() || undefined,
      } as Report;
    });
  } catch (error) {
    console.error('Error getting user reports:', error);
    throw new Error('Failed to load reports');
  }
}

/**
 * Block a user
 */
export async function blockUser(
  userId: string,
  blockedUserId: string
): Promise<void> {
  try {
    const batch = writeBatch(db);

    // Add to users_private blocked list
    const { blockUser: addToBlockedList } = await import('./preferences');
    await addToBlockedList(userId, blockedUserId);

    // Remove any existing friendship
    const friendshipsQuery = query(
      collection(db, 'friendships'),
      where('userIds', 'array-contains', userId)
    );
    const friendshipsSnapshot = await getDocs(friendshipsQuery);

    friendshipsSnapshot.docs.forEach((doc) => {
      const data = doc.data();
      if (data.userIds.includes(blockedUserId)) {
        batch.delete(doc.ref);
      }
    });

    // Delete pending friend requests (both directions)
    const sentRequestsQuery = query(
      collection(db, 'friend_requests'),
      where('senderId', '==', userId),
      where('receiverId', '==', blockedUserId)
    );
    const sentRequestsSnapshot = await getDocs(sentRequestsQuery);
    sentRequestsSnapshot.docs.forEach((doc) => batch.delete(doc.ref));

    const receivedRequestsQuery = query(
      collection(db, 'friend_requests'),
      where('senderId', '==', blockedUserId),
      where('receiverId', '==', userId)
    );
    const receivedRequestsSnapshot = await getDocs(receivedRequestsQuery);
    receivedRequestsSnapshot.docs.forEach((doc) => batch.delete(doc.ref));

    await batch.commit();
  } catch (error) {
    console.error('Error blocking user:', error);
    throw new Error('Failed to block user');
  }
}

/**
 * Unblock a user
 */
export async function unblockUser(
  userId: string,
  blockedUserId: string
): Promise<void> {
  try {
    const { unblockUser: removeFromBlockedList } = await import('./preferences');
    await removeFromBlockedList(userId, blockedUserId);
  } catch (error) {
    console.error('Error unblocking user:', error);
    throw new Error('Failed to unblock user');
  }
}

/**
 * Check if a user is blocked
 */
export async function isUserBlocked(
  userId: string,
  otherUserId: string
): Promise<boolean> {
  try {
    const { getUserPreferences } = await import('./preferences');
    const prefs = await getUserPreferences(userId);
    return prefs.blockedUsers?.includes(otherUserId) || false;
  } catch (error) {
    console.error('Error checking if user is blocked:', error);
    return false;
  }
}

/**
 * Get category display name
 */
export function getReportCategoryName(category: ReportCategory): string {
  const names: Record<ReportCategory, string> = {
    inappropriate_behavior: 'Inappropriate Behavior',
    spam_or_scam: 'Spam or Scam',
    safety_concern: 'Safety Concern',
    fake_profile: 'Fake Profile',
    harassment: 'Harassment',
    other: 'Other',
  };
  return names[category];
}

/**
 * Get status display info
 */
export function getReportStatusInfo(status: ReportStatus): {
  label: string;
  color: string;
} {
  const info: Record<ReportStatus, { label: string; color: string }> = {
    pending: { label: 'Pending Review', color: '#FFA500' },
    under_review: { label: 'Under Review', color: '#2196F3' },
    resolved: { label: 'Resolved', color: '#4CAF50' },
    dismissed: { label: 'Dismissed', color: '#9E9E9E' },
  };
  return info[status];
}
