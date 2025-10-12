/**
 * useRealtimeMessages Hook
 *
 * Subscribe to real-time messages in a chat
 * - Real-time updates as messages are sent
 * - Automatic unsubscribe on unmount
 * - Loading and error states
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

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
  readBy: string[];
  type: 'text' | 'image' | 'system';
  metadata?: any;
}

interface UseRealtimeMessagesResult {
  messages: Message[];
  loading: boolean;
  error: Error | null;
}

export function useRealtimeMessages(chatId: string | null): UseRealtimeMessagesResult {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Create query for messages in this chat
    const messagesQuery = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId),
      orderBy('createdAt', 'asc')
    );

    // Subscribe to real-time updates
    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const messageList: Message[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            chatId: data.chatId,
            senderId: data.senderId,
            senderName: data.senderName,
            text: data.text,
            createdAt: data.createdAt?.toDate() || new Date(),
            readBy: data.readBy || [],
            type: data.type || 'text',
            metadata: data.metadata,
          };
        });

        setMessages(messageList);
        setLoading(false);
      },
      (err) => {
        console.error('Error listening to messages:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [chatId]);

  return { messages, loading, error };
}
