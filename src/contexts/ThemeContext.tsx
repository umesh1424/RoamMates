import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from '../constants/theme';

// =============================================================================
// TYPES
// =============================================================================

export type Theme = {
  colors: typeof COLORS;
  typography: typeof TYPOGRAPHY;
  spacing: typeof SPACING;
  borderRadius: typeof BORDER_RADIUS;
  shadows: typeof SHADOWS;
};

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: Theme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

// =============================================================================
// THEME CONFIGURATIONS
// =============================================================================

const lightTheme: Theme = {
  colors: COLORS,
  typography: TYPOGRAPHY,
  spacing: SPACING,
  borderRadius: BORDER_RADIUS,
  shadows: SHADOWS,
};

// Dark theme (can be customized later)
const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    ...COLORS,
    // Override colors for dark mode
    background: '#111827' as typeof COLORS.background,
    backgroundSecondary: '#1F2937' as typeof COLORS.backgroundSecondary,
    backgroundTertiary: '#374151' as typeof COLORS.backgroundTertiary,
    textPrimary: '#FFFFFF' as typeof COLORS.textPrimary,
    textSecondary: '#D1D5DB' as typeof COLORS.textSecondary,
    textTertiary: '#9CA3AF',
    border: '#374151' as typeof COLORS.border,
    borderLight: '#1F2937' as typeof COLORS.borderLight,
    borderDark: '#4B5563' as typeof COLORS.borderDark,
    white: '#111827' as typeof COLORS.white,
    black: '#FFFFFF' as typeof COLORS.black,
  },
};

// =============================================================================
// CONTEXT
// =============================================================================

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// =============================================================================
// PROVIDER
// =============================================================================

interface ThemeProviderProps {
  children: ReactNode;
  initialMode?: ThemeMode;
}

export function ThemeProvider({ children, initialMode = 'light' }: ThemeProviderProps) {
  const [mode, setMode] = useState<ThemeMode>(initialMode);

  const theme = mode === 'light' ? lightTheme : darkTheme;

  const toggleMode = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const value: ThemeContextValue = {
    theme,
    mode,
    setMode,
    toggleMode,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// =============================================================================
// HOOK
// =============================================================================

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// =============================================================================
// UTILITY HOOKS
// =============================================================================

/**
 * Hook to get theme colors
 */
export function useColors() {
  const { theme } = useTheme();
  return theme.colors;
}

/**
 * Hook to get theme typography
 */
export function useTypography() {
  const { theme } = useTheme();
  return theme.typography;
}

/**
 * Hook to get theme spacing
 */
export function useSpacing() {
  const { theme } = useTheme();
  return theme.spacing;
}

/**
 * Hook to get theme border radius
 */
export function useBorderRadius() {
  const { theme } = useTheme();
  return theme.borderRadius;
}

/**
 * Hook to get theme shadows
 */
export function useShadows() {
  const { theme } = useTheme();
  return theme.shadows;
}
