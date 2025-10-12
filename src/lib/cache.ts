/**
 * Cache Utilities
 *
 * In-memory and persistent caching for performance optimization
 * - Cache user profiles (5 min)
 * - Cache plans (2 min)
 * - Cache images
 * - AsyncStorage for persistence
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class CacheManager {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private persistencePrefix = '@cache:';

  /**
   * Set a cache entry
   */
  set<T>(key: string, data: T, ttlMs: number = 300000): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttlMs,
    };

    this.cache.set(key, entry);
  }

  /**
   * Get a cache entry
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);

    if (!entry) {
      return false;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete a cache entry
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Clear expired entries
   */
  clearExpired(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    this.cache.forEach((entry, key) => {
      if (now > entry.expiresAt) {
        keysToDelete.push(key);
      }
    });

    keysToDelete.forEach((key) => this.cache.delete(key));
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Persist cache to AsyncStorage
   */
  async persist(key: string): Promise<void> {
    const entry = this.cache.get(key);
    if (entry) {
      try {
        await AsyncStorage.setItem(
          `${this.persistencePrefix}${key}`,
          JSON.stringify(entry)
        );
      } catch (error) {
        console.error('Error persisting cache:', error);
      }
    }
  }

  /**
   * Restore cache from AsyncStorage
   */
  async restore(key: string): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(`${this.persistencePrefix}${key}`);
      if (data) {
        const entry: CacheEntry<any> = JSON.parse(data);

        // Check if not expired
        if (Date.now() <= entry.expiresAt) {
          this.cache.set(key, entry);
        } else {
          // Remove expired from storage
          await AsyncStorage.removeItem(`${this.persistencePrefix}${key}`);
        }
      }
    } catch (error) {
      console.error('Error restoring cache:', error);
    }
  }

  /**
   * Get or fetch with cache
   */
  async getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = 300000,
    shouldPersist: boolean = false
  ): Promise<T> {
    // Check in-memory cache first
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    // Try to restore from storage if persistence enabled
    if (shouldPersist) {
      await this.restore(key);
      const restored = this.get<T>(key);
      if (restored !== null) {
        return restored;
      }
    }

    // Fetch fresh data
    const data = await fetcher();

    // Cache it
    this.set(key, data, ttlMs);

    // Persist if enabled
    if (shouldPersist) {
      await this.persist(key);
    }

    return data;
  }
}

// Export singleton instance
export const cacheManager = new CacheManager();

// Specialized cache managers with predefined TTLs
export class UserProfileCache {
  private static TTL = 5 * 60 * 1000; // 5 minutes

  static get(userId: string) {
    return cacheManager.get(`user:${userId}`);
  }

  static set(userId: string, profile: any) {
    cacheManager.set(`user:${userId}`, profile, this.TTL);
  }

  static async getOrFetch(userId: string, fetcher: () => Promise<any>) {
    return cacheManager.getOrFetch(`user:${userId}`, fetcher, this.TTL, true);
  }
}

export class PlanCache {
  private static TTL = 2 * 60 * 1000; // 2 minutes

  static get(planId: string) {
    return cacheManager.get(`plan:${planId}`);
  }

  static set(planId: string, plan: any) {
    cacheManager.set(`plan:${planId}`, plan, this.TTL);
  }

  static async getOrFetch(planId: string, fetcher: () => Promise<any>) {
    return cacheManager.getOrFetch(`plan:${planId}`, fetcher, this.TTL);
  }

  static invalidate(planId: string) {
    cacheManager.delete(`plan:${planId}`);
  }
}

export class ImageCache {
  private static TTL = 24 * 60 * 60 * 1000; // 24 hours

  static get(imageUrl: string) {
    return cacheManager.get(`image:${imageUrl}`);
  }

  static set(imageUrl: string, imageData: any) {
    cacheManager.set(`image:${imageUrl}`, imageData, this.TTL);
  }
}

/**
 * Auto cleanup expired cache entries every 5 minutes
 */
let cleanupInterval: NodeJS.Timeout | null = null;

export function startCacheCleanup(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
  }

  cleanupInterval = setInterval(
    () => {
      cacheManager.clearExpired();
    },
    5 * 60 * 1000
  ); // Every 5 minutes
}

export function stopCacheCleanup(): void {
  if (cleanupInterval) {
    clearInterval(cleanupInterval);
    cleanupInterval = null;
  }
}

/**
 * Hook for using cache with React
 */
import { useState, useEffect } from 'react';

export function useCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs: number = 300000
): { data: T | null; loading: boolean; error: Error | null } {
  const [data, setData] = useState<T | null>(cacheManager.get<T>(key));
  const [loading, setLoading] = useState<boolean>(!data);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const result = await cacheManager.getOrFetch(key, fetcher, ttlMs);
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err as Error);
          setLoading(false);
        }
      }
    }

    if (!data) {
      fetchData();
    }

    return () => {
      cancelled = true;
    };
  }, [key]);

  return { data, loading, error };
}
