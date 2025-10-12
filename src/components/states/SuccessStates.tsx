/**
 * Success State Components
 *
 * Success indicators and celebration (simplified without reanimated)
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, ViewStyle } from 'react-native';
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
 * Success modal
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
  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Auto close if enabled
      if (autoClose) {
        const timer = setTimeout(() => {
          onClose();
        }, autoCloseDelay);

        return () => clearTimeout(timer);
      }
    }
  }, [visible, autoClose, autoCloseDelay, onClose]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.successOverlay}>
        <View style={styles.successContent}>
          <View style={styles.successCircle}>
            <Text style={styles.successIcon}>{icon}</Text>
          </View>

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
      </View>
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
  if (!visible) return null;

  return (
    <View style={[styles.inlineSuccess, style]}>
      <Text style={styles.inlineSuccessIcon}>✓</Text>
      <Text style={styles.inlineSuccessText}>{message}</Text>
    </View>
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
  useEffect(() => {
    if (visible) {
      // Haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Auto close after 2.5 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.pointsOverlay}>
        <View style={styles.pointsContent}>
          <Text style={styles.pointsIcon}>⭐</Text>
          <Text style={styles.pointsAmount}>+{points}</Text>
          <Text style={styles.pointsLabel}>Points Earned!</Text>
          {reason && <Text style={styles.pointsReason}>{reason}</Text>}
        </View>
      </View>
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
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.badgeOverlay}>
        <View style={styles.badgeContent}>
          <Text style={styles.badgeTitle}>New Badge Earned!</Text>
          <View style={styles.badgeIconContainer}>
            <Text style={styles.badgeIconLarge}>{badgeIcon}</Text>
          </View>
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
      </View>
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
