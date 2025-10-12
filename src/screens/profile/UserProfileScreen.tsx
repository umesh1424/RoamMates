import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { UserProfileScreenProps, SCREEN_NAMES } from '../../lib/types/navigation';
import { COLORS, VIBE_TAGS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import Chip from '../../components/Chip';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ReportModal from '../../components/ReportModal';
import UserReviewsSection from '../../components/UserReviewsSection';
import {
  getExtendedUserProfile,
  ExtendedUserProfile,
  blockUser,
  reportUser,
  isUserBlocked,
} from '../../lib/firebase/userProfile';
import {
  sendFriendRequest,
  removeFriend,
  acceptFriendRequest,
  cancelFriendRequest,
} from '../../lib/firebase/friends';

const { width } = Dimensions.get('window');
const COVER_HEIGHT = 200;
const AVATAR_SIZE = 100;

type ReportReason =
  | 'spam'
  | 'inappropriate'
  | 'harassment'
  | 'fake_profile'
  | 'other';

export default function UserProfileScreen({ route, navigation }: UserProfileScreenProps) {
  const { userId } = route.params;
  const { user: currentUser } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [profile, setProfile] = useState<ExtendedUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBlocked, setIsBlocked] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Action loading states
  const [sendingRequest, setSendingRequest] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [reporting, setReporting] = useState(false);

  // Check if viewing own profile
  const isOwnProfile = currentUser?.uid === userId;

  // Load profile data
  useEffect(() => {
    loadProfile();
  }, [userId, currentUser]);

  const loadProfile = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);

      // Check if user is blocked
      const blocked = await isUserBlocked(currentUser.uid, userId);
      setIsBlocked(blocked);

      if (blocked) {
        setLoading(false);
        return;
      }

      // Get extended profile
      const profileData = await getExtendedUserProfile(userId, currentUser.uid);
      setProfile(profileData);
    } catch (error: any) {
      console.error('Error loading profile:', error);
      showError(error.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // Handle send friend request
  const handleSendRequest = async () => {
    if (!currentUser || !profile) return;

    try {
      setSendingRequest(true);
      await sendFriendRequest(currentUser.uid, userId);
      showSuccess('Friend request sent!');

      // Reload profile to update relationship status
      await loadProfile();
    } catch (error: any) {
      console.error('Error sending friend request:', error);
      showError(error.message || 'Failed to send friend request');
    } finally {
      setSendingRequest(false);
    }
  };

  // Handle accept friend request
  const handleAcceptRequest = async () => {
    if (!currentUser || !profile) return;

    try {
      setAccepting(true);
      // This would require getting the request ID - for now show info
      showInfo('Accept request from Friend Requests screen');
    } catch (error: any) {
      console.error('Error accepting request:', error);
      showError(error.message || 'Failed to accept request');
    } finally {
      setAccepting(false);
    }
  };

  // Handle cancel/remove friend
  const handleRemoveFriend = async () => {
    if (!currentUser || !profile) return;

    Alert.alert(
      'Remove Friend',
      `Are you sure you want to remove ${profile.name} from your friends?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setRemoving(true);
              await removeFriend(currentUser.uid, userId);
              showSuccess('Friend removed');
              await loadProfile();
            } catch (error: any) {
              console.error('Error removing friend:', error);
              showError(error.message || 'Failed to remove friend');
            } finally {
              setRemoving(false);
            }
          },
        },
      ]
    );
  };

  // Handle message
  const handleMessage = async () => {
    if (!currentUser || !profile) return;

    try {
      const { createOrGetDMChat } = await import('../../lib/firebase/messages');
      const chatId = await createOrGetDMChat(currentUser.uid, userId);

      // @ts-ignore - Navigation will be added
      navigation.navigate('Chat', {
        chatId,
        otherUserId: userId,
        otherUserName: profile.name,
      });
    } catch (error: any) {
      console.error('Error starting chat:', error);
      showError(error.message || 'Failed to start chat');
    }
  };

  // Handle block user
  const handleBlock = async () => {
    if (!currentUser || !profile) return;

    Alert.alert(
      'Block User',
      `Are you sure you want to block ${profile.name}? You won't see their posts or receive messages from them.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              setBlocking(true);
              await blockUser(currentUser.uid, userId);
              showSuccess('User blocked');
              setShowMenu(false);
              navigation.goBack();
            } catch (error: any) {
              console.error('Error blocking user:', error);
              showError(error.message || 'Failed to block user');
            } finally {
              setBlocking(false);
            }
          },
        },
      ]
    );
  };

  // Handle report modal close
  const handleReportClose = () => {
    setShowReportModal(false);
    setShowMenu(false);
  };

  // Handle view plan details
  const handleViewPlan = (planId: string) => {
    navigation.navigate(SCREEN_NAMES.PLAN_DETAILS, { planId });
  };

  // Format date
  const formatJoinedDate = (timestamp: any) => {
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Get vibe details
  const getVibeDetails = (vibeId: string) => {
    return VIBE_TAGS.find((v) => v.id === vibeId);
  };

  // Format activity timestamp
  const formatActivityTime = (timestamp: any) => {
    const now = Date.now();
    const then = timestamp.toMillis();
    const diff = now - then;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 7) {
      return timestamp.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    if (days > 0) return `${days}d ago`;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours > 0) return `${hours}h ago`;

    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes > 0) return `${minutes}m ago`;

    return 'Just now';
  };

  // Render action buttons based on relationship status
  const renderActionButtons = () => {
    if (isOwnProfile) {
      return (
        <View style={styles.actionsContainer}>
          <Button
            title="Edit Profile"
            onPress={() => navigation.navigate(SCREEN_NAMES.PROFILE_TAB, {
              screen: SCREEN_NAMES.EDIT_PROFILE,
            })}
            variant="primary"
            size="medium"
            style={styles.actionButton}
          />
        </View>
      );
    }

    if (!profile) return null;

    switch (profile.relationshipStatus) {
      case 'friends':
        return (
          <View style={styles.actionsContainer}>
            <Button
              title="Message"
              onPress={handleMessage}
              variant="primary"
              size="medium"
              icon="💬"
              style={styles.actionButton}
            />
            <Button
              title="Remove Friend"
              onPress={handleRemoveFriend}
              variant="outline"
              size="medium"
              loading={removing}
              style={styles.actionButton}
            />
          </View>
        );

      case 'pending_sent':
        return (
          <View style={styles.actionsContainer}>
            <Button
              title="Request Pending"
              onPress={() => showInfo('Friend request pending')}
              variant="secondary"
              size="medium"
              disabled
              style={styles.actionButton}
            />
          </View>
        );

      case 'pending_received':
        return (
          <View style={styles.actionsContainer}>
            <Button
              title="Accept Request"
              onPress={handleAcceptRequest}
              variant="primary"
              size="medium"
              loading={accepting}
              style={styles.actionButton}
            />
            <Button
              title="View Requests"
              onPress={() => navigation.navigate(SCREEN_NAMES.PROFILE_TAB, {
                screen: SCREEN_NAMES.FRIEND_REQUESTS,
              })}
              variant="outline"
              size="medium"
              style={styles.actionButton}
            />
          </View>
        );

      case 'none':
      default:
        return (
          <View style={styles.actionsContainer}>
            <Button
              title="Add Friend"
              onPress={handleSendRequest}
              variant="primary"
              size="medium"
              loading={sendingRequest}
              style={styles.actionButton}
            />
            <Button
              title="Message"
              onPress={handleMessage}
              variant="outline"
              size="medium"
              icon="💬"
              style={styles.actionButton}
            />
          </View>
        );
    }
  };

  // Loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  // Blocked state
  if (isBlocked) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        </View>
        <EmptyState
          icon="🚫"
          title="User Blocked"
          description="You have blocked this user or they have blocked you."
        />
      </View>
    );
  }

  // Not found state
  if (!profile) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        </View>
        <EmptyState
          icon="👤"
          title="User Not Found"
          description="This user may have deleted their account or the profile doesn't exist."
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with back button and menu */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        {!isOwnProfile && (
          <TouchableOpacity onPress={() => setShowMenu(true)} style={styles.menuButton}>
            <Text style={styles.menuIcon}>⋮</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Photo with Gradient */}
        <View style={styles.coverContainer}>
          {profile.coverImageUrl ? (
            <View style={styles.coverPlaceholder} />
          ) : (
            <LinearGradient
              colors={[COLORS.primary, COLORS.secondary || '#9333EA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.coverGradient}
            />
          )}
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <Avatar
            name={profile.name}
            source={profile.profileImageUrl ? { uri: profile.profileImageUrl } : undefined}
            size="xlarge"
          />
        </View>

        {/* Profile Info */}
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.name}</Text>
            {profile.isVerified && <Text style={styles.verifiedBadge}>✓</Text>}
          </View>

          {profile.statusMessage && (
            <Text style={styles.statusMessage}>"{profile.statusMessage}"</Text>
          )}

          {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

          {/* Vibe Tags */}
          {profile.vibes && profile.vibes.length > 0 && (
            <View style={styles.vibesContainer}>
              {profile.vibes.map((vibeId) => {
                const vibe = getVibeDetails(vibeId);
                if (!vibe) return null;

                return (
                  <Chip
                    key={vibeId}
                    label={vibe.label}
                    leftIcon={<Text>{vibe.icon}</Text>}
                    size="small"
                  />
                );
              })}
            </View>
          )}

          {/* Current Plan */}
          {profile.currentPlan && (
            <TouchableOpacity
              style={styles.currentPlanContainer}
              onPress={() => handleViewPlan(profile.currentPlan!.id)}
            >
              <Text style={styles.currentPlanLabel}>📍 Currently Going To:</Text>
              <Text style={styles.currentPlanTitle}>{profile.currentPlan.title}</Text>
              <Text style={styles.currentPlanVenue}>{profile.currentPlan.venue.name}</Text>
            </TouchableOpacity>
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.friendsCount}</Text>
              <Text style={styles.statLabel}>Friends</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.eventsAttended}</Text>
              <Text style={styles.statLabel}>Events Attended</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.eventsHosted}</Text>
              <Text style={styles.statLabel}>Events Hosted</Text>
            </View>
          </View>

          <Text style={styles.joinedDate}>
            Joined {formatJoinedDate(profile.stats.joinedDate)}
          </Text>
        </View>

        {/* Action Buttons */}
        {renderActionButtons()}

        {/* Mutual Friends */}
        {profile.mutualFriends && profile.mutualFriends.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Mutual Friends ({profile.mutualFriends.length})
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mutualFriendsContainer}
            >
              {profile.mutualFriends.map((friend) => (
                <TouchableOpacity
                  key={friend.id}
                  style={styles.mutualFriendItem}
                  onPress={() => navigation.push(SCREEN_NAMES.USER_PROFILE, { userId: friend.id })}
                >
                  <Avatar
                    name={friend.name}
                    source={friend.profileImageUrl ? { uri: friend.profileImageUrl } : undefined}
                    size="medium"
                  />
                  <Text style={styles.mutualFriendName} numberOfLines={1}>
                    {friend.name.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Reviews Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          <UserReviewsSection userId={userId} />
        </View>

        {/* Recent Activity */}
        {profile.recentActivity && profile.recentActivity.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            {profile.recentActivity.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Text style={styles.activityIconText}>
                    {activity.type === 'post'
                      ? '📝'
                      : activity.type === 'plan_rsvp'
                      ? '✓'
                      : '🎉'}
                  </Text>
                </View>
                <View style={styles.activityContent}>
                  {activity.type === 'post' && (
                    <>
                      <Text style={styles.activityTitle}>Posted</Text>
                      <Text style={styles.activityText} numberOfLines={2}>
                        {activity.content}
                      </Text>
                    </>
                  )}
                  {activity.type === 'plan_rsvp' && (
                    <>
                      <Text style={styles.activityTitle}>RSVPed to</Text>
                      <Text style={styles.activityText}>{activity.planTitle}</Text>
                    </>
                  )}
                  {activity.type === 'plan_created' && (
                    <>
                      <Text style={styles.activityTitle}>Created event</Text>
                      <Text style={styles.activityText}>{activity.planTitle}</Text>
                    </>
                  )}
                  <Text style={styles.activityTime}>{formatActivityTime(activity.timestamp)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Three-Dot Menu Modal */}
      <Modal
        visible={showMenu}
        animationType="fade"
        transparent
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuModal}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                setShowReportModal(true);
              }}
            >
              <Text style={styles.menuItemIcon}>🚩</Text>
              <Text style={styles.menuItemText}>Report User</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDanger]}
              onPress={handleBlock}
              disabled={blocking}
            >
              <Text style={styles.menuItemIcon}>🚫</Text>
              <Text style={[styles.menuItemText, styles.menuItemDangerText]}>
                {blocking ? 'Blocking...' : 'Block User'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => setShowMenu(false)}>
              <Text style={styles.menuItemText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Report Modal */}
      {profile && (
        <ReportModal
          visible={showReportModal}
          onClose={handleReportClose}
          reportedUserId={userId}
          reportedUserName={profile.name}
          context={{
            type: 'user',
            id: userId,
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.white,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: '700',
  },
  coverContainer: {
    height: COVER_HEIGHT,
    width: '100%',
  },
  coverPlaceholder: {
    flex: 1,
    backgroundColor: COLORS.border,
  },
  coverGradient: {
    flex: 1,
  },
  avatarContainer: {
    alignItems: 'center',
    marginTop: -AVATAR_SIZE / 2,
    marginBottom: 16,
  },
  profileInfo: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  verifiedBadge: {
    marginLeft: 6,
    fontSize: 20,
    color: COLORS.primary,
  },
  statusMessage: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginBottom: 8,
    textAlign: 'center',
  },
  bio: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 16,
    textAlign: 'center',
  },
  vibesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  currentPlanContainer: {
    width: '100%',
    backgroundColor: COLORS.primary + '10',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  currentPlanLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  currentPlanTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  currentPlanVenue: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  joinedDate: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  mutualFriendsContainer: {
    gap: 16,
  },
  mutualFriendItem: {
    alignItems: 'center',
    width: 70,
  },
  mutualFriendName: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
    textAlign: 'center',
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityIconText: {
    fontSize: 20,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  activityText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  menuModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemDanger: {
    backgroundColor: '#FEE2E2',
  },
  menuItemIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  menuItemDangerText: {
    color: '#DC2626',
  },
  reportModal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  reportSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 20,
  },
  reportReasonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reportReasonItemActive: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
  },
  reportReasonText: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  checkmark: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '700',
  },
  reportActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  reportActionButton: {
    flex: 1,
  },
});
