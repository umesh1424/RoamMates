/**
 * AnimatedButton Component
 *
 * A button with smooth press animations and haptic feedback:
 * - Scale down on press
 * - Haptic feedback
 * - Loading spinner transition
 * - Disabled state handling
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  enableHaptics?: boolean;
  hapticStyle?: Haptics.ImpactFeedbackStyle;
}

export default function AnimatedButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  enableHaptics = true,
  hapticStyle = Haptics.ImpactFeedbackStyle.Medium,
}: AnimatedButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    if (disabled || loading) return;

    scale.value = withSpring(0.95, {
      damping: 10,
      stiffness: 400,
    });

    if (enableHaptics) {
      Haptics.impactAsync(hapticStyle);
    }
  };

  const handlePressOut = () => {
    if (disabled || loading) return;

    scale.value = withSpring(1, {
      damping: 10,
      stiffness: 400,
    });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    onPress();
  };

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
    >
      <Animated.View
        style={[
          styles.button,
          styles[`button_${variant}`],
          styles[`button_${size}`],
          isDisabled && styles.button_disabled,
          style,
          animatedStyle,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={variant === 'primary' ? '#fff' : '#B084CC'}
            size={size === 'small' ? 'small' : 'small'}
          />
        ) : (
          <Text
            style={[
              styles.text,
              styles[`text_${variant}`],
              styles[`text_${size}`],
              isDisabled && styles.text_disabled,
              textStyle,
            ]}
          >
            {title}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  // Variants
  button_primary: {
    backgroundColor: '#B084CC',
  },
  button_secondary: {
    backgroundColor: '#E8DAEF',
  },
  button_outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#B084CC',
  },
  button_ghost: {
    backgroundColor: 'transparent',
  },
  // Sizes
  button_small: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 36,
  },
  button_medium: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    minHeight: 48,
  },
  button_large: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    minHeight: 56,
  },
  // Disabled
  button_disabled: {
    opacity: 0.5,
  },
  // Text styles
  text: {
    fontWeight: '600',
  },
  text_primary: {
    color: '#fff',
  },
  text_secondary: {
    color: '#7E3FA3',
  },
  text_outline: {
    color: '#B084CC',
  },
  text_ghost: {
    color: '#B084CC',
  },
  text_small: {
    fontSize: 14,
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 18,
  },
  text_disabled: {
    opacity: 0.7,
  },
});
