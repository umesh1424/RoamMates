import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ChatScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

export default function ChatScreen({ route }: ChatScreenProps) {
  const { planId, planTitle } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{planTitle}</Text>
      <Text style={styles.subtitle}>Plan ID: {planId}</Text>

      <View style={styles.placeholder}>
        <Text style={styles.placeholderEmoji}>💬</Text>
        <Text style={styles.placeholderText}>Chat functionality coming soon!</Text>
        <Text style={styles.placeholderSubtext}>
          Connect with other travelers in your plan
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  placeholderEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  placeholderSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
