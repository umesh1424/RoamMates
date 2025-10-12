/**
 * useRealtimeFriendRequests Hook
 *
 * Subscribe to real-time friend requests
 * - Real-time updates when requests are sent/accepted/rejected
 * - Badge count for pending requests
 * - Toast notifications for new requests
 */

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../lib/firebase/config';
import { useToast } from '../contexts/ToastContext';

export interface FriendRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderProfileImage?: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

interface UseRealtimeFriendRequestsResult {
  requests: FriendRequest[];
  pendingCount: number;
  loading: boolean;
  error: Error | null;
}

export function useRealtimeFriendRequests(
  userId: string | null,
  showNotifications: boolean = true
): UseRealtimeFriendRequestsResult {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [previousRequestIds, setPreviousRequestIds] = useState<Set<string>>(new Set());
  const { showInfo } = useToast();

  useEffect(() => {
    if (!userId) {
      setRequests([]);
      setPendingCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Query for received friend requests
    const requestsQuery = query(
      collection(db, 'friend_requests'),
      where('receiverId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const requestList: FriendRequest[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            senderId: data.senderId,
            senderName: data.senderName,
            senderProfileImage: data.senderProfileImage,
            receiverId: data.receiverId,
            status: data.status || 'pending',
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          };
        });

        // Filter pending requests
        const pending = requestList.filter((req) => req.status === 'pending');

        // Check for new requests
        if (showNotifications && !loading) {
          const currentRequestIds = new Set(requestList.map((req) => req.id));
          const newRequests = requestList.filter(
            (req) =>
              req.status === 'pending' &&
              !previousRequestIds.has(req.id)
          );

          // Show notification for new requests
          if (newRequests.length > 0) {
            const names = newRequests.map((req) => req.senderName).join(', ');
            showInfo(
              newRequests.length === 1
                ? `${names} sent you a friend request`
                : `${newRequests.length} new friend requests`
            );
          }

          setPreviousRequestIds(currentRequestIds);
        }

        setRequests(requestList);
        setPendingCount(pending.length);
        setLoading(false);

        // Initialize previousRequestIds on first load
        if (loading) {
          setPreviousRequestIds(new Set(requestList.map((req) => req.id)));
        }
      },
      (err) => {
        console.error('Error listening to friend requests:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [userId, showNotifications]);

  return { requests, pendingCount, loading, error };
}
