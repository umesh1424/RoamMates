import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Chat,
  getChatById,
  formatTimeRemaining,
  getTimeUntilExpiration,
} from '../../lib/firebase/messages';
import { Event } from '../../lib/firebase/events';
import { PublicUserProfile } from '../../lib/firebase/friends';
import { doc, getDoc } from 'firebase/firestore';
import { firestore } from '../../lib/firebase/config';

type GroupInfoScreenRouteProp = RouteProp<
  {
    GroupInfo: {
      chatId: string;
      planId: string;
    };
  },
  'GroupInfo'
>;

export default function GroupInfoScreen() {
  const route = useRoute<GroupInfoScreenRouteProp>();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showError } = useToast();

  const { chatId, planId } = route.params;

  const [chat, setChat] = useState<Chat | null>(null);
  const [plan, setPlan] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<PublicUserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Load group chat and plan details
  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Load chat
        const chatData = await getChatById(chatId, user.uid);
        setChat(chatData);

        // Load plan from Firestore
        if (planId) {
          const planRef = doc(firestore, 'plans', planId);
          const planSnap = await getDoc(planRef);

          if (planSnap.exists()) {
            const planData = planSnap.data();
            setPlan({
              id: planSnap.id,
              type: 'plan',
              matchScore: 0,
              matchingVibes: [],
              timestamp: planData.createdAt,
              title: planData.title,
              description: planData.description,
              venue: {
                name: planData.venueName || 'Venue',
                location: planData.location || '',
              },
              startTime: planData.startTime,
              endTime: planData.endTime,
              price: planData.price || 0,
              capacity: planData.capacity || 0,
              attendees: planData.attendees || 0,
              attendeeAvatars: planData.attendeeAvatars || [],
              imageUrl: planData.imageUrl,
              bonvoyPoints: planData.bonvoyPoints || 0,
              isSponsored: planData.isSponsored || false,
              sponsoredRank: planData.sponsoredRank,
              hotelId: planData.hotelId,
              vibes: planData.vibes || [],
              creatorId: planData.creatorId,
              planType: planData.planType || 'user_created',
            });
          }
        }

        // Load all participants
        if (chatData) {
          const participantProfiles: PublicUserProfile[] = [];

          for (const participantId of chatData.participantIds) {
            try {
              const userRef = doc(firestore, 'users_public', participantId);
              const userSnap = await getDoc(userRef);

              if (userSnap.exists()) {
                const userData = userSnap.data();
                participantProfiles.push({
                  id: userSnap.id,
                  name: userData.name,
                  bio: userData.bio,
                  vibes: userData.vibes || [],
                  profileImageUrl: userData.profileImageUrl,
                  isVerified: userData.isVerified,
                  statusMessage: userData.statusMessage,
                  createdAt: userData.createdAt,
                });
              }
            } catch (err) {
              console.error('Error loading participant:', err);
            }
          }

          setParticipants(participantProfiles);
        }

        setLoading(false);
      } catch (error: any) {
        console.error('Error loading group info:', error);
        showError(error.message || 'Failed to load group info');
        setLoading(false);
      }
    };

    loadData();
  }, [chatId, planId, user]);

  // Handle view plan
  const handleViewPlan = () => {
    if (!plan) return;

    // Navigate to plan details
    // @ts-ignore
    navigation.navigate('PlanDetails', { planId: plan.id });
  };

  // Handle participant press
  const handleParticipantPress = (participant: PublicUserProfile) => {
    if (participant.id === user?.uid) {
      // Navigate to own profile
      // @ts-ignore
      navigation.navigate('ProfileTab');
    } else {
      // Navigate to user profile
      // @ts-ignore
      navigation.navigate('UserProfile', { userId: participant.id });
    }
  };

  // Render participant item
  const renderParticipant = ({ item }: { item: PublicUserProfile }) => {
    const isCurrentUser = item.id === user?.uid;
    const isCreator = item.id === chat?.creatorId;

    return (
      <TouchableOpacity
        style={styles.participantItem}
        onPress={() => handleParticipantPress(item)}
        activeOpacity={0.7}
      >
        <Avatar
          name={item.name}
          source={item.profileImageUrl ? { uri: item.profileImageUrl } : undefined}
          size="medium"
        />

        <View style={styles.participantInfo}>
          <View style={styles.participantNameRow}>
            <Text style={styles.participantName}>
              {item.name}
              {isCurrentUser && ' (You)'}
            </Text>
            {isCreator && (
              <View style={styles.creatorBadge}>
                <Text style={styles.creatorBadgeText}>Creator</Text>
              </View>
            )}
          </View>
          {item.bio && (
            <Text style={styles.participantBio} numberOfLines={1}>
              {item.bio}
            </Text>
          )}
        </View>

        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!chat) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Group not found</Text>
      </View>
    );
  }

  const timeRemaining = formatTimeRemaining(getTimeUntilExpiration(chat));

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Group Header */}
        <View style={styles.header}>
          <View style={styles.groupAvatar}>
            <Text style={styles.groupAvatarIcon}>👥</Text>
          </View>
          <Text style={styles.groupName}>{chat.groupName || 'Group Chat'}</Text>
          {chat.groupDescription && (
            <Text style={styles.groupDescription}>{chat.groupDescription}</Text>
          )}
          <Text style={styles.memberCount}>
            {participants.length} {participants.length === 1 ? 'member' : 'members'}
          </Text>
        </View>

        {/* Plan Info */}
        {plan && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Related Event</Text>
            <TouchableOpacity
              style={styles.planCard}
              onPress={handleViewPlan}
              activeOpacity={0.7}
            >
              <View style={styles.planInfo}>
                <Text style={styles.planTitle}>{plan.title}</Text>
                <Text style={styles.planSubtitle}>
                  {new Date(plan.startTime.toMillis()).toLocaleDateString()} • {plan.venue.location}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Chat Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chat Info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Expires in</Text>
            <Text style={styles.infoValue}>{timeRemaining}</Text>
          </View>
        </View>

        {/* Participants List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Participants</Text>
          <View style={styles.participantsList}>
            {participants.map((participant) => (
              <View key={participant.id}>
                {renderParticipant({ item: participant })}
              </View>
            ))}
          </View>
        </View>

        {/* Leave Group (disabled for now) */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.leaveButton, styles.leaveButtonDisabled]}
            disabled
          >
            <Text style={styles.leaveButtonText}>
              Leave Group Chat
            </Text>
            <Text style={styles.leaveButtonSubtext}>
              You can't leave while attending this event
            </Text>
          </TouchableOpacity>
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
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  groupAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  groupAvatarIcon: {
    fontSize: 40,
  },
  groupName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  groupDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 8,
  },
  memberCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  section: {
    marginTop: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
    borderRadius: 12,
  },
  planInfo: {
    flex: 1,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  planSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  chevron: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  infoValue: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  participantsList: {
    gap: 0,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  participantInfo: {
    flex: 1,
    marginLeft: 12,
  },
  participantNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  creatorBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  creatorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  participantBio: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  leaveButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  leaveButtonDisabled: {
    opacity: 0.5,
  },
  leaveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 4,
  },
  leaveButtonSubtext: {
    fontSize: 12,
    color: '#DC2626',
  },
  errorText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 40,
  },
});
