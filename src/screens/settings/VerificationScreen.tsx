/**
 * VerificationScreen
 *
 * Show verification status and tiers:
 * - Silver tier: Phone + Email verified
 * - Gold tier: ID verification
 * - Display badges and benefits
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import { getUserPreferences, updateVerificationStatus } from '../../lib/firebase/preferences';
import type { UserPreferences } from '../../lib/firebase/preferences';

interface VerificationScreenProps {
  navigation: any;
}

export default function VerificationScreen({ navigation }: VerificationScreenProps) {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const prefs = await getUserPreferences(user.uid);
      setPreferences(prefs);
    } catch (error) {
      console.error('Error loading preferences:', error);
      showError('Failed to load verification status');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadID = () => {
    Alert.alert(
      'Upload Government ID',
      'This is a mock feature. In production, this would open a document picker to upload your ID.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            if (!user) return;
            try {
              // Mock: Set status to pending
              await updateVerificationStatus(user.uid, {
                idVerificationStatus: 'pending',
              });
              setPreferences((prev) =>
                prev ? { ...prev, idVerificationStatus: 'pending' } : null
              );
              showSuccess('ID submitted for review!');
            } catch (error) {
              showError('Failed to submit ID');
            }
          },
        },
      ]
    );
  };

  const getCurrentTier = (): 'none' | 'silver' | 'gold' => {
    if (!preferences) return 'none';
    if (preferences.idVerificationStatus === 'approved') return 'gold';
    if (preferences.phoneVerified && preferences.emailVerified) return 'silver';
    return 'none';
  };

  const tier = getCurrentTier();

  if (loading || !preferences) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Current Status Header */}
        <LinearGradient
          colors={
            tier === 'gold'
              ? ['#FFD700', '#FFA500']
              : tier === 'silver'
              ? ['#C0C0C0', '#A9A9A9']
              : [COLORS.border, COLORS.background]
          }
          style={styles.header}
        >
          <Text style={styles.headerBadge}>
            {tier === 'gold' ? '🏆' : tier === 'silver' ? '🥈' : '⭐'}
          </Text>
          <Text style={styles.headerTitle}>
            {tier === 'gold'
              ? 'Gold Verified'
              : tier === 'silver'
              ? 'Silver Verified'
              : 'Not Verified'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {tier === 'gold'
              ? 'Full verification complete'
              : tier === 'silver'
              ? 'Phone & Email verified'
              : 'Start verification to unlock benefits'}
          </Text>
        </LinearGradient>

        {/* Silver Tier Section */}
        <View style={styles.section}>
          <View style={styles.tierHeader}>
            <Text style={styles.tierBadge}>🥈</Text>
            <Text style={styles.tierTitle}>Silver Tier</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.checklistItem}>
              <Text
                style={[
                  styles.checkIcon,
                  preferences.phoneVerified && styles.checkIconComplete,
                ]}
              >
                {preferences.phoneVerified ? '✓' : '○'}
              </Text>
              <View style={styles.checkContent}>
                <Text style={styles.checkLabel}>Phone Verified</Text>
                {!preferences.phoneVerified && (
                  <Text style={styles.checkHint}>
                    Verify your phone number to unlock Silver tier
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.checklistItem}>
              <Text
                style={[
                  styles.checkIcon,
                  preferences.emailVerified && styles.checkIconComplete,
                ]}
              >
                {preferences.emailVerified ? '✓' : '○'}
              </Text>
              <View style={styles.checkContent}>
                <Text style={styles.checkLabel}>Email Verified</Text>
                {!preferences.emailVerified && (
                  <Text style={styles.checkHint}>
                    Verify your email address
                  </Text>
                )}
              </View>
            </View>

            {tier === 'none' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => showInfo('Email verification coming soon!')}
              >
                <Text style={styles.actionButtonText}>Start Verification</Text>
              </TouchableOpacity>
            )}

            {tier === 'silver' && (
              <View style={styles.completeBadge}>
                <Text style={styles.completeBadgeText}>✓ Silver Tier Unlocked</Text>
              </View>
            )}
          </View>

          {/* Silver Benefits */}
          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>Silver Benefits</Text>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Trusted member badge on profile</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Access to verified-only events</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Priority in friend requests</Text>
            </View>
          </View>
        </View>

        {/* Gold Tier Section */}
        <View style={styles.section}>
          <View style={styles.tierHeader}>
            <Text style={styles.tierBadge}>🏆</Text>
            <Text style={styles.tierTitle}>Gold Tier</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.checklistItem}>
              <Text
                style={[
                  styles.checkIcon,
                  tier === 'gold' && styles.checkIconComplete,
                ]}
              >
                {tier === 'gold' ? '✓' : '○'}
              </Text>
              <View style={styles.checkContent}>
                <Text style={styles.checkLabel}>Government ID Verification</Text>
                {tier !== 'gold' && (
                  <Text style={styles.checkHint}>
                    Upload a valid government-issued ID
                  </Text>
                )}
              </View>
            </View>

            {tier === 'silver' && preferences.idVerificationStatus === 'none' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleUploadID}
              >
                <Text style={styles.actionButtonText}>Upload Government ID</Text>
              </TouchableOpacity>
            )}

            {preferences.idVerificationStatus === 'pending' && (
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>⏳ Under Review</Text>
                <Text style={styles.pendingBadgeSubtext}>
                  We'll review your ID within 24-48 hours
                </Text>
              </View>
            )}

            {tier === 'gold' && (
              <View style={styles.completeBadge}>
                <Text style={styles.completeBadgeText}>✓ Gold Tier Unlocked</Text>
              </View>
            )}

            {tier === 'none' && (
              <View style={styles.lockedBadge}>
                <Text style={styles.lockedBadgeText}>
                  🔒 Complete Silver tier first
                </Text>
              </View>
            )}
          </View>

          {/* Gold Benefits */}
          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>Gold Benefits</Text>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>All Silver benefits</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Gold verification badge</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Featured in discover section</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Access to premium events</Text>
            </View>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitIcon}>✓</Text>
              <Text style={styles.benefitText}>Enhanced safety & trust</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.xl,
    alignItems: 'center',
    borderBottomLeftRadius: BORDER_RADIUS.lg,
    borderBottomRightRadius: BORDER_RADIUS.lg,
  },
  headerBadge: {
    fontSize: 60,
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  tierBadge: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  tierTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  checklistItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  checkIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
    color: COLORS.border,
    fontWeight: 'bold',
  },
  checkIconComplete: {
    color: COLORS.success,
  },
  checkContent: {
    flex: 1,
  },
  checkLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  checkHint: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  completeBadge: {
    backgroundColor: COLORS.success,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  completeBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  pendingBadge: {
    backgroundColor: '#FFA500',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  pendingBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  pendingBadgeSubtext: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.9,
  },
  lockedBadge: {
    backgroundColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  lockedBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  benefitsCard: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  benefitIcon: {
    fontSize: 16,
    color: COLORS.success,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  bottomPadding: {
    height: SPACING.xl,
  },
});
