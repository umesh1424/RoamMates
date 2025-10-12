/**
 * Presence System
 *
 * Track online/offline status using Firebase Realtime Database
 * - Update on app state change
 * - Show "active now" indicator
 * - Display "last seen" timestamp
 */

import {
  getDatabase,
  ref,
  set,
  onValue,
  onDisconnect,
  serverTimestamp,
  DatabaseReference,
} from 'firebase/database';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './config';
import { app } from './config';

// Initialize Realtime Database
const rtdb = getDatabase(app);

export interface PresenceData {
  status: 'online' | 'offline' | 'away';
  lastSeen: number;
  lastActive: number;
}

/**
 * Set user presence to online
 */
export async function setUserOnline(userId: string): Promise<void> {
  try {
    const userStatusRef = ref(rtdb, `presence/${userId}`);

    // Set online status
    const presenceData = {
      status: 'online',
      lastSeen: serverTimestamp(),
      lastActive: serverTimestamp(),
    };

    await set(userStatusRef, presenceData);

    // Set offline on disconnect
    onDisconnect(userStatusRef).set({
      status: 'offline',
      lastSeen: serverTimestamp(),
      lastActive: serverTimestamp(),
    });

    // Also update Firestore for persistent storage
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      lastActive: new Date(),
      isOnline: true,
    });
  } catch (error) {
    console.error('Error setting user online:', error);
  }
}

/**
 * Set user presence to offline
 */
export async function setUserOffline(userId: string): Promise<void> {
  try {
    const userStatusRef = ref(rtdb, `presence/${userId}`);

    await set(userStatusRef, {
      status: 'offline',
      lastSeen: serverTimestamp(),
      lastActive: serverTimestamp(),
    });

    // Update Firestore
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      lastActive: new Date(),
      isOnline: false,
    });
  } catch (error) {
    console.error('Error setting user offline:', error);
  }
}

/**
 * Set user presence to away
 */
export async function setUserAway(userId: string): Promise<void> {
  try {
    const userStatusRef = ref(rtdb, `presence/${userId}`);

    await set(userStatusRef, {
      status: 'away',
      lastSeen: serverTimestamp(),
      lastActive: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error setting user away:', error);
  }
}

/**
 * Subscribe to user presence
 */
export function subscribeToUserPresence(
  userId: string,
  callback: (presence: PresenceData | null) => void
): () => void {
  const userStatusRef = ref(rtdb, `presence/${userId}`);

  const unsubscribe = onValue(
    userStatusRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val() as PresenceData;
        callback(data);
      } else {
        callback(null);
      }
    },
    (error) => {
      console.error('Error subscribing to presence:', error);
      callback(null);
    }
  );

  return unsubscribe;
}

/**
 * Subscribe to multiple users' presence
 */
export function subscribeToMultiplePresences(
  userIds: string[],
  callback: (presences: Record<string, PresenceData>) => void
): () => void {
  const unsubscribers: (() => void)[] = [];
  const presences: Record<string, PresenceData> = {};

  userIds.forEach((userId) => {
    const unsubscribe = subscribeToUserPresence(userId, (presence) => {
      if (presence) {
        presences[userId] = presence;
      } else {
        delete presences[userId];
      }
      callback({ ...presences });
    });

    unsubscribers.push(unsubscribe);
  });

  // Return function to unsubscribe from all
  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}

/**
 * Format last seen time
 */
export function formatLastSeen(lastSeen: number): string {
  const now = Date.now();
  const diff = now - lastSeen;

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return 'Just now';
  } else if (minutes < 60) {
    return `${minutes}m ago`;
  } else if (hours < 24) {
    return `${hours}h ago`;
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days}d ago`;
  } else {
    return new Date(lastSeen).toLocaleDateString();
  }
}

/**
 * Get presence status color
 */
export function getPresenceColor(status: 'online' | 'offline' | 'away'): string {
  switch (status) {
    case 'online':
      return '#4CAF50'; // Green
    case 'away':
      return '#FFA500'; // Orange
    case 'offline':
    default:
      return '#9E9E9E'; // Gray
  }
}
