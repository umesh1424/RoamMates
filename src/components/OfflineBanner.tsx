/**
 * OfflineBanner Component
 *
 * Banner shown when device is offline
 * - Appears at top of screen
 * - Shows connection status
 * - Displays queued actions count
 */

import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { useConnectionState } from '../hooks/useConnectionState';

export default function OfflineBanner() {
  const { status, queuedCount } = useConnectionState();
  const [slideAnim] = React.useState(new Animated.Value(-100));

  React.useEffect(() => {
    if (status === 'offline') {
      // Slide down
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    } else if (status === 'online') {
      // Slide up
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [status, slideAnim]);

  if (status === 'online') {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
        },
        status === 'connecting' && styles.connectingContainer,
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.icon}>
          {status === 'offline' ? '📵' : '📶'}
        </Text>
        <View style={styles.textContainer}>
          <Text style={styles.title}>
            {status === 'offline' ? 'No Internet Connection' : 'Connecting...'}
          </Text>
          {queuedCount > 0 && (
            <Text style={styles.subtitle}>
              {queuedCount} {queuedCount === 1 ? 'action' : 'actions'} queued
            </Text>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.error,
    paddingTop: 50, // Account for status bar
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  connectingContainer: {
    backgroundColor: '#FFA500',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.9,
  },
});
