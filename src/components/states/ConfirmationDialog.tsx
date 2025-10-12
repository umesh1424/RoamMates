/**
 * Confirmation Dialog Component
 *
 * Dialogs for confirming destructive or important actions
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AnimatedModal } from '../animated';
import { AnimatedButton } from '../animated';

interface ConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning' | 'info';
  icon?: string;
}

/**
 * Custom confirmation dialog (React Native modal-based)
 */
export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger',
  icon,
}: ConfirmationDialogProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      scale.value = 0.8;
      opacity.value = 0;
    }
  }, [visible]);

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <AnimatedModal
      visible={visible}
      onClose={onCancel}
      dismissable={true}
      enableGestureDismiss={false}
      animationType="fade"
    >
      <Animated.View style={[styles.dialogContent, contentStyle]}>
        {icon && <Text style={styles.dialogIcon}>{icon}</Text>}
        <Text style={styles.dialogTitle}>{title}</Text>
        <Text style={styles.dialogMessage}>{message}</Text>

        <View style={styles.dialogButtons}>
          <AnimatedButton
            title={cancelText}
            onPress={onCancel}
            variant="ghost"
            size="medium"
            style={styles.dialogButton}
          />
          <AnimatedButton
            title={confirmText}
            onPress={onConfirm}
            variant={variant === 'danger' ? 'primary' : 'secondary'}
            size="medium"
            style={[
              styles.dialogButton,
              variant === 'danger' && styles.dangerButton,
            ]}
          />
        </View>
      </Animated.View>
    </AnimatedModal>
  );
}

/**
 * Use native Alert.alert (iOS/Android native dialogs)
 */
export function showNativeConfirmation({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: Omit<ConfirmationDialogProps, 'visible' | 'variant' | 'icon'>) {
  Alert.alert(
    title,
    message,
    [
      {
        text: cancelText,
        style: 'cancel',
        onPress: onCancel,
      },
      {
        text: confirmText,
        style: 'destructive',
        onPress: onConfirm,
      },
    ],
    { cancelable: true, onDismiss: onCancel }
  );
}

/**
 * Pre-configured confirmation dialogs
 */

export const ConfirmationDialogs = {
  /**
   * Remove friend confirmation
   */
  removeFriend: (
    friendName: string,
    onConfirm: () => void,
    onCancel: () => void
  ) => {
    if (Platform.OS === 'web') {
      // Use custom dialog for web
      return {
        title: 'Remove Friend',
        message: `Are you sure you want to remove ${friendName} from your friends?`,
        confirmText: 'Remove',
        cancelText: 'Cancel',
        variant: 'danger' as const,
        icon: '👥',
        onConfirm,
        onCancel,
      };
    }
    // Use native alert for iOS/Android
    showNativeConfirmation({
      title: 'Remove Friend',
      message: `Are you sure you want to remove ${friendName} from your friends?`,
      confirmText: 'Remove',
      cancelText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Cancel booking confirmation
   */
  cancelBooking: (onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Cancel Booking',
        message: 'Are you sure you want to cancel this booking? This action cannot be undone.',
        confirmText: 'Cancel Booking',
        cancelText: 'Keep Booking',
        variant: 'danger' as const,
        icon: '🎟️',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Cancel Booking',
      message: 'Are you sure you want to cancel this booking? This action cannot be undone.',
      confirmText: 'Cancel Booking',
      cancelText: 'Keep Booking',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Delete post confirmation
   */
  deletePost: (onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Delete Post',
        message: 'Are you sure you want to delete this post? This action cannot be undone.',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        variant: 'danger' as const,
        icon: '📝',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Delete Post',
      message: 'Are you sure you want to delete this post? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Logout confirmation
   */
  logout: (onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Log Out',
        message: 'Are you sure you want to log out?',
        confirmText: 'Log Out',
        cancelText: 'Cancel',
        variant: 'warning' as const,
        icon: '👋',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Log Out',
      message: 'Are you sure you want to log out?',
      confirmText: 'Log Out',
      cancelText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Block user confirmation
   */
  blockUser: (
    userName: string,
    onConfirm: () => void,
    onCancel: () => void
  ) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Block User',
        message: `Are you sure you want to block ${userName}? They won't be able to message you or see your posts.`,
        confirmText: 'Block',
        cancelText: 'Cancel',
        variant: 'danger' as const,
        icon: '🚫',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Block User',
      message: `Are you sure you want to block ${userName}? They won't be able to message you or see your posts.`,
      confirmText: 'Block',
      cancelText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Leave plan confirmation
   */
  leavePlan: (planName: string, onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Leave Plan',
        message: `Are you sure you want to leave "${planName}"?`,
        confirmText: 'Leave',
        cancelText: 'Stay',
        variant: 'warning' as const,
        icon: '📅',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Leave Plan',
      message: `Are you sure you want to leave "${planName}"?`,
      confirmText: 'Leave',
      cancelText: 'Stay',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Delete account confirmation
   */
  deleteAccount: (onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Delete Account',
        message: 'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.',
        confirmText: 'Delete Account',
        cancelText: 'Cancel',
        variant: 'danger' as const,
        icon: '⚠️',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.',
      confirmText: 'Delete Account',
      cancelText: 'Cancel',
      onConfirm,
      onCancel,
    });
  },

  /**
   * Discard changes confirmation
   */
  discardChanges: (onConfirm: () => void, onCancel: () => void) => {
    if (Platform.OS === 'web') {
      return {
        title: 'Discard Changes',
        message: 'You have unsaved changes. Are you sure you want to discard them?',
        confirmText: 'Discard',
        cancelText: 'Keep Editing',
        variant: 'warning' as const,
        icon: '📝',
        onConfirm,
        onCancel,
      };
    }
    showNativeConfirmation({
      title: 'Discard Changes',
      message: 'You have unsaved changes. Are you sure you want to discard them?',
      confirmText: 'Discard',
      cancelText: 'Keep Editing',
      onConfirm,
      onCancel,
    });
  },
};

const styles = StyleSheet.create({
  dialogContent: {
    paddingVertical: 20,
  },
  dialogIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 16,
  },
  dialogTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 12,
  },
  dialogMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  dialogButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  dialogButton: {
    flex: 1,
  },
  dangerButton: {
    backgroundColor: '#EF4444',
  },
});
