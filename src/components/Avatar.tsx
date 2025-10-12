import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle, ImageSourcePropType } from 'react-native';
import { COLORS } from '../constants/theme';
import VerificationBadge, { VerificationLevel } from './VerificationBadge';

export type AvatarSize = 'small' | 'medium' | 'large' | 'xlarge';

interface AvatarProps {
  source?: ImageSourcePropType;
  name?: string;
  size?: AvatarSize;
  showOnlineIndicator?: boolean;
  verificationLevel?: VerificationLevel;
  showVerificationTooltip?: boolean;
  backgroundColor?: string;
  style?: ViewStyle;
}

export default function Avatar({
  source,
  name,
  size = 'medium',
  showOnlineIndicator = false,
  verificationLevel = 'none',
  showVerificationTooltip = true,
  backgroundColor,
  style,
}: AvatarProps) {
  const getInitials = (name?: string): string => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const containerStyle = [
    styles.container,
    styles[`container_${size}`],
    backgroundColor && { backgroundColor },
    !source && !backgroundColor && styles.defaultBackground,
    style,
  ];

  return (
    <View style={containerStyle}>
      {source ? (
        <Image source={source} style={styles[`image_${size}`]} />
      ) : (
        <Text style={[styles.initials, styles[`initials_${size}`]]}>
          {getInitials(name)}
        </Text>
      )}

      {showOnlineIndicator && (
        <View style={[styles.onlineIndicator, styles[`onlineIndicator_${size}`]]} />
      )}

      {verificationLevel !== 'none' && (
        <VerificationBadge
          level={verificationLevel}
          size={size === 'small' ? 'small' : size === 'xlarge' ? 'large' : 'medium'}
          showTooltip={showVerificationTooltip}
          style={[styles.verificationBadge, styles[`verificationBadge_${size}`]]}
        />
      )}
    </View>
  );
}

const sizes = {
  small: 32,
  medium: 48,
  large: 64,
  xlarge: 96,
};

const styles = StyleSheet.create({
  // Container
  container: {
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  container_small: {
    width: sizes.small,
    height: sizes.small,
  },
  container_medium: {
    width: sizes.medium,
    height: sizes.medium,
  },
  container_large: {
    width: sizes.large,
    height: sizes.large,
  },
  container_xlarge: {
    width: sizes.xlarge,
    height: sizes.xlarge,
  },
  defaultBackground: {
    backgroundColor: COLORS.primary,
  },

  // Image
  image_small: {
    width: sizes.small,
    height: sizes.small,
  },
  image_medium: {
    width: sizes.medium,
    height: sizes.medium,
  },
  image_large: {
    width: sizes.large,
    height: sizes.large,
  },
  image_xlarge: {
    width: sizes.xlarge,
    height: sizes.xlarge,
  },

  // Initials
  initials: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  initials_small: {
    fontSize: 14,
  },
  initials_medium: {
    fontSize: 18,
  },
  initials_large: {
    fontSize: 24,
  },
  initials_xlarge: {
    fontSize: 36,
  },

  // Online indicator
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: 100,
  },
  onlineIndicator_small: {
    width: 10,
    height: 10,
    bottom: 0,
    right: 0,
  },
  onlineIndicator_medium: {
    width: 12,
    height: 12,
    bottom: 2,
    right: 2,
  },
  onlineIndicator_large: {
    width: 16,
    height: 16,
    bottom: 2,
    right: 2,
  },
  onlineIndicator_xlarge: {
    width: 20,
    height: 20,
    bottom: 4,
    right: 4,
  },

  // Verification badge
  verificationBadge: {
    position: 'absolute',
  },
  verificationBadge_small: {
    bottom: -2,
    right: -2,
  },
  verificationBadge_medium: {
    bottom: 0,
    right: 0,
  },
  verificationBadge_large: {
    bottom: 2,
    right: 2,
  },
  verificationBadge_xlarge: {
    bottom: 4,
    right: 4,
  },
});
