import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { BookingScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

export default function BookingScreen({ route }: BookingScreenProps) {
  const { planId, activityId } = route.params;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Book Activity</Text>
        <Text style={styles.subtitle}>Plan ID: {planId}</Text>
        {activityId && <Text style={styles.subtitle}>Activity ID: {activityId}</Text>}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Activity Details</Text>
          <Text style={styles.sectionText}>Sample Activity Name</Text>
          <Text style={styles.sectionText}>Location: Sample Hotel</Text>
          <Text style={styles.sectionText}>Duration: 2 hours</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💰 Price</Text>
          <Text style={styles.price}>$50 per person</Text>
          <Text style={styles.bonvoy}>+500 Bonvoy Points</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Schedule</Text>
          <Text style={styles.sectionText}>Tomorrow at 2:00 PM</Text>
        </View>

        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Booking functionality coming soon!</Text>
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
    marginBottom: 8,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    marginTop: 12,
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
    marginBottom: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  bonvoy: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  placeholder: {
    backgroundColor: COLORS.backgroundSecondary,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  placeholderText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
