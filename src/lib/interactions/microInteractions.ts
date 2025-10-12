/**
 * Micro-Interactions with Haptic Feedback
 *
 * Small delightful interactions throughout the app:
 * - Button press feedback
 * - Success animations
 * - Haptic feedback for actions
 * - Pull-to-refresh
 * - Swipe gestures
 */

import * as Haptics from 'expo-haptics';

/**
 * Haptic feedback for button presses
 */
export function buttonPress(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Haptic feedback for medium impacts (selections)
 */
export function selectionFeedback(): void {
  Haptics.selectionAsync();
}

/**
 * Haptic feedback for heavy impacts (important actions)
 */
export function heavyImpact(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
}

/**
 * Haptic feedback for success actions
 */
export function successFeedback(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/**
 * Haptic feedback for error actions
 */
export function errorFeedback(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
}

/**
 * Haptic feedback for warning actions
 */
export function warningFeedback(): void {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
}

/**
 * Action-specific haptics
 */
export const ActionHaptics = {
  /**
   * Friend request sent
   */
  friendRequestSent: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Friend request accepted
   */
  friendRequestAccepted: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Booking confirmed
   */
  bookingConfirmed: () => {
    // Double tap for emphasis
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).then(() => {
      setTimeout(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }, 100);
    });
  },

  /**
   * Message sent
   */
  messageSent: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Plan created
   */
  planCreated: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Plan joined
   */
  planJoined: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Like/unlike
   */
  like: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Pull to refresh
   */
  pullToRefresh: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Swipe action revealed
   */
  swipeAction: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Delete action
   */
  delete: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Tab switch
   */
  tabSwitch: () => {
    Haptics.selectionAsync();
  },

  /**
   * Toggle switch
   */
  toggle: () => {
    Haptics.selectionAsync();
  },

  /**
   * Slider value changed
   */
  sliderChange: () => {
    Haptics.selectionAsync();
  },

  /**
   * Location shared
   */
  locationShared: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  /**
   * Badge earned
   */
  badgeEarned: () => {
    // Triple tap for celebration
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).then(() => {
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).then(() => {
          setTimeout(() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }, 100);
        });
      }, 100);
    });
  },

  /**
   * Photo taken
   */
  photoTaken: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  },

  /**
   * Modal opened
   */
  modalOpen: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },

  /**
   * Modal closed
   */
  modalClose: () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  },
};

/**
 * Check if haptics are supported
 */
export async function isHapticsSupported(): Promise<boolean> {
  try {
    // Try to trigger a haptic
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Settings for haptic feedback (can be stored in user preferences)
 */
export interface HapticSettings {
  enabled: boolean;
  intensity: 'light' | 'medium' | 'heavy';
}

let globalHapticSettings: HapticSettings = {
  enabled: true,
  intensity: 'medium',
};

/**
 * Update global haptic settings
 */
export function setHapticSettings(settings: Partial<HapticSettings>): void {
  globalHapticSettings = {
    ...globalHapticSettings,
    ...settings,
  };
}

/**
 * Get global haptic settings
 */
export function getHapticSettings(): HapticSettings {
  return globalHapticSettings;
}

/**
 * Trigger haptic if enabled in settings
 */
export function triggerHaptic(
  type: 'selection' | 'impact' | 'notification' = 'impact',
  style?: Haptics.ImpactFeedbackStyle | Haptics.NotificationFeedbackType
): void {
  if (!globalHapticSettings.enabled) return;

  try {
    switch (type) {
      case 'selection':
        Haptics.selectionAsync();
        break;
      case 'impact':
        const impactStyle =
          style ||
          (globalHapticSettings.intensity === 'light'
            ? Haptics.ImpactFeedbackStyle.Light
            : globalHapticSettings.intensity === 'heavy'
            ? Haptics.ImpactFeedbackStyle.Heavy
            : Haptics.ImpactFeedbackStyle.Medium);
        Haptics.impactAsync(impactStyle as Haptics.ImpactFeedbackStyle);
        break;
      case 'notification':
        const notificationStyle =
          style || Haptics.NotificationFeedbackType.Success;
        Haptics.notificationAsync(
          notificationStyle as Haptics.NotificationFeedbackType
        );
        break;
    }
  } catch (error) {
    console.warn('Haptic feedback failed:', error);
  }
}
