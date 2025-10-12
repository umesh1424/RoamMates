import React from 'react';
import { ActivityIndicator } from 'react-native';

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
}

export default function LoadingSpinner({ size = 40, color = '#8B1538' }: LoadingSpinnerProps) {
  return <ActivityIndicator size={size > 30 ? 'large' : 'small'} color={color} />;
}
