import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

interface InlineErrorProps {
  message: string;
  visible?: boolean;
  style?: ViewStyle;
}

export default function InlineError({ message, visible = true, style }: InlineErrorProps) {
  if (!visible) return null;

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.icon}>⚠️</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  icon: {
    fontSize: 18,
    marginRight: 8,
  },
  message: {
    flex: 1,
    color: '#991B1B',
    fontSize: 14,
  },
});
