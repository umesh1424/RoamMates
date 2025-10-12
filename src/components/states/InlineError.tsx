/**
 * Inline Error Components
 *
 * Small error messages for forms and inline validation
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface InlineErrorProps {
  message: string;
  visible?: boolean;
  style?: ViewStyle;
}

/**
 * Form field error message
 */
export function FieldError({ message, visible = true, style }: InlineErrorProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-10);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(-10, { duration: 200 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.fieldError, style, animatedStyle]}>
      <Text style={styles.fieldErrorIcon}>⚠️</Text>
      <Text style={styles.fieldErrorText}>{message}</Text>
    </Animated.View>
  );
}

/**
 * Banner error at top of screen
 */
export function BannerError({ message, visible = true, style }: InlineErrorProps) {
  const translateY = useSharedValue(-100);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, {
        damping: 15,
        stiffness: 150,
      });
    } else {
      translateY.value = withTiming(-100, { duration: 300 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.bannerError, style, animatedStyle]}>
      <Text style={styles.bannerErrorIcon}>⚠️</Text>
      <Text style={styles.bannerErrorText}>{message}</Text>
    </Animated.View>
  );
}

/**
 * Inline warning message
 */
export function InlineWarning({ message, visible = true, style }: InlineErrorProps) {
  if (!visible) return null;

  return (
    <View style={[styles.inlineWarning, style]}>
      <Text style={styles.inlineWarningIcon}>ℹ️</Text>
      <Text style={styles.inlineWarningText}>{message}</Text>
    </View>
  );
}

/**
 * API error message
 */
export function ApiError({ message, visible = true, style }: InlineErrorProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, {
        damping: 12,
        stiffness: 200,
      });
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View style={[styles.apiError, style, animatedStyle]}>
      <View style={styles.apiErrorHeader}>
        <Text style={styles.apiErrorIcon}>🚫</Text>
        <Text style={styles.apiErrorTitle}>Error</Text>
      </View>
      <Text style={styles.apiErrorMessage}>{message}</Text>
    </Animated.View>
  );
}

/**
 * Validation summary (multiple errors)
 */
interface ValidationSummaryProps {
  errors: string[];
  visible?: boolean;
  style?: ViewStyle;
}

export function ValidationSummary({
  errors,
  visible = true,
  style,
}: ValidationSummaryProps) {
  if (!visible || errors.length === 0) return null;

  return (
    <View style={[styles.validationSummary, style]}>
      <View style={styles.validationHeader}>
        <Text style={styles.validationIcon}>⚠️</Text>
        <Text style={styles.validationTitle}>
          Please fix the following errors:
        </Text>
      </View>
      {errors.map((error, index) => (
        <View key={index} style={styles.validationItem}>
          <Text style={styles.validationBullet}>•</Text>
          <Text style={styles.validationText}>{error}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // Field Error
  fieldError: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  fieldErrorIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  fieldErrorText: {
    fontSize: 13,
    color: '#EF4444',
    flex: 1,
  },
  // Banner Error
  bannerError: {
    backgroundColor: '#FEE2E2',
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bannerErrorIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  bannerErrorText: {
    fontSize: 14,
    color: '#991B1B',
    flex: 1,
    fontWeight: '500',
  },
  // Inline Warning
  inlineWarning: {
    backgroundColor: '#FEF3C7',
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 8,
  },
  inlineWarningIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  inlineWarningText: {
    fontSize: 13,
    color: '#92400E',
    flex: 1,
  },
  // API Error
  apiError: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  apiErrorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  apiErrorIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  apiErrorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#991B1B',
  },
  apiErrorMessage: {
    fontSize: 14,
    color: '#7F1D1D',
    lineHeight: 20,
  },
  // Validation Summary
  validationSummary: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  validationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  validationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  validationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#991B1B',
  },
  validationItem: {
    flexDirection: 'row',
    marginTop: 6,
  },
  validationBullet: {
    fontSize: 14,
    color: '#DC2626',
    marginRight: 8,
    marginTop: 1,
  },
  validationText: {
    fontSize: 14,
    color: '#7F1D1D',
    flex: 1,
    lineHeight: 20,
  },
});
