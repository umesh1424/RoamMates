/**
 * AnimatedListItem Component
 *
 * Individual list item (simplified without reanimated)
 */

import React from 'react';
import { View } from 'react-native';

interface AnimatedListItemProps {
  children: React.ReactNode;
  index: number;
  staggerDelay?: number;
}

export default function AnimatedListItem({
  children,
  index,
  staggerDelay = 50,
}: AnimatedListItemProps) {
  return <View>{children}</View>;
}
