import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

interface AnimatedPressableProps extends TouchableOpacityProps {
  children: React.ReactNode;
}

export default function AnimatedPressable({ children, ...props }: AnimatedPressableProps) {
  return <TouchableOpacity activeOpacity={0.7} {...props}>{children}</TouchableOpacity>;
}
