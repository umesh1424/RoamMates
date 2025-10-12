/**
 * ErrorState Variants
 *
 * Pre-configured error states for common scenarios
 */

import React from 'react';
import ErrorState from './ErrorState';
import { ViewStyle } from 'react-native';

interface ErrorStateVariantProps {
  onRetry?: () => void;
  style?: ViewStyle;
}

/**
 * Network error state
 */
export function NetworkError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="📡"
      title="No internet connection"
      description="Check your connection and try again"
      buttonText="Retry"
      onButtonPress={onRetry}
      variant="error"
      style={style}
    />
  );
}

/**
 * Generic error state
 */
export function GenericError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="⚠️"
      title="Something went wrong"
      description="We're working on fixing this"
      buttonText="Try Again"
      onButtonPress={onRetry}
      variant="error"
      style={style}
    />
  );
}

/**
 * Not found error state
 */
export function NotFoundError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="🤷"
      title="Page not found"
      description="This content may have been removed"
      buttonText="Go Back"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}

/**
 * Server error state
 */
export function ServerError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="🔧"
      title="Server error"
      description="Our servers are having issues. Please try again later."
      buttonText="Retry"
      onButtonPress={onRetry}
      variant="error"
      style={style}
    />
  );
}

/**
 * Permission denied error
 */
export function PermissionDeniedError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="🔒"
      title="Permission denied"
      description="You don't have access to this content"
      buttonText="Go Back"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}

/**
 * Timeout error state
 */
export function TimeoutError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="⏱️"
      title="Request timeout"
      description="The request took too long to complete"
      buttonText="Try Again"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}

/**
 * Maintenance mode error
 */
export function MaintenanceError({ style }: { style?: ViewStyle }) {
  return (
    <ErrorState
      icon="🛠️"
      title="Under maintenance"
      description="We'll be back shortly with exciting updates!"
      variant="info"
      style={style}
    />
  );
}

/**
 * Location permission error
 */
export function LocationPermissionError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="📍"
      title="Location access required"
      description="Enable location services in Settings to use this feature"
      buttonText="Open Settings"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}

/**
 * Camera permission error
 */
export function CameraPermissionError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="📷"
      title="Camera access required"
      description="Enable camera access in Settings to take photos"
      buttonText="Open Settings"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}

/**
 * Age restricted error
 */
export function AgeRestrictedError({ onRetry, style }: ErrorStateVariantProps) {
  return (
    <ErrorState
      icon="🔞"
      title="Age restricted"
      description="You must be 18+ to access this content"
      buttonText="Go Back"
      onButtonPress={onRetry}
      variant="warning"
      style={style}
    />
  );
}
