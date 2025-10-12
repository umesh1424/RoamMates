/**
 * AnimatedPressable Component
 *
 * A generic pressable component with scale animation
 * Use for any tappable element
 */

import React from 'react';
import { Pressable, PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

interface AnimatedPressableProps extends PressableProps {
  children: React.ReactNode;
  scaleValue?: number;
  enableHaptics?: boolean;
  hapticStyle?: Haptics.ImpactFeedbackStyle;
}

export default function AnimatedPressable({
  children,
  scaleValue = 0.95,
  enableHaptics = true,
  hapticStyle = Haptics.ImpactFeedbackStyle.Light,
  onPressIn,
  onPressOut,
  ...pressableProps
}: AnimatedPressableProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = (event: any) => {
    scale.value = withSpring(scaleValue, {
      damping: 10,
      stiffness: 400,
    });

    if (enableHaptics) {
      Haptics.impactAsync(hapticStyle);
    }

    onPressIn?.(event);
  };

  const handlePressOut = (event: any) => {
    scale.value = withSpring(1, {
      damping: 10,
      stiffness: 400,
    });

    onPressOut?.(event);
  };

  return (
    <AnimatedPressableBase
      {...pressableProps}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[pressableProps.style, animatedStyle]}
    >
      {children}
    </AnimatedPressableBase>
  );
}
