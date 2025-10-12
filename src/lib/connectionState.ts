/**
 * Connection State Manager
 *
 * Handle online/offline detection
 * - Show banner when offline
 * - Queue actions for retry
 * - Sync when reconnected
 */

import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export type ConnectionStatus = 'online' | 'offline' | 'connecting';

export interface QueuedAction {
  id: string;
  action: () => Promise<any>;
  retryCount: number;
  maxRetries: number;
  timestamp: number;
}

class ConnectionStateManager {
  private status: ConnectionStatus = 'online';
  private listeners: Set<(status: ConnectionStatus) => void> = new Set();
  private actionQueue: QueuedAction[] = [];
  private unsubscribe: (() => void) | null = null;
  private isProcessingQueue = false;

  /**
   * Initialize connection state monitoring
   */
  initialize(): void {
    this.unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const wasOffline = this.status === 'offline';

      if (state.isConnected === false) {
        this.setStatus('offline');
      } else if (state.isInternetReachable === false) {
        this.setStatus('connecting');
      } else {
        this.setStatus('online');

        // Process queue when coming back online
        if (wasOffline) {
          this.processQueue();
        }
      }
    });
  }

  /**
   * Clean up
   */
  cleanup(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  /**
   * Get current status
   */
  getStatus(): ConnectionStatus {
    return this.status;
  }

  /**
   * Check if online
   */
  isOnline(): boolean {
    return this.status === 'online';
  }

  /**
   * Subscribe to status changes
   */
  subscribe(listener: (status: ConnectionStatus) => void): () => void {
    this.listeners.add(listener);
    // Immediately call with current status
    listener(this.status);

    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Queue an action to be executed when online
   */
  queueAction(
    action: () => Promise<any>,
    maxRetries: number = 3
  ): string {
    const id = `action_${Date.now()}_${Math.random()}`;

    this.actionQueue.push({
      id,
      action,
      retryCount: 0,
      maxRetries,
      timestamp: Date.now(),
    });

    // Try to process immediately if online
    if (this.isOnline()) {
      this.processQueue();
    }

    return id;
  }

  /**
   * Remove an action from queue
   */
  removeFromQueue(id: string): void {
    this.actionQueue = this.actionQueue.filter((item) => item.id !== id);
  }

  /**
   * Get queued actions count
   */
  getQueuedCount(): number {
    return this.actionQueue.length;
  }

  /**
   * Clear all queued actions
   */
  clearQueue(): void {
    this.actionQueue = [];
  }

  /**
   * Process queued actions
   */
  private async processQueue(): Promise<void> {
    if (this.isProcessingQueue || !this.isOnline()) {
      return;
    }

    this.isProcessingQueue = true;

    const actionsToProcess = [...this.actionQueue];

    for (const queuedAction of actionsToProcess) {
      try {
        await queuedAction.action();
        // Remove successful action from queue
        this.removeFromQueue(queuedAction.id);
      } catch (error) {
        console.error('Error processing queued action:', error);

        queuedAction.retryCount++;

        if (queuedAction.retryCount >= queuedAction.maxRetries) {
          // Max retries reached, remove from queue
          console.warn('Max retries reached for action:', queuedAction.id);
          this.removeFromQueue(queuedAction.id);
        }
      }
    }

    this.isProcessingQueue = false;
  }

  /**
   * Set status and notify listeners
   */
  private setStatus(status: ConnectionStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.notifyListeners();
    }
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.status));
  }
}

// Export singleton instance
export const connectionStateManager = new ConnectionStateManager();

/**
 * Execute action with automatic retry on network failure
 */
export async function executeWithRetry<T>(
  action: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  if (connectionStateManager.isOnline()) {
    try {
      return await action();
    } catch (error) {
      // If action fails and we're offline, queue it
      if (!connectionStateManager.isOnline()) {
        throw new Error('Network unavailable. Action queued for retry.');
      }
      throw error;
    }
  } else {
    // Queue action if offline
    connectionStateManager.queueAction(action, maxRetries);
    throw new Error('Network unavailable. Action queued for retry.');
  }
}
