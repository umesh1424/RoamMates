/**
 * Success State Components
 *
 * Success indicators and celebration animations
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { AnimatedButton } from '../animated';

interface SuccessModalProps {
  visible: boolean;
  icon?: string;
  title: string;
  message?: string;
  buttonText?: string;
  onClose: () => void;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

/**
 * Success modal with animation
 */
export function SuccessModal({
  visible,
  icon = '✓',
  title,
  message,
  buttonText = 'Continue',
  onClose,
  autoClose = false,
  autoCloseDelay = 2000,
}: SuccessModalProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const checkScale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Background animation
      opacity.value = withTiming(1, { duration: 200 });

      // Circle animation
      scale.value = withSequence(
        withSpring(1.2, { damping: 10, stiffness: 200 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );

      // Checkmark animation (delayed)
      checkScale.value = withDelay(
        200,
        withSpring(1, { damping: 10, stiffness: 300 })
      );

      // Auto close if enabled
      if (autoClose) {
        const timer = setTimeout(() => {
          opacity.value = withTiming(0, { duration: 300 });
          scale.value = withTiming(0.8, { duration: 300 }, () => {
            runOnJS(onClose)();
          });
        }, autoCloseDelay);

        return () => clearTimeout(timer);
      }
    } else {
      // Reset values
      scale.value = 0;
      opacity.value = 0;
      checkScale.value = 0;
    }
  }, [visible, autoClose, autoCloseDelay, onClose]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View style={[styles.successOverlay, overlayStyle]}>
        <View style={styles.successContent}>
          <Animated.View style={[styles.successCircle, circleStyle]}>
            <Animated.Text style={[styles.successIcon, checkStyle]}>
              {icon}
            </Animated.Text>
          </Animated.View>

          <Text style={styles.successTitle}>{title}</Text>
          {message && <Text style={styles.successMessage}>{message}</Text>}

          {!autoClose && (
            <AnimatedButton
              title={buttonText}
              onPress={onClose}
              variant="primary"
              size="medium"
              style={styles.successButton}
            />
          )}
        </View>
      </Animated.View>
    </Modal>
  );
}

/**
 * Inline success message
 */
interface InlineSuccessProps {
  message: string;
  visible?: boolean;
  style?: ViewStyle;
}

export function InlineSuccess({ message, visible = true, style }: InlineSuccessProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 12, stiffness: 200 });
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.inlineSuccess, style, animatedStyle]}>
      <Text style={styles.inlineSuccessIcon}>✓</Text>
      <Text style={styles.inlineSuccessText}>{message}</Text>
    </Animated.View>
  );
}

/**
 * Points earned celebration
 */
interface PointsEarnedProps {
  visible: boolean;
  points: number;
  reason?: string;
  onClose: () => void;
}

export function PointsEarned({ visible, points, reason, onClose }: PointsEarnedProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const pointsOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSequence(
        withSpring(1.3, { damping: 8, stiffness: 150 }),
        withSpring(1, { damping: 8, stiffness: 150 })
      );

      pointsOpacity.value = withDelay(300, withTiming(1, { duration: 300 }));

      // Auto close after 2.5 seconds
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
        scale.value = withTiming(0.8, { duration: 300 }, () => {
          runOnJS(onClose)();
        });
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pointsStyle = useAnimatedStyle(() => ({
    opacity: pointsOpacity.value,
  }));

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View style={[styles.pointsOverlay, overlayStyle]}>
        <Animated.View style={[styles.pointsContent, contentStyle]}>
          <Text style={styles.pointsIcon}>⭐</Text>
          <Animated.Text style={[styles.pointsAmount, pointsStyle]}>
            +{points}
          </Animated.Text>
          <Text style={styles.pointsLabel}>Points Earned!</Text>
          {reason && <Text style={styles.pointsReason}>{reason}</Text>}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/**
 * Badge earned celebration
 */
interface BadgeEarnedProps {
  visible: boolean;
  badgeName: string;
  badgeIcon: string;
  description?: string;
  onClose: () => void;
}

export function BadgeEarned({
  visible,
  badgeName,
  badgeIcon,
  description,
  onClose,
}: BadgeEarnedProps) {
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Triple tap celebration haptic
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).then(() => {
        setTimeout(() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).then(() => {
            setTimeout(() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }, 100);
          });
        }, 100);
      });

      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSequence(
        withSpring(1.4, { damping: 8, stiffness: 120 }),
        withSpring(1, { damping: 8, stiffness: 120 })
      );

      // Rotate badge slightly
      rotation.value = withSequence(
        withTiming(10, { duration: 100 }),
        withTiming(-10, { duration: 200 }),
        withTiming(0, { duration: 100 })
      );
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none">
      <Animated.View style={[styles.badgeOverlay, overlayStyle]}>
        <View style={styles.badgeContent}>
          <Text style={styles.badgeTitle}>New Badge Earned!</Text>
          <Animated.View style={[styles.badgeIconContainer, badgeStyle]}>
            <Text style={styles.badgeIconLarge}>{badgeIcon}</Text>
          </Animated.View>
          <Text style={styles.badgeName}>{badgeName}</Text>
          {description && <Text style={styles.badgeDescription}>{description}</Text>}
          <AnimatedButton
            title="Awesome!"
            onPress={onClose}
            variant="primary"
            size="medium"
            style={styles.badgeButton}
          />
        </View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Success Modal
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    minWidth: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    fontSize: 60,
    color: '#fff',
    fontWeight: 'bold',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  successButton: {
    minWidth: 200,
  },
  // Inline Success
  inlineSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 8,
  },
  inlineSuccessIcon: {
    fontSize: 20,
    color: '#065F46',
    marginRight: 12,
    fontWeight: 'bold',
  },
  inlineSuccessText: {
    fontSize: 14,
    color: '#065F46',
    flex: 1,
    fontWeight: '500',
  },
  // Points Earned
  pointsOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pointsContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    minWidth: 250,
  },
  pointsIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  pointsAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#F59E0B',
    marginBottom: 8,
  },
  pointsLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  pointsReason: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  // Badge Earned
  badgeOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    minWidth: 300,
  },
  badgeTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 24,
  },
  badgeIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 4,
    borderColor: '#F59E0B',
  },
  badgeIconLarge: {
    fontSize: 60,
  },
  badgeName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  badgeDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  badgeButton: {
    minWidth: 200,
  },
});
