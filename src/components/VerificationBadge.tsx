/**
 * VerificationBadge Component
 *
 * Displays verification status badge for users
 * - Silver: ✓ icon with silver background
 * - Gold: ★ icon with gold background
 * - Can be used as overlay on avatar or standalone
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { COLORS } from '../constants/theme';

export type VerificationLevel = 'none' | 'silver' | 'gold';

interface VerificationBadgeProps {
  level: VerificationLevel;
  size?: 'small' | 'medium' | 'large';
  showTooltip?: boolean;
  style?: any;
}

export default function VerificationBadge({
  level,
  size = 'small',
  showTooltip = true,
  style,
}: VerificationBadgeProps) {
  if (level === 'none') {
    return null;
  }

  const handlePress = () => {
    if (!showTooltip) return;

    const message =
      level === 'gold'
        ? 'Gold Verified User\n\nThis user has verified their email, phone, and government ID.'
        : 'Silver Verified User\n\nThis user has verified their email and phone number.';

    Alert.alert('Verified User', message, [{ text: 'OK' }]);
  };

  const badgeSize = {
    small: 20,
    medium: 24,
    large: 28,
  }[size];

  const iconSize = {
    small: 12,
    medium: 14,
    large: 16,
  }[size];

  const icon = level === 'gold' ? '★' : '✓';

  const backgroundColor = level === 'gold' ? '#FFD700' : '#C0C0C0';

  const Component = showTooltip ? TouchableOpacity : View;

  return (
    <Component
      style={[
        styles.badge,
        {
          width: badgeSize,
          height: badgeSize,
          borderRadius: badgeSize / 2,
          backgroundColor,
        },
        style,
      ]}
      onPress={showTooltip ? handlePress : undefined}
      activeOpacity={showTooltip ? 0.7 : 1}
    >
      <Text style={[styles.icon, { fontSize: iconSize }]}>{icon}</Text>
    </Component>
  );
}

const styles = StyleSheet.create({
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  icon: {
    color: '#000',
    fontWeight: 'bold',
  },
});
