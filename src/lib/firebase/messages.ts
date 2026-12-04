/**
 * Messages Service
 *
 * Handles direct messaging functionality including:
 * - Creating and retrieving DM chats
 * - Sending and receiving messages
 * - Real-time message subscriptions
 * - Chat expiration (48 hours)
 * - Unread message tracking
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
  orderBy,
  limit as firestoreLimit,
  Timestamp,
  onSnapshot,
  Unsubscribe,
  runTransaction,
} from 'firebase/firestore';
import { firestore } from './config';
import { PublicUserProfile } from './friends';

// =============================================================================
// TYPES
// =============================================================================

export type ChatType = 'dm' | 'group' | 'plan';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  moderationStatus: ModerationStatus;
  createdAt: Timestamp;
  sender?: PublicUserProfile;
  isSystemMessage?: boolean;
}

export interface Chat {
  id: string;
  type: ChatType;
  participantIds: string[];
  lastMessage?: string;
  lastMessageAt?: Timestamp;
  expiresAt: Timestamp;
  isExpired: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  participants?: PublicUserProfile[];
  unreadCount?: number;
  // Group/Plan specific
  planId?: string;
  groupName?: string;
  groupDescription?: string;
  creatorId?: string;
}

// =============================================================================
// CREATE OR GET DM CHAT
// =============================================================================

/**
 * Create a new DM chat or return existing one
 * Chats expire after 48 hours
 */
export async function createOrGetDMChat(
  userId1: string,
  userId2: string
): Promise<string> {
  try {
    // Check if chat already exists between these users
    const chatsRef = collection(firestore, 'chats');

    // Query for existing DM chat with both users
    const q = query(
      chatsRef,
      where('type', '==', 'dm'),
      where('participantIds', 'array-contains', userId1)
    );

    const snapshot = await getDocs(q);

    // Check if any chat contains both users and is not expired
    for (const docSnap of snapshot.docs) {
      const chatData = docSnap.data();
      const participants = chatData.participantIds || [];

      if (participants.includes(userId2)) {
        // Check if expired
        const expiresAt = chatData.expiresAt;
        const now = Timestamp.now();

        if (expiresAt && expiresAt.toMillis() > now.toMillis()) {
          // Chat exists and is not expired
          return docSnap.id;
        }
      }
    }

    // No existing non-expired chat found, create new one
    const now = Timestamp.now();
    const expiresAt = Timestamp.fromMillis(now.toMillis() + 48 * 60 * 60 * 1000); // 48 hours

    const newChatRef = await addDoc(chatsRef, {
      type: 'dm',
      participantIds: [userId1, userId2],
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
      expiresAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return newChatRef.id;
  } catch (error) {
    console.error('Error creating/getting DM chat:', error);
    throw new Error('Failed to create or retrieve chat');
  }
}

// =============================================================================
// SEND MESSAGE
// =============================================================================

/**
 * Send a message in a chat
 */
export async function sendMessage(
  chatId: string,
  userId: string,
  content: string
): Promise<string> {
  try {
    // Validate content
    if (!content || !content.trim()) {
      throw new Error('Message content cannot be empty');
    }

    // Check if chat exists and is not expired
    const chatRef = doc(firestore, 'chats', chatId);
    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
      throw new Error('Chat not found');
    }

    const chatData = chatSnap.data();
    const now = Timestamp.now();

    // Check expiration
    if (chatData.expiresAt && chatData.expiresAt.toMillis() <= now.toMillis()) {
      throw new Error('This chat has expired');
    }

    // Check if user is participant
    if (!chatData.participantIds.includes(userId)) {
      throw new Error('You are not a participant in this chat');
    }

    // Create message in subcollection
    const messagesRef = collection(firestore, 'chats', chatId, 'messages');
    const newMessageRef = await addDoc(messagesRef, {
      senderId: userId,
      content: content.trim(),
      moderationStatus: 'approved', // Auto-approve for MVP
      createdAt: serverTimestamp(),
    });

    // Update chat's last message
    await updateDoc(chatRef, {
      lastMessage: content.trim(),
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return newMessageRef.id;
  } catch (error: any) {
    console.error('Error sending message:', error);
    throw error;
  }
}

// =============================================================================
// GET MESSAGES
// =============================================================================

/**
 * Get messages for a chat
 */
export async function getMessages(
  chatId: string,
  limitCount: number = 50
): Promise<Message[]> {
  try {
    const messagesRef = collection(firestore, 'chats', chatId, 'messages');
    const q = query(
      messagesRef,
      orderBy('createdAt', 'desc'),
      firestoreLimit(limitCount)
    );

    const snapshot = await getDocs(q);
    const messages: Message[] = [];

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();

      // Get sender profile
      let sender: PublicUserProfile | undefined;
      try {
        const senderRef = doc(firestore, 'users_public', data.senderId);
        const senderSnap = await getDoc(senderRef);

        if (senderSnap.exists()) {
          const senderData = senderSnap.data();
          sender = {
            id: senderSnap.id,
            name: senderData.displayName || senderData.name || 'Traveler',
            bio: senderData.bio,
            vibes: senderData.vibes || [],
            profileImageUrl: senderData.profileImageUrl,
            isVerified: senderData.verified ?? senderData.isVerified,
            statusMessage: senderData.statusMessage,
            createdAt: senderData.createdAt,
          };
        }
      } catch (err) {
        console.error('Error getting sender profile:', err);
      }

      messages.push({
        id: docSnap.id,
        chatId,
        senderId: data.senderId,
        content: data.content,
        moderationStatus: data.moderationStatus || 'approved',
        createdAt: data.createdAt,
        sender,
      });
    }

    // Messages are in descending order (newest first)
    // Reverse for chat display (oldest first)
    return messages.reverse();
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
}

// =============================================================================
// SUBSCRIBE TO MESSAGES
// =============================================================================

/**
 * Subscribe to real-time message updates
 */
export function subscribeToMessages(
  chatId: string,
  onUpdate: (messages: Message[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const messagesRef = collection(firestore, 'chats', chatId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const messages: Message[] = [];

        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();

          // Get sender profile
          let sender: PublicUserProfile | undefined;
          try {
            const senderRef = doc(firestore, 'users_public', data.senderId);
            const senderSnap = await getDoc(senderRef);

            if (senderSnap.exists()) {
              const senderData = senderSnap.data();
              sender = {
                id: senderSnap.id,
                name: senderData.displayName || senderData.name || 'Traveler',
                bio: senderData.bio,
                vibes: senderData.vibes || [],
                profileImageUrl: senderData.profileImageUrl,
                isVerified: senderData.verified ?? senderData.isVerified,
                statusMessage: senderData.statusMessage,
                createdAt: senderData.createdAt,
              };
            }
          } catch (err) {
            console.error('Error getting sender profile:', err);
          }

          messages.push({
            id: docSnap.id,
            chatId,
            senderId: data.senderId,
            content: data.content,
            moderationStatus: data.moderationStatus || 'approved',
            createdAt: data.createdAt,
            sender,
          });
        }

        onUpdate(messages);
      } catch (error: any) {
        if (onError) {
          onError(error);
        } else {
          console.error('Error in messages listener:', error);
        }
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error in messages listener:', error);
      }
    }
  );
}

// =============================================================================
// GET USER CHATS
// =============================================================================

/**
 * Get all chats for a user
 */
export async function getUserChats(userId: string): Promise<Chat[]> {
  try {
    const chatsRef = collection(firestore, 'chats');
    const q = query(
      chatsRef,
      where('participantIds', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const chats: Chat[] = [];
    const now = Timestamp.now();

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();

      // Check if expired
      const expiresAt = data.expiresAt;
      const isExpired = expiresAt && expiresAt.toMillis() <= now.toMillis();

      // Skip expired chats (or include them based on requirements)
      if (isExpired) {
        continue;
      }

      // Get other participants' profiles
      const participants: PublicUserProfile[] = [];
      for (const participantId of data.participantIds) {
        if (participantId === userId) continue; // Skip self

        try {
          const userRef = doc(firestore, 'users_public', participantId);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            const userData = userSnap.data();
            participants.push({
              id: userSnap.id,
              name: userData.name,
              bio: userData.bio,
              vibes: userData.vibes || [],
              profileImageUrl: userData.profileImageUrl,
              isVerified: userData.isVerified,
              statusMessage: userData.statusMessage,
              createdAt: userData.createdAt,
            });
          }
        } catch (err) {
          console.error('Error getting participant profile:', err);
        }
      }

      chats.push({
        id: docSnap.id,
        type: data.type,
        participantIds: data.participantIds,
        lastMessage: data.lastMessage,
        lastMessageAt: data.lastMessageAt,
        expiresAt: data.expiresAt,
        isExpired,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        participants,
        unreadCount: 0, // TODO: Implement unread tracking
        // Group chat fields
        planId: data.planId,
        groupName: data.groupName,
        groupDescription: data.groupDescription,
        creatorId: data.creatorId,
      });
    }

    return chats;
  } catch (error) {
    console.error('Error getting user chats:', error);
    return [];
  }
}

// =============================================================================
// SUBSCRIBE TO USER CHATS
// =============================================================================

/**
 * Subscribe to real-time chat list updates
 */
export function subscribeToUserChats(
  userId: string,
  onUpdate: (chats: Chat[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const chatsRef = collection(firestore, 'chats');
  const q = query(
    chatsRef,
    where('participantIds', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc')
  );

  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const chats: Chat[] = [];
        const now = Timestamp.now();

        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();

          // Check if expired
          const expiresAt = data.expiresAt;
          const isExpired = expiresAt && expiresAt.toMillis() <= now.toMillis();

          // Skip expired chats
          if (isExpired) {
            continue;
          }

          // Get other participants' profiles
          const participants: PublicUserProfile[] = [];
          for (const participantId of data.participantIds) {
            if (participantId === userId) continue;

            try {
              const userRef = doc(firestore, 'users_public', participantId);
              const userSnap = await getDoc(userRef);

              if (userSnap.exists()) {
                const userData = userSnap.data();
                participants.push({
                  id: userSnap.id,
                  name: userData.name,
                  bio: userData.bio,
                  vibes: userData.vibes || [],
                  profileImageUrl: userData.profileImageUrl,
                  isVerified: userData.isVerified,
                  statusMessage: userData.statusMessage,
                  createdAt: userData.createdAt,
                });
              }
            } catch (err) {
              console.error('Error getting participant profile:', err);
            }
          }

          chats.push({
            id: docSnap.id,
            type: data.type,
            participantIds: data.participantIds,
            lastMessage: data.lastMessage,
            lastMessageAt: data.lastMessageAt,
            expiresAt: data.expiresAt,
            isExpired,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            participants,
            unreadCount: 0,
            // Group chat fields
            planId: data.planId,
            groupName: data.groupName,
            groupDescription: data.groupDescription,
            creatorId: data.creatorId,
          });
        }

        onUpdate(chats);
      } catch (error: any) {
        if (onError) {
          onError(error);
        } else {
          console.error('Error in chats listener:', error);
        }
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error in chats listener:', error);
      }
    }
  );
}

// =============================================================================
// GET CHAT BY ID
// =============================================================================

/**
 * Get a specific chat by ID
 */
export async function getChatById(chatId: string, userId: string): Promise<Chat | null> {
  try {
    const chatRef = doc(firestore, 'chats', chatId);
    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
      return null;
    }

    const data = chatSnap.data();

    // Check if user is participant
    if (!data.participantIds.includes(userId)) {
      throw new Error('You are not a participant in this chat');
    }

    const now = Timestamp.now();
    const expiresAt = data.expiresAt;
    const isExpired = expiresAt && expiresAt.toMillis() <= now.toMillis();

    // Get other participants
    const participants: PublicUserProfile[] = [];
    for (const participantId of data.participantIds) {
      if (participantId === userId) continue;

      try {
        const userRef = doc(firestore, 'users_public', participantId);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          participants.push({
            id: userSnap.id,
            name: userData.name,
            bio: userData.bio,
            vibes: userData.vibes || [],
            profileImageUrl: userData.profileImageUrl,
            isVerified: userData.isVerified,
            statusMessage: userData.statusMessage,
            createdAt: userData.createdAt,
          });
        }
      } catch (err) {
        console.error('Error getting participant profile:', err);
      }
    }

    return {
      id: chatSnap.id,
      type: data.type,
      participantIds: data.participantIds,
      lastMessage: data.lastMessage,
      lastMessageAt: data.lastMessageAt,
      expiresAt: data.expiresAt,
      isExpired,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      participants,
      unreadCount: 0,
      // Group chat fields
      planId: data.planId,
      groupName: data.groupName,
      groupDescription: data.groupDescription,
      creatorId: data.creatorId,
    };
  } catch (error: any) {
    console.error('Error getting chat by ID:', error);
    throw error;
  }
}

// =============================================================================
// DELETE CHAT
// =============================================================================

/**
 * Delete a chat
 * Note: In production, you might want soft delete or just remove user from participants
 */
export async function deleteChat(chatId: string, userId: string): Promise<void> {
  try {
    const chatRef = doc(firestore, 'chats', chatId);
    const chatSnap = await getDoc(chatRef);

    if (!chatSnap.exists()) {
      throw new Error('Chat not found');
    }

    const chatData = chatSnap.data();

    // Verify user is participant
    if (!chatData.participantIds.includes(userId)) {
      throw new Error('You are not a participant in this chat');
    }

    // For now, delete the entire chat
    // In production, you might want to implement soft delete or per-user deletion
    await deleteDoc(chatRef);
  } catch (error: any) {
    console.error('Error deleting chat:', error);
    throw error;
  }
}

// =============================================================================
// MARK CHAT AS READ
// =============================================================================

/**
 * Mark chat as read for user
 * TODO: Implement proper unread tracking
 */
export async function markChatAsRead(chatId: string, userId: string): Promise<void> {
  try {
    // This is a placeholder for future implementation
    // You would typically track last read message timestamp per user
    console.log(`Marking chat ${chatId} as read for user ${userId}`);
  } catch (error) {
    console.error('Error marking chat as read:', error);
  }
}

// =============================================================================
// GROUP CHAT FUNCTIONS
// =============================================================================

/**
 * Create a group chat for a plan/event
 * Auto-created when first user RSVPs to the event
 */
export async function createPlanGroupChat(
  planId: string,
  userId: string,
  planTitle: string
): Promise<string> {
  try {
    // Check if group chat already exists for this plan
    const chatsRef = collection(firestore, 'chats');
    const q = query(
      chatsRef,
      where('type', '==', 'group'),
      where('planId', '==', planId)
    );

    const snapshot = await getDocs(q);

    // If chat already exists, return its ID
    if (!snapshot.empty) {
      return snapshot.docs[0].id;
    }

    // Create new group chat
    const now = Timestamp.now();
    const expiresAt = Timestamp.fromMillis(now.toMillis() + 48 * 60 * 60 * 1000); // 48 hours

    const newChatRef = await addDoc(chatsRef, {
      type: 'group',
      planId,
      groupName: planTitle,
      groupDescription: `Group chat for ${planTitle}`,
      creatorId: userId,
      participantIds: [userId],
      lastMessage: 'Group chat created',
      lastMessageAt: serverTimestamp(),
      expiresAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Create system message for chat creation
    const messagesRef = collection(firestore, 'chats', newChatRef.id, 'messages');
    await addDoc(messagesRef, {
      senderId: 'system',
      content: 'Group chat created',
      moderationStatus: 'approved',
      isSystemMessage: true,
      createdAt: serverTimestamp(),
    });

    return newChatRef.id;
  } catch (error) {
    console.error('Error creating plan group chat:', error);
    throw new Error('Failed to create group chat');
  }
}

/**
 * Add a user to a group chat
 * Called when a user RSVPs to an event
 */
export async function addUserToGroupChat(
  chatId: string,
  userId: string,
  userName: string
): Promise<void> {
  try {
    return await runTransaction(firestore, async (transaction) => {
      const chatRef = doc(firestore, 'chats', chatId);
      const chatSnap = await transaction.get(chatRef);

      if (!chatSnap.exists()) {
        throw new Error('Chat not found');
      }

      const chatData = chatSnap.data();

      // Check if user is already in the chat
      if (chatData.participantIds.includes(userId)) {
        return; // Already in the chat
      }

      // Add user to participantIds
      const updatedParticipantIds = [...chatData.participantIds, userId];

      transaction.update(chatRef, {
        participantIds: updatedParticipantIds,
        lastMessage: `${userName} joined`,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create system message for join
      const messagesRef = collection(firestore, 'chats', chatId, 'messages');
      const newMessageRef = doc(messagesRef);
      transaction.set(newMessageRef, {
        senderId: 'system',
        content: `${userName} joined`,
        moderationStatus: 'approved',
        isSystemMessage: true,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error: any) {
    console.error('Error adding user to group chat:', error);
    throw error;
  }
}

/**
 * Remove a user from a group chat
 * Called when a user cancels their booking/RSVP
 */
export async function removeUserFromGroupChat(
  chatId: string,
  userId: string,
  userName: string
): Promise<void> {
  try {
    return await runTransaction(firestore, async (transaction) => {
      const chatRef = doc(firestore, 'chats', chatId);
      const chatSnap = await transaction.get(chatRef);

      if (!chatSnap.exists()) {
        throw new Error('Chat not found');
      }

      const chatData = chatSnap.data();

      // Check if user is in the chat
      if (!chatData.participantIds.includes(userId)) {
        return; // Not in the chat
      }

      // Remove user from participantIds
      const updatedParticipantIds = chatData.participantIds.filter(
        (id: string) => id !== userId
      );

      transaction.update(chatRef, {
        participantIds: updatedParticipantIds,
        lastMessage: `${userName} left`,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Create system message for leave
      const messagesRef = collection(firestore, 'chats', chatId, 'messages');
      const newMessageRef = doc(messagesRef);
      transaction.set(newMessageRef, {
        senderId: 'system',
        content: `${userName} left`,
        moderationStatus: 'approved',
        isSystemMessage: true,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error: any) {
    console.error('Error removing user from group chat:', error);
    throw error;
  }
}

// =============================================================================
// CHECK IF CHAT IS EXPIRED
// =============================================================================

/**
 * Check if a chat has expired
 */
export function isChatExpired(chat: Chat): boolean {
  const now = Timestamp.now();
  return chat.expiresAt && chat.expiresAt.toMillis() <= now.toMillis();
}

/**
 * Get time remaining until chat expires
 * Returns time in milliseconds
 */
export function getTimeUntilExpiration(chat: Chat): number {
  const now = Timestamp.now();
  const expiresAt = chat.expiresAt.toMillis();
  const remaining = expiresAt - now.toMillis();
  return Math.max(0, remaining);
}

/**
 * Format time remaining as string
 */
export function formatTimeRemaining(milliseconds: number): string {
  const hours = Math.floor(milliseconds / (1000 * 60 * 60));
  const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m`;
  }

  return 'Less than 1m';
}
