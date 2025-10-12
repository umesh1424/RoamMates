/**
 * Memory Management Utilities
 *
 * Manage memory effectively to prevent leaks
 * - Clean up listeners
 * - Unsubscribe from updates
 * - Clear timeouts/intervals
 * - Release large objects
 */

import { useEffect, useRef, DependencyList } from 'react';

/**
 * Resource cleanup manager
 */
export class CleanupManager {
  private cleanupFunctions: Set<() => void> = new Set();
  private timeouts: Set<NodeJS.Timeout> = new Set();
  private intervals: Set<NodeJS.Timeout> = new Set();

  /**
   * Add a cleanup function
   */
  add(cleanupFn: () => void): void {
    this.cleanupFunctions.add(cleanupFn);
  }

  /**
   * Add a timeout with automatic cleanup
   */
  setTimeout(callback: () => void, delay: number): NodeJS.Timeout {
    const timeout = setTimeout(() => {
      callback();
      this.timeouts.delete(timeout);
    }, delay);

    this.timeouts.add(timeout);
    return timeout;
  }

  /**
   * Add an interval with automatic cleanup
   */
  setInterval(callback: () => void, delay: number): NodeJS.Timeout {
    const interval = setInterval(callback, delay);
    this.intervals.add(interval);
    return interval;
  }

  /**
   * Clear a specific timeout
   */
  clearTimeout(timeout: NodeJS.Timeout): void {
    clearTimeout(timeout);
    this.timeouts.delete(timeout);
  }

  /**
   * Clear a specific interval
   */
  clearInterval(interval: NodeJS.Timeout): void {
    clearInterval(interval);
    this.intervals.delete(interval);
  }

  /**
   * Execute all cleanup functions
   */
  cleanup(): void {
    // Clear all timeouts
    this.timeouts.forEach((timeout) => clearTimeout(timeout));
    this.timeouts.clear();

    // Clear all intervals
    this.intervals.forEach((interval) => clearInterval(interval));
    this.intervals.clear();

    // Execute cleanup functions
    this.cleanupFunctions.forEach((fn) => {
      try {
        fn();
      } catch (error) {
        console.error('Error during cleanup:', error);
      }
    });
    this.cleanupFunctions.clear();
  }

  /**
   * Get status
   */
  getStatus(): {
    cleanupFunctions: number;
    timeouts: number;
    intervals: number;
  } {
    return {
      cleanupFunctions: this.cleanupFunctions.size,
      timeouts: this.timeouts.size,
      intervals: this.intervals.size,
    };
  }
}

/**
 * Hook for automatic cleanup on unmount
 */
export function useCleanup(cleanupFn: () => void, deps: DependencyList = []): void {
  useEffect(() => {
    return cleanupFn;
  }, deps);
}

/**
 * Hook for managing multiple cleanup functions
 */
export function useCleanupManager(): CleanupManager {
  const managerRef = useRef<CleanupManager>(new CleanupManager());

  useEffect(() => {
    return () => {
      managerRef.current.cleanup();
    };
  }, []);

  return managerRef.current;
}

/**
 * Hook for safe timeout
 */
export function useSafeTimeout(): {
  setTimeout: (callback: () => void, delay: number) => NodeJS.Timeout;
  clearTimeout: (timeout: NodeJS.Timeout) => void;
} {
  const manager = useCleanupManager();

  return {
    setTimeout: (callback, delay) => manager.setTimeout(callback, delay),
    clearTimeout: (timeout) => manager.clearTimeout(timeout),
  };
}

/**
 * Hook for safe interval
 */
export function useSafeInterval(): {
  setInterval: (callback: () => void, delay: number) => NodeJS.Timeout;
  clearInterval: (interval: NodeJS.Timeout) => void;
} {
  const manager = useCleanupManager();

  return {
    setInterval: (callback, delay) => manager.setInterval(callback, delay),
    clearInterval: (interval) => manager.clearInterval(interval),
  };
}

/**
 * Debounce function with cleanup
 */
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}

/**
 * Throttle function with cleanup
 */
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const lastRunRef = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (...args: Parameters<T>) => {
    const now = Date.now();

    if (now - lastRunRef.current >= delay) {
      callback(...args);
      lastRunRef.current = now;
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
        lastRunRef.current = Date.now();
      }, delay - (now - lastRunRef.current));
    }
  };
}

/**
 * Memory-efficient listener manager
 */
export class ListenerManager<T> {
  private listeners: Set<(data: T) => void> = new Set();
  private maxListeners: number;

  constructor(maxListeners: number = 100) {
    this.maxListeners = maxListeners;
  }

  /**
   * Add a listener
   */
  add(listener: (data: T) => void): () => void {
    if (this.listeners.size >= this.maxListeners) {
      console.warn('Maximum number of listeners reached');
      return () => {};
    }

    this.listeners.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners
   */
  notify(data: T): void {
    this.listeners.forEach((listener) => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error in listener:', error);
      }
    });
  }

  /**
   * Clear all listeners
   */
  clear(): void {
    this.listeners.clear();
  }

  /**
   * Get listener count
   */
  count(): number {
    return this.listeners.size;
  }
}

/**
 * Hook for using listener manager
 */
export function useListenerManager<T>(maxListeners: number = 100): ListenerManager<T> {
  const managerRef = useRef<ListenerManager<T>>(new ListenerManager<T>(maxListeners));

  useEffect(() => {
    return () => {
      managerRef.current.clear();
    };
  }, []);

  return managerRef.current;
}

/**
 * Weak reference cache for large objects
 */
export class WeakCache<K extends object, V> {
  private cache: WeakMap<K, V> = new WeakMap();

  set(key: K, value: V): void {
    this.cache.set(key, value);
  }

  get(key: K): V | undefined {
    return this.cache.get(key);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  delete(key: K): void {
    this.cache.delete(key);
  }
}

/**
 * Monitor memory usage (for debugging)
 */
export function getMemoryInfo(): {
  jsHeapSizeLimit?: number;
  totalJSHeapSize?: number;
  usedJSHeapSize?: number;
} {
  if (typeof performance !== 'undefined' && 'memory' in performance) {
    const memory = (performance as any).memory;
    return {
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
      totalJSHeapSize: memory.totalJSHeapSize,
      usedJSHeapSize: memory.usedJSHeapSize,
    };
  }
  return {};
}

/**
 * Log memory warnings
 */
export function monitorMemory(warningThreshold: number = 0.9): void {
  const checkMemory = () => {
    const info = getMemoryInfo();
    if (info.usedJSHeapSize && info.jsHeapSizeLimit) {
      const usage = info.usedJSHeapSize / info.jsHeapSizeLimit;
      if (usage > warningThreshold) {
        console.warn(`High memory usage detected: ${(usage * 100).toFixed(2)}%`);
      }
    }
  };

  // Check every 30 seconds
  const interval = setInterval(checkMemory, 30000);

  // Return cleanup function
  return () => clearInterval(interval);
}
