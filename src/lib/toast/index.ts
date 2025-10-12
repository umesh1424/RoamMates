/**
 * Toast Helper Functions
 *
 * Easy-to-use wrapper functions for showing toasts
 */

import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';

export interface ToastOptions {
  title: string;
  message?: string;
  duration?: number;
  enableHaptics?: boolean;
}

export interface CustomToastOptions extends ToastOptions {
  icon?: string;
  action?: () => void;
  actionText?: string;
}

/**
 * Show success toast
 */
export function showSuccessToast({
  title,
  message,
  duration = 3000,
  enableHaptics = true,
}: ToastOptions): void {
  if (enableHaptics) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    visibilityTime: duration,
    position: 'top',
    topOffset: 60,
  });
}

/**
 * Show error toast
 */
export function showErrorToast({
  title,
  message,
  duration = 4000,
  enableHaptics = true,
}: ToastOptions): void {
  if (enableHaptics) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }

  Toast.show({
    type: 'error',
    text1: title,
    text2: message,
    visibilityTime: duration,
    position: 'top',
    topOffset: 60,
  });
}

/**
 * Show info toast
 */
export function showInfoToast({
  title,
  message,
  duration = 3000,
  enableHaptics = false,
}: ToastOptions): void {
  Toast.show({
    type: 'info',
    text1: title,
    text2: message,
    visibilityTime: duration,
    position: 'top',
    topOffset: 60,
  });
}

/**
 * Show custom toast with action
 */
export function showCustomToast({
  title,
  message,
  duration = 4000,
  icon,
  action,
  actionText,
  enableHaptics = false,
}: CustomToastOptions): void {
  if (enableHaptics) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  Toast.show({
    type: 'customToast',
    text1: title,
    text2: message,
    visibilityTime: duration,
    position: 'top',
    topOffset: 60,
    props: {
      icon,
      action,
      actionText,
    },
  });
}

/**
 * Hide all toasts
 */
export function hideToast(): void {
  Toast.hide();
}

/**
 * Quick success messages
 */
export const QuickToasts = {
  friendRequestSent: () =>
    showSuccessToast({
      title: 'Friend Request Sent',
      message: "You'll be notified when they respond",
    }),
  friendRequestAccepted: () =>
    showSuccessToast({
      title: 'Friend Request Accepted',
      message: 'You can now chat and make plans together',
    }),
  bookingConfirmed: () =>
    showSuccessToast({
      title: 'Booking Confirmed!',
      message: 'Get ready for an amazing experience',
    }),
  messageSent: () =>
    showSuccessToast({
      title: 'Message Sent',
      duration: 2000,
    }),
  planCreated: () =>
    showSuccessToast({
      title: 'Plan Created',
      message: 'Invite friends to join you',
    }),
  planJoined: () =>
    showSuccessToast({
      title: "You're In!",
      message: 'See you there',
    }),
  profileUpdated: () =>
    showSuccessToast({
      title: 'Profile Updated',
      message: 'Your changes have been saved',
    }),
  locationShared: () =>
    showSuccessToast({
      title: 'Location Shared',
      message: 'Friends can now see where you are',
    }),
  // Errors
  networkError: () =>
    showErrorToast({
      title: 'Network Error',
      message: 'Please check your connection and try again',
    }),
  unexpectedError: () =>
    showErrorToast({
      title: 'Something Went Wrong',
      message: 'Please try again',
    }),
  permissionDenied: (permission: string) =>
    showErrorToast({
      title: 'Permission Required',
      message: `Please enable ${permission} access in Settings`,
    }),
};
