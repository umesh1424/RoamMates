/**
 * useRealtimeFeed Hook
 *
 * Subscribe to new posts and plans in the feed
 * - Real-time updates as content is posted
 * - "New posts available" indicator
 * - Prepend new content with animation
 */

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../lib/firebase/config';

export interface FeedItem {
  id: string;
  type: 'post' | 'plan' | 'user';
  authorId: string;
  authorName: string;
  authorProfileImage?: string;
  content: string;
  title?: string; // For plans
  imageUrl?: string;
  createdAt: Date;
  likes: number;
  comments: number;
  metadata?: any;
}

interface UseRealtimeFeedResult {
  items: FeedItem[];
  hasNewItems: boolean;
  newItemsCount: number;
  loading: boolean;
  error: Error | null;
  loadNewItems: () => void;
  markAllAsSeen: () => void;
}

export function useRealtimeFeed(
  userId: string | null,
  hotelId: string | null,
  initialLimit: number = 20
): UseRealtimeFeedResult {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [newItems, setNewItems] = useState<FeedItem[]>([]);
  const [hasNewItems, setHasNewItems] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastSeenTimestamp, setLastSeenTimestamp] = useState<Date>(new Date());

  useEffect(() => {
    if (!userId || !hotelId) {
      setItems([]);
      setNewItems([]);
      setHasNewItems(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setLastSeenTimestamp(new Date());

    // Query for posts in the user's hotel
    const postsQuery = query(
      collection(db, 'posts'),
      where('hotelId', '==', hotelId),
      orderBy('createdAt', 'desc'),
      limit(initialLimit)
    );

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      postsQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const feedItems: FeedItem[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            type: data.type || 'post',
            authorId: data.authorId,
            authorName: data.authorName,
            authorProfileImage: data.authorProfileImage,
            content: data.content || data.description || '',
            title: data.title,
            imageUrl: data.imageUrl,
            createdAt: data.createdAt?.toDate() || new Date(),
            likes: data.likes || 0,
            comments: data.comments || 0,
            metadata: data.metadata,
          };
        });

        // Separate new items from existing
        if (!loading) {
          const newItemsList = feedItems.filter(
            (item) => item.createdAt > lastSeenTimestamp
          );

          if (newItemsList.length > 0) {
            setNewItems(newItemsList);
            setHasNewItems(true);
          }
        }

        setItems(feedItems);
        setLoading(false);
      },
      (err) => {
        console.error('Error listening to feed:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [userId, hotelId, initialLimit]);

  // Load new items into main feed
  const loadNewItems = useCallback(() => {
    if (newItems.length > 0) {
      // Prepend new items to existing items
      setItems((prev) => [...newItems, ...prev]);
      setNewItems([]);
      setHasNewItems(false);
      setLastSeenTimestamp(new Date());
    }
  }, [newItems]);

  // Mark all as seen without loading
  const markAllAsSeen = useCallback(() => {
    setNewItems([]);
    setHasNewItems(false);
    setLastSeenTimestamp(new Date());
  }, []);

  return {
    items,
    hasNewItems,
    newItemsCount: newItems.length,
    loading,
    error,
    loadNewItems,
    markAllAsSeen,
  };
}
