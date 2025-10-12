/**
 * Marriott Connect - Theme Constants
 *
 * Centralized theme configuration including colors, typography, spacing,
 * and vibe tags for the application.
 */

// =============================================================================
// COLORS
// =============================================================================

export const COLORS = {
  // Primary Brand Colors - Marriott Bonvoy Burgundy
  primary: '#8B1538',
  primaryDark: '#6B1028',
  primaryLight: '#A8325A',

  // Secondary Brand Color - Marriott Gold
  secondary: '#B8935C',

  // Marriott Brand Colors
  marriottBurgundy: '#8B1538',
  marriottGold: '#B8935C',
  marriottRed: '#D32F2F',

  // Accent Colors - Gold tones
  accent: '#B8935C',
  accentLight: '#D4BC94',

  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Semantic Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  disabled: '#D1D5DB',

  // Background - Elegant, premium feel
  background: '#F8F7F5',
  backgroundSecondary: '#F0EDE8',
  backgroundTertiary: '#E8E5E0',

  // Text
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Border
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  borderDark: '#D1D5DB',
} as const;

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const TYPOGRAPHY = {
  // Font Sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  },

  // Font Weights
  fontWeight: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },

  // Line Heights
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },
} as const;

// =============================================================================
// SPACING
// =============================================================================

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
  '4xl': 96,
} as const;

// Legacy alias for backward compatibility
export const SIZES = {
  padding: 16,
  margin: 16,
  base: 8,
  small: 12,
  medium: 16,
  large: 24,
  xlarge: 32,
  radius: 12,
} as const;

// =============================================================================
// BORDER RADIUS
// =============================================================================

export const BORDER_RADIUS = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
} as const;

// =============================================================================
// SHADOWS
// =============================================================================

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

// =============================================================================
// VIBE TAGS
// =============================================================================

export const VIBE_TAGS = [
  {
    id: 'foodie',
    label: 'Foodie',
    icon: '🍽️',
    color: COLORS.primary,
  },
  {
    id: 'adventure',
    label: 'Adventure',
    icon: '⛰️',
    color: COLORS.marriottGold,
  },
  {
    id: 'nightlife',
    label: 'Nightlife',
    icon: '🎉',
    color: COLORS.primaryLight,
  },
  {
    id: 'culture',
    label: 'Culture',
    icon: '🎭',
    color: COLORS.accent,
  },
  {
    id: 'wellness',
    label: 'Wellness',
    icon: '🧘',
    color: COLORS.success,
  },
  {
    id: 'business',
    label: 'Business',
    icon: '💼',
    color: COLORS.gray[700],
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: '🛍️',
    color: COLORS.info,
  },
  {
    id: 'nature',
    label: 'Nature',
    icon: '🌿',
    color: COLORS.success,
  },
  {
    id: 'beach',
    label: 'Beach',
    icon: '🏖️',
    color: COLORS.info,
  },
  {
    id: 'fitness',
    label: 'Fitness',
    icon: '💪',
    color: COLORS.warning,
  },
  {
    id: 'art',
    label: 'Art',
    icon: '🎨',
    color: COLORS.primaryLight,
  },
  {
    id: 'music',
    label: 'Music',
    icon: '🎵',
    color: COLORS.accent,
  },
] as const;

export type VibeTag = typeof VIBE_TAGS[number];
export type VibeTagId = VibeTag['id'];

// =============================================================================
// APP CONFIG
// =============================================================================

export const APP_CONFIG = {
  name: 'Marriott Voyage',
  version: '1.0.0',

  // Map Configuration
  map: {
    defaultRegion: {
      latitude: 37.78825,
      longitude: -122.4324,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    },
    searchRadiusMiles: [1, 3, 5, 10, 25, 50],
    defaultSearchRadius: 5,
  },

  // Profile Configuration
  profile: {
    maxBio: 500,
    maxVibes: 5,
    minVibes: 3,
  },

  // Image Configuration
  image: {
    maxSizeMB: 5,
    quality: 0.8,
  },
} as const;

// Export everything as default as well
export default {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  SIZES,
  BORDER_RADIUS,
  SHADOWS,
  VIBE_TAGS,
  APP_CONFIG,
};
