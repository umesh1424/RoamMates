/**
 * SettingsScreen
 *
 * Main settings hub with grouped lists (iOS style)
 * - Account settings
 * - Preferences
 * - Privacy & Safety
 * - Support
 * - About
 * - Logout
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../contexts/ToastContext';
import { getUserProfile } from '../lib/firebase/users';
import { getUserPreferences, updateUserPreferences } from '../lib/firebase/preferences';
import type { UserPublic } from '../lib/types';
import type { UserPreferences } from '../lib/firebase/preferences';

interface SettingsScreenProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { user, logout } = useAuth();
  const { showSuccess, showError } = useToast();

  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [userProfile, userPrefs] = await Promise.all([
        getUserProfile(user.uid),
        getUserPreferences(user.uid),
      ]);
      setProfile(userProfile);
      setPreferences(userPrefs);
    } catch (error) {
      console.error('Error loading settings:', error);
      showError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key: keyof UserPreferences, value: boolean) => {
    if (!user) return;

    try {
      await updateUserPreferences(user.uid, { [key]: value });
      setPreferences((prev) => (prev ? { ...prev, [key]: value } : null));
      showSuccess('Settings updated');
    } catch (error) {
      showError('Failed to update settings');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              showSuccess('Logged out successfully');
            } catch (error) {
              showError('Failed to logout');
            }
          },
        },
      ]
    );
  };

  const handleReportProblem = () => {
    Alert.prompt(
      'Report a Problem',
      'Please describe the issue:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Submit',
          onPress: (text) => {
            if (text && text.trim()) {
              // TODO: Send to support system
              showSuccess('Report submitted. We\'ll look into it!');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const openExternalLink = async (url: string, title: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        showError(`Cannot open ${title}`);
      }
    } catch (error) {
      showError(`Failed to open ${title}`);
    }
  };

  if (loading || !profile || !preferences) {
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
        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ACCOUNT</Text>
          <View style={styles.group}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('Verification')}
            >
              <Text style={styles.rowIcon}>✅</Text>
              <Text style={styles.rowLabel}>Verification Status</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>
                  {preferences.phoneVerified && preferences.emailVerified
                    ? 'Verified'
                    : 'Not Verified'}
                </Text>
                <Text style={styles.rowArrow}>›</Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.row, styles.rowNoBorder]}>
              <Text style={styles.rowIcon}>📱</Text>
              <Text style={styles.rowLabel}>Phone</Text>
              <Text style={styles.rowValue}>
                {user?.phoneNumber || 'Not set'}
              </Text>
            </View>

            <View style={[styles.row, styles.rowNoBorder]}>
              <Text style={styles.rowIcon}>✉️</Text>
              <Text style={styles.rowLabel}>Email</Text>
              <Text style={styles.rowValue}>{user?.email || 'Not set'}</Text>
            </View>

            <View style={[styles.row, styles.rowNoBorder]}>
              <Text style={styles.rowIcon}>🏨</Text>
              <Text style={styles.rowLabel}>Hotel</Text>
              <Text style={styles.rowValue}>
                {profile.currentHotelId || 'Not set'}
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PREFERENCES</Text>
          <View style={styles.group}>
            <View style={styles.row}>
              <Text style={styles.rowIcon}>🔔</Text>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Switch
                value={preferences.notificationsEnabled}
                onValueChange={(value) =>
                  handleToggle('notificationsEnabled', value)
                }
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.row}>
              <Text style={styles.rowIcon}>📍</Text>
              <Text style={styles.rowLabel}>Location Services</Text>
              <Switch
                value={preferences.locationServicesEnabled}
                onValueChange={(value) =>
                  handleToggle('locationServicesEnabled', value)
                }
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={[styles.row, styles.rowNoBorder]}>
              <Text style={styles.rowIcon}>🌐</Text>
              <Text style={styles.rowLabel}>Language</Text>
              <Text style={styles.rowValue}>English</Text>
            </View>
          </View>
        </View>

        {/* Privacy & Safety */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PRIVACY & SAFETY</Text>
          <View style={styles.group}>
            <View style={styles.row}>
              <Text style={styles.rowIcon}>🔒</Text>
              <Text style={styles.rowLabel}>Private Account</Text>
              <Switch
                value={preferences.privateAccount}
                onValueChange={(value) => handleToggle('privateAccount', value)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('BlockedUsers')}
            >
              <Text style={styles.rowIcon}>🚫</Text>
              <Text style={styles.rowLabel}>Blocked Users</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>
                  {preferences.blockedUsers?.length || 0}
                </Text>
                <Text style={styles.rowArrow}>›</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('Privacy')}
            >
              <Text style={styles.rowIcon}>🛡️</Text>
              <Text style={styles.rowLabel}>Data & Privacy</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('SafetyTips')}
            >
              <Text style={styles.rowIcon}>💙</Text>
              <Text style={styles.rowLabel}>Safety Tips</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.row, styles.rowNoBorder]}
              onPress={() => navigation.navigate('ReportHistory')}
            >
              <Text style={styles.rowIcon}>📋</Text>
              <Text style={styles.rowLabel}>Report History</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Support */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SUPPORT</Text>
          <View style={styles.group}>
            <TouchableOpacity
              style={styles.row}
              onPress={() =>
                openExternalLink('https://help.marriott.com', 'Help Center')
              }
            >
              <Text style={styles.rowIcon}>❓</Text>
              <Text style={styles.rowLabel}>Help Center</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.row}
              onPress={handleReportProblem}
            >
              <Text style={styles.rowIcon}>⚠️</Text>
              <Text style={styles.rowLabel}>Report a Problem</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.row}
              onPress={() =>
                openExternalLink(
                  'https://www.marriott.com/about/terms-of-use.mi',
                  'Terms of Service'
                )
              }
            >
              <Text style={styles.rowIcon}>📄</Text>
              <Text style={styles.rowLabel}>Terms of Service</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.row, styles.rowNoBorder]}
              onPress={() =>
                openExternalLink(
                  'https://www.marriott.com/about/privacy.mi',
                  'Privacy Policy'
                )
              }
            >
              <Text style={styles.rowIcon}>🔐</Text>
              <Text style={styles.rowLabel}>Privacy Policy</Text>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABOUT</Text>
          <View style={styles.group}>
            <View style={styles.row}>
              <Text style={styles.rowIcon}>📱</Text>
              <Text style={styles.rowLabel}>App Version</Text>
              <Text style={styles.rowValue}>1.0.0</Text>
            </View>

            <View style={[styles.row, styles.rowNoBorder]}>
              <Text style={styles.rowIcon}>🎓</Text>
              <Text style={styles.rowLabel}>VT CodeFest 2025</Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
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
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '400',
  },
  rowValue: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginRight: SPACING.xs,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowArrow: {
    fontSize: 20,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginHorizontal: SPACING.lg,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  bottomPadding: {
    height: SPACING.xl,
  },
});
