/**
 * SuccessAnimation Component
 *
 * Animated checkmark for success states:
 * - Booking confirmed
 * - Badge earned
 * - Action completed
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface SuccessAnimationProps {
  visible: boolean;
  onComplete?: () => void;
  icon?: string;
  message?: string;
}

export default function SuccessAnimation({
  visible,
  onComplete,
  icon = '✓',
  message,
}: SuccessAnimationProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const checkScale = useSharedValue(0);
  const messageOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Background circle animation
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSequence(
        withSpring(1.2, {
          damping: 10,
          stiffness: 200,
        }),
        withSpring(1, {
          damping: 10,
          stiffness: 200,
        })
      );

      // Checkmark animation (delayed)
      checkScale.value = withDelay(
        200,
        withSpring(1, {
          damping: 10,
          stiffness: 300,
        })
      );

      // Message fade in
      if (message) {
        messageOpacity.value = withDelay(400, withTiming(1, { duration: 300 }));
      }

      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Auto-hide after 2 seconds
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
        scale.value = withTiming(0.8, { duration: 300 });
        messageOpacity.value = withTiming(0, { duration: 300 });

        setTimeout(() => {
          onComplete?.();
        }, 300);
      }, 2000);

      return () => clearTimeout(timer);
    } else {
      // Reset values
      scale.value = 0;
      opacity.value = 0;
      checkScale.value = 0;
      messageOpacity.value = 0;
    }
  }, [visible, message, onComplete]);

  const circleAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const checkAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkScale.value }],
    };
  });

  const messageAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: messageOpacity.value,
    };
  });

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <Animated.View style={[styles.circle, circleAnimatedStyle]}>
          <Animated.Text style={[styles.checkmark, checkAnimatedStyle]}>
            {icon}
          </Animated.Text>
        </Animated.View>

        {message && (
          <Animated.Text style={[styles.message, messageAnimatedStyle]}>
            {message}
          </Animated.Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 1000,
  },
  container: {
    alignItems: 'center',
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkmark: {
    fontSize: 60,
    color: '#fff',
    fontWeight: 'bold',
  },
  message: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
});
