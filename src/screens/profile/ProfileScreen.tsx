/**
 * ProfileScreen
 *
 * Comprehensive user profile with:
 * - Header with avatar and edit button
 * - Stats (friends, events, points)
 * - Marriott Bonvoy card
 * - Vibe tags
 * - Activity sections
 * - Settings
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, BORDER_RADIUS, VIBE_TAGS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import Chip from '../../components/Chip';
import BonvoyCard from '../../components/BonvoyCard';
import { getUserProfile } from '../../lib/firebase/users';
import type { UserPublic } from '../../lib/types';

interface ProfileScreenProps {
  navigation: any;
}

export default function ProfileScreen({ navigation }: ProfileScreenProps) {
  const { user, logout } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user profile
  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const userProfile = await getUserProfile(user.uid);
      setProfile(userProfile);
    } catch (error) {
      console.error('Error loading profile:', error);
      showError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile');
  };

  const handleEditPhoto = () => {
    showInfo('Photo upload coming soon!');
  };

  const handleLogout = async () => {
    try {
      await logout();
      showSuccess('Logged out successfully');
    } catch (error) {
      showError('Failed to logout');
    }
  };

  if (loading || !profile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Gradient */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <Avatar
                name={profile.displayName}
                source={
                  profile.profileImageUrl
                    ? { uri: profile.profileImageUrl }
                    : undefined
                }
                size="xlarge"
              />
              <TouchableOpacity
                style={styles.editPhotoButton}
                onPress={handleEditPhoto}
              >
                <Text style={styles.editPhotoIcon}>📷</Text>
              </TouchableOpacity>
            </View>

            {/* Name and Status */}
            <Text style={styles.name}>{profile.displayName}</Text>
            {profile.bio && <Text style={styles.status}>{profile.bio}</Text>}

            {/* Edit Button */}
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEditProfile}
            >
              <Text style={styles.editButtonIcon}>✏️</Text>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.totalFriends || 0}</Text>
              <Text style={styles.statLabel}>Friends</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.totalPlans || 0}</Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.bonvoyPoints || 0}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
          </View>

          {/* Marriott Bonvoy Card */}
          <View style={styles.section}>
            <BonvoyCard
              memberName={profile.displayName}
              memberNumber={profile.marriottBonvoyNumber || '123456789'}
              tierLevel="Gold Elite"
              points={profile.bonvoyPoints || 0}
              nightsStayed={12}
              onViewAccount={() => showInfo('Bonvoy account view coming soon!')}
            />
          </View>

          {/* Vibe Tags */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Interests</Text>
              <TouchableOpacity onPress={handleEditProfile}>
                <Text style={styles.editLink}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.vibesContainer}>
              {profile.vibes.map((vibeId) => {
                const vibe = VIBE_TAGS.find((v) => v.id === vibeId);
                return vibe ? (
                  <Chip
                    key={vibeId}
                    label={vibe.label}
                    icon={vibe.icon}
                    selected={true}
                    size="medium"
                    style={styles.vibeChip}
                  />
                ) : null;
              })}
            </View>
          </View>

          {/* Going To */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Going To</Text>
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📅</Text>
              <Text style={styles.emptyStateText}>Not going anywhere yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Browse events to find something fun!
              </Text>
            </View>
          </View>

          {/* Activity Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Activity</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Bookings coming soon!')}
            >
              <Text style={styles.menuIcon}>🏨</Text>
              <Text style={styles.menuLabel}>My Bookings</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Posts coming soon!')}
            >
              <Text style={styles.menuIcon}>📝</Text>
              <Text style={styles.menuLabel}>My Posts</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Saved plans coming soon!')}
            >
              <Text style={styles.menuIcon}>⭐</Text>
              <Text style={styles.menuLabel}>Saved Plans</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Friends Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Friends</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Friends list coming soon!')}
            >
              <Text style={styles.menuIcon}>👥</Text>
              <Text style={styles.menuLabel}>My Friends</Text>
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>{profile.totalFriends || 0}</Text>
              </View>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Friend requests coming soon!')}
            >
              <Text style={styles.menuIcon}>📬</Text>
              <Text style={styles.menuLabel}>Friend Requests</Text>
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>0</Text>
              </View>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Add friends coming soon!')}
            >
              <Text style={styles.menuIcon}>➕</Text>
              <Text style={styles.menuLabel}>Add Friends</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Settings Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Notifications settings coming soon!')}
            >
              <Text style={styles.menuIcon}>🔔</Text>
              <Text style={styles.menuLabel}>Notifications</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Location settings coming soon!')}
            >
              <Text style={styles.menuIcon}>📍</Text>
              <Text style={styles.menuLabel}>Location Services</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Privacy settings coming soon!')}
            >
              <Text style={styles.menuIcon}>🔒</Text>
              <Text style={styles.menuLabel}>Privacy & Safety</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Verification coming soon!')}
            >
              <Text style={styles.menuIcon}>✅</Text>
              <Text style={styles.menuLabel}>Verification</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('Help coming soon!')}
            >
              <Text style={styles.menuIcon}>❓</Text>
              <Text style={styles.menuLabel}>Help & Support</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => showInfo('About coming soon!')}
            >
              <Text style={styles.menuIcon}>ℹ️</Text>
              <Text style={styles.menuLabel}>About</Text>
              <Text style={styles.menuArrow}>→</Text>
            </TouchableOpacity>
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          {/* Version */}
          <Text style={styles.version}>Version 1.0.0</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  editPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  editPhotoIcon: {
    fontSize: 18,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  status: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: SPACING.md,
    textAlign: 'center',
    paddingHorizontal: SPACING.xl,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  editButtonIcon: {
    fontSize: 16,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  content: {
    padding: SPACING.lg,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.md,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  editLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  vibesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  vibeChip: {
    marginBottom: 0,
  },
  emptyState: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  menuBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xs,
    marginRight: SPACING.sm,
  },
  menuBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  menuArrow: {
    fontSize: 18,
    color: COLORS.textSecondary,
  },
  logoutButton: {
    backgroundColor: COLORS.error,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  version: {
    fontSize: 12,
    color: COLORS.textTertiary,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
});
