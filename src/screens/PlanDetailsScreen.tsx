import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { PlanDetailsScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

export default function PlanDetailsScreen({ route }: PlanDetailsScreenProps) {
  const { planId } = route.params;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Plan Details</Text>
        <Text style={styles.subtitle}>Plan ID: {planId}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Location</Text>
          <Text style={styles.sectionText}>Sample Hotel, New York</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Date & Time</Text>
          <Text style={styles.sectionText}>Tomorrow at 2:00 PM</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👥 Participants</Text>
          <Text style={styles.sectionText}>5 travelers joined</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ Description</Text>
          <Text style={styles.sectionText}>
            Join us for an amazing adventure! This is a placeholder description for a travel plan.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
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
  section: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
