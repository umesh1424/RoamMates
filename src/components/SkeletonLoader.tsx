/**
 * Skeleton Loader Components
 *
 * Shimmer loading placeholders for better perceived performance
 * - Card skeleton
 * - List skeleton
 * - Profile skeleton
 * - Shimmer animation
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  ViewStyle,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

// Basic skeleton box with shimmer
export function SkeletonBox({ width = '100%', height = 20, borderRadius = 4, style }: SkeletonProps) {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [shimmerAnim]);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeletonBox,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

// Skeleton circle (for avatars)
export function SkeletonCircle({ size = 48, style }: { size?: number; style?: ViewStyle }) {
  return <SkeletonBox width={size} height={size} borderRadius={size / 2} style={style} />;
}

// Skeleton line (for text)
export function SkeletonLine({ width = '100%', style }: { width?: number | string; style?: ViewStyle }) {
  return <SkeletonBox width={width} height={12} borderRadius={6} style={style} />;
}

// Card skeleton
export function SkeletonCard() {
  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <SkeletonCircle size={40} />
        <View style={styles.cardHeaderText}>
          <SkeletonLine width="60%" />
          <View style={styles.spacerXs} />
          <SkeletonLine width="40%" />
        </View>
      </View>

      {/* Content */}
      <View style={styles.cardContent}>
        <SkeletonLine width="90%" />
        <View style={styles.spacerXs} />
        <SkeletonLine width="75%" />
        <View style={styles.spacerXs} />
        <SkeletonLine width="85%" />
      </View>

      {/* Image placeholder */}
      <SkeletonBox height={200} borderRadius={BORDER_RADIUS.md} style={styles.cardImage} />

      {/* Footer */}
      <View style={styles.cardFooter}>
        <SkeletonLine width={60} />
        <SkeletonLine width={60} />
        <SkeletonLine width={60} />
      </View>
    </View>
  );
}

// List item skeleton
export function SkeletonListItem() {
  return (
    <View style={styles.listItem}>
      <SkeletonCircle size={48} />
      <View style={styles.listItemContent}>
        <SkeletonLine width="70%" />
        <View style={styles.spacerXs} />
        <SkeletonLine width="50%" />
      </View>
    </View>
  );
}

// Profile skeleton
export function SkeletonProfile() {
  return (
    <View style={styles.profile}>
      {/* Cover */}
      <SkeletonBox height={200} borderRadius={0} />

      {/* Avatar */}
      <View style={styles.profileAvatar}>
        <SkeletonCircle size={100} />
      </View>

      {/* Name and bio */}
      <View style={styles.profileInfo}>
        <SkeletonLine width="50%" style={styles.profileName} />
        <View style={styles.spacerSm} />
        <SkeletonLine width="80%" />
        <View style={styles.spacerXs} />
        <SkeletonLine width="70%" />
      </View>

      {/* Stats */}
      <View style={styles.profileStats}>
        <View style={styles.profileStat}>
          <SkeletonLine width={40} />
          <View style={styles.spacerXs} />
          <SkeletonLine width={60} />
        </View>
        <View style={styles.profileStat}>
          <SkeletonLine width={40} />
          <View style={styles.spacerXs} />
          <SkeletonLine width={60} />
        </View>
        <View style={styles.profileStat}>
          <SkeletonLine width={40} />
          <View style={styles.spacerXs} />
          <SkeletonLine width={60} />
        </View>
      </View>
    </View>
  );
}

// Feed skeleton (multiple cards)
export function SkeletonFeed({ count = 3 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}

// List skeleton (multiple items)
export function SkeletonList({ count = 10 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonListItem key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonBox: {
    backgroundColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  cardHeaderText: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  cardContent: {
    marginBottom: SPACING.md,
  },
  cardImage: {
    marginBottom: SPACING.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  listItemContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  profile: {
    backgroundColor: COLORS.background,
  },
  profileAvatar: {
    alignItems: 'center',
    marginTop: -50,
    marginBottom: SPACING.md,
  },
  profileInfo: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  profileName: {
    height: 24,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  profileStat: {
    alignItems: 'center',
  },
  spacerXs: {
    height: SPACING.xs,
  },
  spacerSm: {
    height: SPACING.sm,
  },
});
