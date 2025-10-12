/**
 * Performance Monitoring Utilities
 *
 * Monitor and track app performance
 * - Track render times
 * - Measure operations
 * - Monitor frame rate
 * - Track network requests
 * - Log performance metrics
 */

import { useEffect, useRef, useState } from 'react';

export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface RenderMetric {
  componentName: string;
  renderCount: number;
  averageRenderTime: number;
  lastRenderTime: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private renderMetrics: Map<string, RenderMetric> = new Map();
  private maxMetrics: number = 1000;

  /**
   * Start measuring an operation
   */
  startMeasure(name: string): () => void {
    const startTime = performance.now();

    return () => {
      const duration = performance.now() - startTime;
      this.addMetric({
        name,
        duration,
        timestamp: Date.now(),
      });
    };
  }

  /**
   * Measure an async operation
   */
  async measureAsync<T>(
    name: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const endMeasure = this.startMeasure(name);

    try {
      const result = await operation();
      endMeasure();
      return result;
    } catch (error) {
      endMeasure();
      throw error;
    }
  }

  /**
   * Measure a sync operation
   */
  measure<T>(name: string, operation: () => T): T {
    const endMeasure = this.startMeasure(name);

    try {
      const result = operation();
      endMeasure();
      return result;
    } catch (error) {
      endMeasure();
      throw error;
    }
  }

  /**
   * Add a metric manually
   */
  addMetric(metric: PerformanceMetric): void {
    this.metrics.push(metric);

    // Limit stored metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // Log slow operations
    if (metric.duration > 1000) {
      console.warn(`Slow operation detected: ${metric.name} took ${metric.duration.toFixed(2)}ms`);
    }
  }

  /**
   * Track component render
   */
  trackRender(componentName: string, renderTime: number): void {
    const existing = this.renderMetrics.get(componentName);

    if (existing) {
      const newCount = existing.renderCount + 1;
      const newAverage =
        (existing.averageRenderTime * existing.renderCount + renderTime) /
        newCount;

      this.renderMetrics.set(componentName, {
        componentName,
        renderCount: newCount,
        averageRenderTime: newAverage,
        lastRenderTime: renderTime,
      });
    } else {
      this.renderMetrics.set(componentName, {
        componentName,
        renderCount: 1,
        averageRenderTime: renderTime,
        lastRenderTime: renderTime,
      });
    }

    // Log slow renders
    if (renderTime > 16.67) {
      // 60fps threshold
      console.warn(
        `Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`
      );
    }
  }

  /**
   * Get metrics for a specific operation
   */
  getMetrics(name: string): PerformanceMetric[] {
    return this.metrics.filter((m) => m.name === name);
  }

  /**
   * Get average duration for an operation
   */
  getAverageDuration(name: string): number {
    const operationMetrics = this.getMetrics(name);

    if (operationMetrics.length === 0) {
      return 0;
    }

    const total = operationMetrics.reduce((sum, m) => sum + m.duration, 0);
    return total / operationMetrics.length;
  }

  /**
   * Get render metrics for a component
   */
  getRenderMetrics(componentName: string): RenderMetric | null {
    return this.renderMetrics.get(componentName) || null;
  }

  /**
   * Get all render metrics
   */
  getAllRenderMetrics(): RenderMetric[] {
    return Array.from(this.renderMetrics.values());
  }

  /**
   * Get slowest renders
   */
  getSlowestRenders(count: number = 10): RenderMetric[] {
    return this.getAllRenderMetrics()
      .sort((a, b) => b.lastRenderTime - a.lastRenderTime)
      .slice(0, count);
  }

  /**
   * Get performance summary
   */
  getSummary(): {
    totalMetrics: number;
    totalComponents: number;
    slowOperations: PerformanceMetric[];
    slowRenders: RenderMetric[];
  } {
    const slowOperations = this.metrics
      .filter((m) => m.duration > 1000)
      .slice(-10);

    const slowRenders = this.getSlowestRenders(10);

    return {
      totalMetrics: this.metrics.length,
      totalComponents: this.renderMetrics.size,
      slowOperations,
      slowRenders,
    };
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
    this.renderMetrics.clear();
  }

  /**
   * Export metrics (for analytics)
   */
  export(): {
    metrics: PerformanceMetric[];
    renderMetrics: RenderMetric[];
  } {
    return {
      metrics: [...this.metrics],
      renderMetrics: this.getAllRenderMetrics(),
    };
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Hook to measure component render time
 */
export function useRenderPerformance(componentName: string): void {
  const renderStartRef = useRef<number>(0);

  // Start measuring at render start
  renderStartRef.current = performance.now();

  // Measure after render completes
  useEffect(() => {
    const renderTime = performance.now() - renderStartRef.current;
    performanceMonitor.trackRender(componentName, renderTime);
  });
}

/**
 * Hook to measure effect execution time
 */
export function useMeasuredEffect(
  effectName: string,
  effect: () => void | (() => void),
  deps: React.DependencyList
): void {
  useEffect(() => {
    const endMeasure = performanceMonitor.startMeasure(effectName);
    const cleanup = effect();
    endMeasure();

    return cleanup;
  }, deps);
}

/**
 * Higher-order component to measure render performance
 */
export function withPerformanceTracking<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string
): React.ComponentType<P> {
  const name = componentName || Component.displayName || Component.name || 'Unknown';

  return (props: P) => {
    useRenderPerformance(name);
    return <Component {...props} />;
  };
}

/**
 * Network request performance tracker
 */
export class NetworkPerformanceTracker {
  private requests: Map<string, { start: number; url: string }> = new Map();

  /**
   * Start tracking a request
   */
  startRequest(requestId: string, url: string): void {
    this.requests.set(requestId, {
      start: performance.now(),
      url,
    });
  }

  /**
   * End tracking a request
   */
  endRequest(
    requestId: string,
    status: number,
    size?: number
  ): void {
    const request = this.requests.get(requestId);

    if (request) {
      const duration = performance.now() - request.start;

      performanceMonitor.addMetric({
        name: 'network_request',
        duration,
        timestamp: Date.now(),
        metadata: {
          url: request.url,
          status,
          size,
        },
      });

      this.requests.delete(requestId);

      // Log slow requests
      if (duration > 3000) {
        console.warn(
          `Slow network request: ${request.url} took ${duration.toFixed(2)}ms`
        );
      }
    }
  }
}

export const networkPerformanceTracker = new NetworkPerformanceTracker();

/**
 * FPS Monitor
 */
export class FPSMonitor {
  private lastFrameTime: number = 0;
  private frameCount: number = 0;
  private fps: number = 60;
  private running: boolean = false;
  private rafId: number | null = null;

  start(): void {
    if (this.running) return;

    this.running = true;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.measure();
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private measure = (): void => {
    if (!this.running) return;

    const now = performance.now();
    this.frameCount++;

    // Calculate FPS every second
    if (now - this.lastFrameTime >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFrameTime));
      this.frameCount = 0;
      this.lastFrameTime = now;

      // Log low FPS
      if (this.fps < 30) {
        console.warn(`Low FPS detected: ${this.fps}`);
      }
    }

    this.rafId = requestAnimationFrame(this.measure);
  };

  getFPS(): number {
    return this.fps;
  }
}

export const fpsMonitor = new FPSMonitor();

/**
 * Hook to monitor FPS
 */
export function useFPSMonitor(): number {
  const [fps, setFPS] = useState(60);

  useEffect(() => {
    fpsMonitor.start();

    const interval = setInterval(() => {
      setFPS(fpsMonitor.getFPS());
    }, 1000);

    return () => {
      clearInterval(interval);
      fpsMonitor.stop();
    };
  }, []);

  return fps;
}

/**
 * Performance logging (for development)
 */
export function logPerformanceSummary(): void {
  if (__DEV__) {
    const summary = performanceMonitor.getSummary();

    console.group('Performance Summary');
    console.log('Total Operations:', summary.totalMetrics);
    console.log('Total Components:', summary.totalComponents);

    console.group('Slow Operations (>1s)');
    summary.slowOperations.forEach((op) => {
      console.log(`${op.name}: ${op.duration.toFixed(2)}ms`);
    });
    console.groupEnd();

    console.group('Slow Renders (>16.67ms)');
    summary.slowRenders.forEach((render) => {
      console.log(
        `${render.componentName}: ${render.lastRenderTime.toFixed(2)}ms (avg: ${render.averageRenderTime.toFixed(2)}ms, count: ${render.renderCount})`
      );
    });
    console.groupEnd();

    console.log('Current FPS:', fpsMonitor.getFPS());
    console.groupEnd();
  }
}
