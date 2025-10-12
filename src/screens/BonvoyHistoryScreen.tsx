import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BonvoyHistoryScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

export default function BonvoyHistoryScreen({}: BonvoyHistoryScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.placeholder}>
        <Text style={styles.placeholderEmoji}>⭐</Text>
        <Text style={styles.placeholderText}>Bonvoy history coming soon!</Text>
        <Text style={styles.placeholderSubtext}>
          Track your Marriott Bonvoy points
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
