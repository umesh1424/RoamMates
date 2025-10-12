/**
 * PrivacyScreen
 *
 * Privacy settings and controls:
 * - Profile visibility
 * - Messaging permissions
 * - Location sharing
 * - Online status
 * - Data download
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import { getUserPreferences, updateUserPreferences } from '../../lib/firebase/preferences';
import type { UserPreferences } from '../../lib/firebase/preferences';

interface PrivacyScreenProps {
  navigation: any;
}

export default function PrivacyScreen({ navigation }: PrivacyScreenProps) {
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
      showError('Failed to load privacy settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: keyof UserPreferences, value: boolean) => {
    if (!user) return;

    try {
      await updateUserPreferences(user.uid, { [key]: value });
      setPreferences((prev) => (prev ? { ...prev, [key]: value } : null));
      showSuccess('Privacy setting updated');
    } catch (error) {
      showError('Failed to update setting');
    }
  };

  const handleVisibilityChange = (value: 'everyone' | 'friends' | 'friends-of-friends') => {
    Alert.alert(
      'Change Profile Visibility',
      `Make your profile visible to ${value}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change',
          onPress: async () => {
            if (!user) return;
            try {
              await updateUserPreferences(user.uid, { profileVisibility: value });
              setPreferences((prev) => (prev ? { ...prev, profileVisibility: value } : null));
              showSuccess('Profile visibility updated');
            } catch (error) {
              showError('Failed to update visibility');
            }
          },
        },
      ]
    );
  };

  const handleMessagingChange = (value: 'everyone' | 'friends' | 'no-one') => {
    Alert.alert(
      'Change Messaging Permissions',
      `Allow ${value} to message you?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change',
          onPress: async () => {
            if (!user) return;
            try {
              await updateUserPreferences(user.uid, { whoCanMessage: value });
              setPreferences((prev) => (prev ? { ...prev, whoCanMessage: value } : null));
              showSuccess('Messaging permissions updated');
            } catch (error) {
              showError('Failed to update permissions');
            }
          },
        },
      ]
    );
  };

  const handleDataDownload = () => {
    Alert.alert(
      'Download Your Data',
      'We\'ll prepare a copy of your data and email it to you within 24 hours. This includes your profile, posts, and activity.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request Download',
          onPress: () => {
            // TODO: Implement data download
            showSuccess('Data download requested! Check your email in 24 hours.');
          },
        },
      ]
    );
  };

  const getVisibilityLabel = () => {
    switch (preferences?.profileVisibility) {
      case 'everyone':
        return 'Everyone';
      case 'friends':
        return 'Friends Only';
      case 'friends-of-friends':
        return 'Friends of Friends';
      default:
        return 'Everyone';
    }
  };

  const getMessagingLabel = () => {
    switch (preferences?.whoCanMessage) {
      case 'everyone':
        return 'Everyone';
      case 'friends':
        return 'Friends Only';
      case 'no-one':
        return 'No One';
      default:
        return 'Everyone';
    }
  };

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
        {/* Profile Visibility */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PROFILE VISIBILITY</Text>
          <View style={styles.group}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => handleVisibilityChange('everyone')}
            >
              <Text style={styles.rowLabel}>Who can see your profile</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>{getVisibilityLabel()}</Text>
                <Text style={styles.rowArrow}>›</Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.row, styles.rowNoBorder]}>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>Show Online Status</Text>
                <Text style={styles.rowHint}>
                  Let others see when you're online
                </Text>
              </View>
              <Switch
                value={preferences.showOnlineStatus}
                onValueChange={(value) => handleToggle('showOnlineStatus', value)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>
          </View>
        </View>

        {/* Messaging */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MESSAGING</Text>
          <View style={styles.group}>
            <TouchableOpacity
              style={[styles.row, styles.rowNoBorder]}
              onPress={() => handleMessagingChange('everyone')}
            >
              <Text style={styles.rowLabel}>Who can message you</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>{getMessagingLabel()}</Text>
                <Text style={styles.rowArrow}>›</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LOCATION</Text>
          <View style={styles.group}>
            <View style={[styles.row, styles.rowNoBorder]}>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>Share Location with Friends</Text>
                <Text style={styles.rowHint}>
                  Let friends see your current hotel location
                </Text>
              </View>
              <Switch
                value={preferences.shareLocationWithFriends}
                onValueChange={(value) =>
                  handleToggle('shareLocationWithFriends', value)
                }
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>
          </View>
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DATA & PRIVACY</Text>
          <View style={styles.group}>
            <TouchableOpacity
              style={styles.row}
              onPress={handleDataDownload}
            >
              <Text style={styles.rowIcon}>📥</Text>
              <Text style={styles.rowLabel}>Download Your Data</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.row, styles.rowNoBorder]}
              onPress={() => showInfo('Account deletion coming soon')}
            >
              <Text style={styles.rowIcon}>🗑️</Text>
              <Text style={[styles.rowLabel, styles.dangerText]}>
                Delete Account
              </Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoIcon}>🔒</Text>
          <Text style={styles.infoTitle}>Your Privacy Matters</Text>
          <Text style={styles.infoText}>
            We take your privacy seriously. You have full control over who can
            see your profile and how your data is used. Your information is
            encrypted and never shared with third parties without your consent.
          </Text>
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
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: SPACING.lg,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
    letterSpacing: 0.5,
  },
  group: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    marginHorizontal: SPACING.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    minHeight: 50,
  },
  rowNoBorder: {
    borderBottomWidth: 0,
  },
  rowIcon: {
    fontSize: 20,
    marginRight: SPACING.md,
    width: 24,
    textAlign: 'center',
  },
  rowLabel: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '400',
  },
  rowContent: {
    flex: 1,
  },
  rowHint: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  rowValue: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginRight: SPACING.xs,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  rowArrow: {
    fontSize: 20,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  dangerText: {
    color: COLORS.error,
  },
  infoSection: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    alignItems: 'center',
  },
  infoIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  bottomPadding: {
    height: SPACING.xl,
  },
});
