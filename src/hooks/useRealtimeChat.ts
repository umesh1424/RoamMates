/**
 * useRealtimeChat Hook
 *
 * Subscribe to a specific chat and its metadata
 * - Real-time updates to chat participants
 * - Track typing indicators (future)
 * - Update last message and unread counts
 */

import { useState, useEffect } from 'react';
import {
  doc,
  onSnapshot,
  DocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../lib/firebase/config';

export interface ChatParticipant {
  id: string;
  name: string;
  profileImage?: string;
}

export interface Chat {
  id: string;
  type: 'dm' | 'group';
  name?: string;
  participants: ChatParticipant[];
  participantIds: string[];
  lastMessage?: string;
  lastMessageAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  metadata?: {
    groupImage?: string;
    groupDescription?: string;
  };
}

interface UseRealtimeChatResult {
  chat: Chat | null;
  loading: boolean;
  error: Error | null;
}

export function useRealtimeChat(chatId: string | null): UseRealtimeChatResult {
  const [chat, setChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!chatId) {
      setChat(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Subscribe to chat document
    const chatRef = doc(db, 'chats', chatId);
    const unsubscribe = onSnapshot(
      chatRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (!snapshot.exists()) {
          setChat(null);
          setLoading(false);
          return;
        }

        const data = snapshot.data();
        const chatData: Chat = {
          id: snapshot.id,
          type: data.type || 'dm',
          name: data.name,
          participants: data.participants || [],
          participantIds: data.participantIds || [],
          lastMessage: data.lastMessage,
          lastMessageAt: data.lastMessageAt?.toDate(),
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          metadata: data.metadata,
        };

        setChat(chatData);
        setLoading(false);
      },
      (err) => {
        console.error('Error listening to chat:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [chatId]);

  return { chat, loading, error };
}
