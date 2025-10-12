/**
 * Haptic Feedback Utilities
 *
 * Provides consistent haptic feedback across the app
 */

import * as Haptics from 'expo-haptics';

/**
 * Light impact haptic feedback
 * Use for: Button taps, small interactions
 */
export const lightImpact = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (error) {
    // Haptics may not be supported on all devices
    console.log('Haptic feedback not available');
  }
};

/**
 * Medium impact haptic feedback
 * Use for: Important actions, confirmations
 */
export const mediumImpact = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};

/**
 * Heavy impact haptic feedback
 * Use for: Critical actions, destructive operations
 */
export const heavyImpact = async () => {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};

/**
 * Success haptic feedback
 * Use for: Successful operations
 */
export const successFeedback = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};

/**
 * Warning haptic feedback
 * Use for: Warnings, non-critical errors
 */
export const warningFeedback = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};

/**
 * Error haptic feedback
 * Use for: Errors, failed operations
 */
export const errorFeedback = async () => {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};

/**
 * Selection haptic feedback
 * Use for: Changing selections, scrolling through items
 */
export const selectionFeedback = async () => {
  try {
    await Haptics.selectionAsync();
  } catch (error) {
    console.log('Haptic feedback not available');
  }
};
