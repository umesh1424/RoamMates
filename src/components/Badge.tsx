import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS } from '../constants/theme';

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'error' | 'info';
export type BadgePosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

interface BadgeProps {
  count?: number;
  max?: number;
  showZero?: boolean;
  variant?: BadgeVariant;
  position?: BadgePosition;
  dot?: boolean;
  children?: React.ReactNode;
  style?: ViewStyle;
}

export default function Badge({
  count = 0,
  max = 99,
  showZero = false,
  variant = 'error',
  position = 'top-right',
  dot = false,
  children,
  style,
}: BadgeProps) {
  const shouldShow = count > 0 || showZero || dot;

  if (!shouldShow && !children) {
    return null;
  }

  const displayCount = count > max ? `${max}+` : count.toString();

  // Convert hyphenated position to camelCase for style lookup
  const positionKey = position.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

  return (
    <View style={styles.container}>
      {children}
      {shouldShow && (
        <View
          style={[
            styles.badge,
            styles[`badge_${variant}` as keyof typeof styles],
            dot && styles.badgeDot,
            children && styles[`badgePosition_${positionKey}` as keyof typeof styles],
            style,
          ]}
        >
          {!dot && (
            <Text style={[styles.text, dot && styles.textDot]}>
              {displayCount}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  } as ViewStyle,
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  } as ViewStyle,
  badgeDot: {
    minWidth: 8,
    height: 8,
    borderRadius: 4,
    paddingHorizontal: 0,
  } as ViewStyle,

  // Variants
  badge_primary: {
    backgroundColor: COLORS.primary,
  } as ViewStyle,
  badge_success: {
    backgroundColor: COLORS.success,
  } as ViewStyle,
  badge_warning: {
    backgroundColor: COLORS.warning,
  } as ViewStyle,
  badge_error: {
    backgroundColor: COLORS.error,
  } as ViewStyle,
  badge_info: {
    backgroundColor: COLORS.info,
  } as ViewStyle,

  // Positions (when badge has children)
  badgePosition_topRight: {
    position: 'absolute',
    top: -4,
    right: -4,
  } as ViewStyle,
  badgePosition_topLeft: {
    position: 'absolute',
    top: -4,
    left: -4,
  } as ViewStyle,
  badgePosition_bottomRight: {
    position: 'absolute',
    bottom: -4,
    right: -4,
  } as ViewStyle,
  badgePosition_bottomLeft: {
    position: 'absolute',
    bottom: -4,
    left: -4,
  } as ViewStyle,

  // Text
  text: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: 'bold',
  } as TextStyle,
  textDot: {
    fontSize: 0,
  } as TextStyle,
});
