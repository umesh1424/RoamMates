/**
 * Optimistic Updates Utilities
 *
 * Handle optimistic UI updates for better UX
 * - Show changes immediately
 * - Rollback on error
 * - Show toast on rollback
 */

import { v4 as uuidv4 } from 'uuid';

export interface OptimisticUpdate<T> {
  id: string;
  data: T;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
}

export class OptimisticUpdatesManager<T> {
  private updates: Map<string, OptimisticUpdate<T>> = new Map();
  private listeners: Set<(updates: T[]) => void> = new Set();

  /**
   * Add an optimistic update
   */
  add(data: T): string {
    const id = uuidv4();
    const update: OptimisticUpdate<T> = {
      id,
      data,
      timestamp: Date.now(),
      status: 'pending',
    };

    this.updates.set(id, update);
    this.notifyListeners();

    return id;
  }

  /**
   * Confirm an optimistic update
   */
  confirm(id: string): void {
    const update = this.updates.get(id);
    if (update) {
      update.status = 'confirmed';
      // Keep confirmed updates for a short time before removing
      setTimeout(() => {
        this.updates.delete(id);
        this.notifyListeners();
      }, 1000);
    }
  }

  /**
   * Rollback an optimistic update
   */
  rollback(id: string): void {
    const update = this.updates.get(id);
    if (update) {
      update.status = 'failed';
      this.updates.delete(id);
      this.notifyListeners();
    }
  }

  /**
   * Get all pending and confirmed updates
   */
  getAll(): T[] {
    return Array.from(this.updates.values())
      .filter((update) => update.status !== 'failed')
      .map((update) => update.data);
  }

  /**
   * Subscribe to updates
   */
  subscribe(listener: (updates: T[]) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(): void {
    const updates = this.getAll();
    this.listeners.forEach((listener) => listener(updates));
  }

  /**
   * Clear all updates
   */
  clear(): void {
    this.updates.clear();
    this.notifyListeners();
  }
}

/**
 * Execute an action with optimistic update
 */
export async function withOptimisticUpdate<T, R>(
  optimisticData: T,
  action: () => Promise<R>,
  onSuccess?: (result: R) => void,
  onError?: (error: Error) => void
): Promise<{ success: boolean; result?: R; error?: Error }> {
  try {
    const result = await action();
    if (onSuccess) {
      onSuccess(result);
    }
    return { success: true, result };
  } catch (error) {
    if (onError) {
      onError(error as Error);
    }
    return { success: false, error: error as Error };
  }
}

/**
 * Optimistic message send
 */
export interface OptimisticMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Date;
  status: 'sending' | 'sent' | 'failed';
}

export const messageUpdatesManager = new OptimisticUpdatesManager<OptimisticMessage>();

/**
 * Optimistic RSVP update
 */
export interface OptimisticRSVP {
  id: string;
  eventId: string;
  userId: string;
  status: 'going' | 'interested' | 'not_going';
  timestamp: Date;
}

export const rsvpUpdatesManager = new OptimisticUpdatesManager<OptimisticRSVP>();

/**
 * Optimistic friend request update
 */
export interface OptimisticFriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  timestamp: Date;
}

export const friendRequestUpdatesManager = new OptimisticUpdatesManager<OptimisticFriendRequest>();

/**
 * Optimistic like update
 */
export interface OptimisticLike {
  id: string;
  postId: string;
  userId: string;
  timestamp: Date;
}

export const likeUpdatesManager = new OptimisticUpdatesManager<OptimisticLike>();
