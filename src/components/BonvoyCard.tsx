/**
 * BonvoyCard Component
 *
 * Displays Marriott Bonvoy membership card
 * Styled like a realistic credit card with gradient background
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

interface BonvoyCardProps {
  memberName: string;
  memberNumber: string;
  tierLevel: 'Member' | 'Silver Elite' | 'Gold Elite' | 'Platinum Elite' | 'Titanium Elite' | 'Ambassador Elite';
  points: number;
  nightsStayed: number;
  onViewAccount?: () => void;
}

export default function BonvoyCard({
  memberName,
  memberNumber,
  tierLevel,
  points,
  nightsStayed,
  onViewAccount,
}: BonvoyCardProps) {
  // Get tier color based on level
  const getTierColor = () => {
    switch (tierLevel) {
      case 'Silver Elite':
        return '#C0C0C0';
      case 'Gold Elite':
        return '#FFD700';
      case 'Platinum Elite':
        return '#E5E4E2';
      case 'Titanium Elite':
        return '#878787';
      case 'Ambassador Elite':
        return '#B8860B';
      default:
        return COLORS.white;
    }
  };

  // Format points with commas
  const formatPoints = (num: number) => {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#8B0000', '#B22222', '#CD5C5C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        {/* Header with Logo */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>MARRIOTT</Text>
            <Text style={styles.bonvoyText}>Bonvoy™</Text>
          </View>
          <View style={[styles.tierBadge, { backgroundColor: getTierColor() }]}>
            <Text style={styles.tierText}>{tierLevel}</Text>
          </View>
        </View>

        {/* Points Section */}
        <View style={styles.pointsSection}>
          <Text style={styles.pointsLabel}>Points Balance</Text>
          <Text style={styles.pointsValue}>{formatPoints(points)}</Text>
        </View>

        {/* Member Info */}
        <View style={styles.infoSection}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Member Name</Text>
              <Text style={styles.infoValue}>{memberName}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Nights</Text>
              <Text style={styles.infoValue}>{nightsStayed}</Text>
            </View>
          </View>

          <View style={styles.memberNumberContainer}>
            <Text style={styles.infoLabel}>Member Number</Text>
            <Text style={styles.memberNumber}>{memberNumber}</Text>
          </View>
        </View>

        {/* View Account Link */}
        {onViewAccount && (
          <TouchableOpacity style={styles.viewAccountButton} onPress={onViewAccount}>
            <Text style={styles.viewAccountText}>View Full Account →</Text>
          </TouchableOpacity>
        )}

        {/* Card Pattern */}
        <View style={styles.cardPattern}>
          <View style={styles.patternCircle} />
          <View style={[styles.patternCircle, styles.patternCircle2]} />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
  },
  card: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    minHeight: 200,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  logoContainer: {
    alignItems: 'flex-start',
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    letterSpacing: 2,
  },
  bonvoyText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    opacity: 0.9,
    marginTop: 2,
  },
  tierBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  tierText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
    textTransform: 'uppercase',
  },
  pointsSection: {
    marginBottom: SPACING.lg,
  },
  pointsLabel: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.8,
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
    letterSpacing: 1,
  },
  infoSection: {
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    color: COLORS.white,
    opacity: 0.7,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  memberNumberContainer: {
    marginTop: SPACING.xs,
  },
  memberNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    letterSpacing: 2,
  },
  viewAccountButton: {
    alignSelf: 'flex-start',
    marginTop: SPACING.xs,
  },
  viewAccountText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  cardPattern: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 200,
    height: 200,
    opacity: 0.1,
  },
  patternCircle: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.white,
    top: -50,
    right: -50,
  },
  patternCircle2: {
    width: 100,
    height: 100,
    borderRadius: 50,
    top: 20,
    right: 30,
  },
});
