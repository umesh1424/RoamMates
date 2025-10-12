/**
 * useConnectionState Hook
 *
 * Hook for monitoring network connection state
 * - Returns current connection status
 * - Updates on connection changes
 * - Provides queue count
 */

import { useState, useEffect } from 'react';
import {
  connectionStateManager,
  ConnectionStatus,
} from '../lib/connectionState';

interface UseConnectionStateResult {
  status: ConnectionStatus;
  isOnline: boolean;
  isOffline: boolean;
  queuedCount: number;
}

export function useConnectionState(): UseConnectionStateResult {
  const [status, setStatus] = useState<ConnectionStatus>(
    connectionStateManager.getStatus()
  );
  const [queuedCount, setQueuedCount] = useState(
    connectionStateManager.getQueuedCount()
  );

  useEffect(() => {
    // Subscribe to connection status changes
    const unsubscribe = connectionStateManager.subscribe((newStatus) => {
      setStatus(newStatus);
      setQueuedCount(connectionStateManager.getQueuedCount());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return {
    status,
    isOnline: status === 'online',
    isOffline: status === 'offline',
    queuedCount,
  };
}
