/**
 * ErrorState Component
 *
 * Display error states with icon, title, description, and retry button
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { AnimatedButton } from '../animated';

interface ErrorStateProps {
  icon: string;
  title: string;
  description: string;
  buttonText?: string;
  onButtonPress?: () => void;
  variant?: 'error' | 'warning' | 'info';
  style?: ViewStyle;
}

export default function ErrorState({
  icon,
  title,
  description,
  buttonText = 'Try Again',
  onButtonPress,
  variant = 'error',
  style,
}: ErrorStateProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconContainer, styles[`iconContainer_${variant}`]]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {onButtonPress && (
        <AnimatedButton
          title={buttonText}
          onPress={onButtonPress}
          variant="primary"
          size="medium"
          style={styles.button}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer_error: {
    backgroundColor: '#FEE2E2',
  },
  iconContainer_warning: {
    backgroundColor: '#FEF3C7',
  },
  iconContainer_info: {
    backgroundColor: '#DBEAFE',
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  button: {
    minWidth: 200,
  },
});
