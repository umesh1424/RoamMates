/**
 * AnimatedCard Component
 *
 * A card component with press feedback (simplified without reanimated)
 */

import React from 'react';
import { StyleSheet, ViewStyle, Pressable, View } from 'react-native';
import * as Haptics from 'expo-haptics';

interface AnimatedCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  enableHaptics?: boolean;
  delay?: number;
}

export default function AnimatedCard({
  children,
  onPress,
  style,
  disabled = false,
  enableHaptics = true,
  delay = 0,
}: AnimatedCardProps) {
  const handlePress = () => {
    if (disabled) return;

    if (enableHaptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    onPress?.();
  };

  if (!onPress) {
    return (
      <View style={[styles.card, style]}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.card,
        style,
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  pressed: {
    opacity: 0.7,
  },
});
