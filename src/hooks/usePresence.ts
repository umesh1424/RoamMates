/**
 * usePresence Hook
 *
 * Hook for subscribing to user presence
 * - Returns online/offline/away status
 * - Provides formatted "last seen" text
 * - Auto-subscribes and unsubscribes
 */

import { useState, useEffect } from 'react';
import {
  subscribeToUserPresence,
  PresenceData,
  formatLastSeen,
  getPresenceColor,
} from '../lib/firebase/presence';

interface UsePresenceResult {
  status: 'online' | 'offline' | 'away' | null;
  lastSeen: string | null;
  statusColor: string;
  isOnline: boolean;
}

export function usePresence(userId: string | null): UsePresenceResult {
  const [presence, setPresence] = useState<PresenceData | null>(null);

  useEffect(() => {
    if (!userId) {
      setPresence(null);
      return;
    }

    const unsubscribe = subscribeToUserPresence(userId, (data) => {
      setPresence(data);
    });

    return () => {
      unsubscribe();
    };
  }, [userId]);

  if (!presence) {
    return {
      status: null,
      lastSeen: null,
      statusColor: '#9E9E9E',
      isOnline: false,
    };
  }

  return {
    status: presence.status,
    lastSeen: presence.lastSeen ? formatLastSeen(presence.lastSeen) : null,
    statusColor: getPresenceColor(presence.status),
    isOnline: presence.status === 'online',
  };
}
