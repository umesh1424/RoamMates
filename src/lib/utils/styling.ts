/**
 * Styling Utilities
 *
 * Helper functions for responsive sizing, platform-specific styles,
 * and safe area handling.
 */

import { Dimensions, Platform, PixelRatio } from 'react-native';

// =============================================================================
// DEVICE DIMENSIONS
// =============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const getScreenWidth = () => Dimensions.get('window').width;
export const getScreenHeight = () => Dimensions.get('window').height;

// =============================================================================
// RESPONSIVE SIZING
// =============================================================================

/**
 * Scale size based on screen width
 * Base width is 375 (iPhone SE/8)
 */
export function scaleWidth(size: number): number {
  const baseWidth = 375;
  const scale = SCREEN_WIDTH / baseWidth;
  return Math.round(size * scale);
}

/**
 * Scale size based on screen height
 * Base height is 667 (iPhone SE/8)
 */
export function scaleHeight(size: number): number {
  const baseHeight = 667;
  const scale = SCREEN_HEIGHT / baseHeight;
  return Math.round(size * scale);
}

/**
 * Scale font size based on screen width and pixel ratio
 */
export function scaleFontSize(size: number): number {
  const scale = SCREEN_WIDTH / 375;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}

/**
 * Moderate scale - scales with a factor
 * Use for more subtle scaling
 */
export function moderateScale(size: number, factor: number = 0.5): number {
  const scale = SCREEN_WIDTH / 375;
  return Math.round(size + (scale - 1) * size * factor);
}

// =============================================================================
// BREAKPOINTS
// =============================================================================

export const BREAKPOINTS = {
  small: 375, // iPhone SE, small Android
  medium: 414, // iPhone Pro, standard Android
  large: 768, // iPad Mini, tablets
  xlarge: 1024, // iPad, large tablets
};

export function isSmallDevice(): boolean {
  return SCREEN_WIDTH < BREAKPOINTS.medium;
}

export function isMediumDevice(): boolean {
  return SCREEN_WIDTH >= BREAKPOINTS.medium && SCREEN_WIDTH < BREAKPOINTS.large;
}

export function isLargeDevice(): boolean {
  return SCREEN_WIDTH >= BREAKPOINTS.large && SCREEN_WIDTH < BREAKPOINTS.xlarge;
}

export function isXLargeDevice(): boolean {
  return SCREEN_WIDTH >= BREAKPOINTS.xlarge;
}

export function isTablet(): boolean {
  return SCREEN_WIDTH >= BREAKPOINTS.large;
}

// =============================================================================
// PLATFORM-SPECIFIC STYLES
// =============================================================================

/**
 * Returns iOS-specific styles or Android-specific styles
 */
export function platformSelect<T>(ios: T, android: T): T {
  return Platform.select({ ios, android }) as T;
}

/**
 * Returns styles for iOS only
 */
export function iosOnly<T>(styles: T): T | {} {
  return Platform.OS === 'ios' ? styles : {};
}

/**
 * Returns styles for Android only
 */
export function androidOnly<T>(styles: T): T | {} {
  return Platform.OS === 'android' ? styles : {};
}

/**
 * Returns styles for web only
 */
export function webOnly<T>(styles: T): T | {} {
  return Platform.OS === 'web' ? styles : {};
}

// =============================================================================
// SAFE AREA
// =============================================================================

/**
 * Get device-specific padding for safe area
 * These are base values, should be used with SafeAreaView
 */
export function getSafeAreaPadding() {
  return {
    top: platformSelect(44, 0), // iOS status bar height
    bottom: platformSelect(34, 0), // iOS home indicator
  };
}

// =============================================================================
// HIT SLOP
// =============================================================================

/**
 * Standard hit slop for touchable components
 * Makes it easier to tap small elements
 */
export const HIT_SLOP = {
  top: 10,
  bottom: 10,
  left: 10,
  right: 10,
};

export function createHitSlop(size: number = 10) {
  return {
    top: size,
    bottom: size,
    left: size,
    right: size,
  };
}

// =============================================================================
// SHADOWS
// =============================================================================

/**
 * Create platform-specific shadow
 * iOS uses shadow properties, Android uses elevation
 */
export function createShadow(
  elevation: number,
  color: string = '#000',
  opacity: number = 0.1
) {
  if (Platform.OS === 'ios') {
    return {
      shadowColor: color,
      shadowOffset: { width: 0, height: elevation / 2 },
      shadowOpacity: opacity,
      shadowRadius: elevation,
    };
  }

  return {
    elevation,
  };
}

// =============================================================================
// ASPECT RATIO
// =============================================================================

/**
 * Calculate height based on aspect ratio and width
 */
export function getHeightFromAspectRatio(width: number, aspectRatio: number): number {
  return width / aspectRatio;
}

/**
 * Calculate width based on aspect ratio and height
 */
export function getWidthFromAspectRatio(height: number, aspectRatio: number): number {
  return height * aspectRatio;
}

// =============================================================================
// UTILITIES
// =============================================================================

/**
 * Check if device has a notch (iPhone X and newer)
 */
export function hasNotch(): boolean {
  return (
    Platform.OS === 'ios' &&
    (SCREEN_HEIGHT >= 812 || SCREEN_WIDTH >= 812)
  );
}

/**
 * Get status bar height
 */
export function getStatusBarHeight(): number {
  return platformSelect(hasNotch() ? 44 : 20, 0);
}

/**
 * Get bottom safe area height (for iPhone home indicator)
 */
export function getBottomSafeArea(): number {
  return hasNotch() ? 34 : 0;
}

/**
 * Convert percentage to pixel value
 */
export function percentageToPixel(percentage: number, baseValue: number): number {
  return (percentage / 100) * baseValue;
}

/**
 * Clamp value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
