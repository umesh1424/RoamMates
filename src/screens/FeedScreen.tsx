import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { FeedScreenProps, SCREEN_NAMES } from '../lib/types/navigation';
import { COLORS, VIBE_TAGS } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../contexts/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import PersonCard from '../components/feed/PersonCard';
import PlanCard from '../components/feed/PlanCard';
import PostCard from '../components/feed/PostCard';
import Chip from '../components/Chip';
import Button from '../components/Button';
import CreatePostModal from '../components/CreatePostModal';
import {
  getFeedItems,
  refreshFeed,
  loadMoreFeedItems,
  FeedItem,
  FeedFilters,
} from '../lib/firebase/feed';
import { setGoing, subscribeToGoingPlans } from '../lib/firebase/rsvps';
import { sendFriendRequest } from '../lib/firebase/friends';
import { createPost, deletePost } from '../lib/firebase/posts';
import type { VibeTagId } from '../lib/types';

export default function FeedScreen({ navigation }: FeedScreenProps) {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();

  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Filter/sort state
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState<FeedFilters>({
    sortBy: 'relevance',
  });
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);

  // Action states
  const [sendingRequests, setSendingRequests] = useState<Set<string>>(new Set());
  const [rsvpingPlans, setRsvpingPlans] = useState<Set<string>>(new Set());

  const [goingPlans, setGoingPlans] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    return subscribeToGoingPlans(user.uid, setGoingPlans, error =>
      console.error('Could not load RSVPs:', error)
    );
  }, [user]);

  // Post creation state
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);

  // User's current hotel
  const [userHotel, setUserHotel] = useState<{ id: string; name: string; city: string } | null>(null);
  const [loadingHotel, setLoadingHotel] = useState(true);

  // Load user's current hotel from profile
  useEffect(() => {
    const loadUserHotel = async () => {
      if (!user) return;

      try {
        const { getUserProfile } = await import('../lib/firebase/users');
        const profile = await getUserProfile(user.uid);

        if (profile?.currentHotelId) {
          const { HOTELS } = await import('../lib/data/seedData');
          const hotel = HOTELS.find(h => h.id === profile.currentHotelId);
          setUserHotel({
            id: profile.currentHotelId,
            name: profile.currentHotelName || hotel?.name || 'Your hotel',
            city: profile.currentHotelCity || hotel?.city || '',
          });
        }
      } catch (error) {
        console.error('Error loading user hotel:', error);
      } finally {
        setLoadingHotel(false);
      }
    };

    loadUserHotel();
  }, [user]);

  // Load initial feed
  useEffect(() => {
    if (!loadingHotel && userHotel) {
      loadFeed();
    }
  }, [filters, loadingHotel, userHotel]);

  const loadFeed = async () => {
    if (!user || !userHotel) return;

    try {
      setLoading(true);
      const items = await getFeedItems(user.uid, userHotel.id, 20, filters);
      setFeedItems(items);
      setHasMore(items.length >= 20);
    } catch (error) {
      console.error('Error loading feed:', error);
      showError('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  // Pull to refresh
  const handleRefresh = useCallback(async () => {
    if (!user || !userHotel) return;

    try {
      setRefreshing(true);
      const items = await refreshFeed(user.uid, userHotel.id, filters);
      setFeedItems(items);
      setHasMore(items.length >= 20);
    } catch (error) {
      console.error('Error refreshing feed:', error);
      showError('Failed to refresh feed');
    } finally {
      setRefreshing(false);
    }
  }, [user, userHotel, filters, showError]);

  // Load more (infinite scroll)
  const handleLoadMore = useCallback(async () => {
    if (!user || !userHotel || loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const moreItems = await loadMoreFeedItems(user.uid, userHotel.id, feedItems, filters);

      if (moreItems.length === 0) {
        setHasMore(false);
      } else {
        setFeedItems([...feedItems, ...moreItems]);
      }
    } catch (error) {
      console.error('Error loading more:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [user, userHotel, feedItems, loadingMore, hasMore, filters]);

  // Handle add friend
  const handleAddFriend = useCallback(
    async (userId: string) => {
      if (!user) return;

      try {
        setSendingRequests((prev) => new Set(prev).add(userId));
        await sendFriendRequest(user.uid, userId);

        // Optimistically remove from feed
        setFeedItems((prev) => prev.filter((item) => item.id !== userId));

        showSuccess('Friend request sent!');
      } catch (error: any) {
        console.error('Error sending friend request:', error);
        showError(error.message || 'Failed to send friend request');
      } finally {
        setSendingRequests((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    },
    [user, showSuccess, showError]
  );

  // Handle message
  const handleMessage = useCallback(
    async (userId: string) => {
      if (!user) return;

      try {
        const { createOrGetDMChat } = await import('../lib/firebase/messages');
        const chatId = await createOrGetDMChat(user.uid, userId);

        // Get user name for navigation
        const userItem = feedItems.find(item => item.type === 'person' && item.user.id === userId);
        const otherUserName = userItem && userItem.type === 'person' ? userItem.user.name : 'User';

        navigation.navigate(SCREEN_NAMES.CHAT, {
          chatId,
          otherUserId: userId,
          otherUserName,
        });
      } catch (error: any) {
        console.error('Error starting chat:', error);
        showError(error.message || 'Failed to start chat');
      }
    },
    [user, feedItems, navigation, showError]
  );

  const handleRSVP = useCallback(
    async (planId: string) => {
      if (!user || rsvpingPlans.has(planId)) return;
      const going = !goingPlans.has(planId);
      setRsvpingPlans(previous => new Set(previous).add(planId));
      try {
        await setGoing(planId, user.uid, going, user.displayName || 'Traveler');
        showSuccess(going ? 'RSVP confirmed' : 'RSVP cancelled');
      } catch {
        showError('Could not update your RSVP');
      } finally {
        setRsvpingPlans(previous => {
          const next = new Set(previous);
          next.delete(planId);
          return next;
        });
      }
    },
    [user, goingPlans, rsvpingPlans, showSuccess, showError]
  );

  // Handle view person profile
  const handleViewProfile = useCallback(
    (userId: string) => {
      navigation.navigate(SCREEN_NAMES.USER_PROFILE, { userId });
    },
    [navigation]
  );

  // Handle view plan details
  const handleViewPlanDetails = useCallback(
    (planId: string) => {
      navigation.navigate(SCREEN_NAMES.PLAN_DETAILS, { planId });
    },
    [navigation]
  );

  // Apply filters
  const applyFilters = useCallback(() => {
    setFilters({
      ...filters,
      vibes: selectedVibes.length > 0 ? selectedVibes : undefined,
    });
    setShowFilterModal(false);
  }, [filters, selectedVibes]);

  // Reset filters
  const resetFilters = useCallback(() => {
    setSelectedVibes([]);
    setFilters({ sortBy: 'relevance' });
    setShowFilterModal(false);
  }, []);

  // Toggle vibe selection
  const toggleVibe = useCallback(
    (vibeId: string) => {
      setSelectedVibes((prev) =>
        prev.includes(vibeId) ? prev.filter((v) => v !== vibeId) : [...prev, vibeId]
      );
    },
    []
  );

  // Handle create post
  const handleCreatePost = useCallback(
    async (content: string, vibes: VibeTagId[], planId?: string) => {
      if (!user) return;

      try {
        await createPost(user.uid, { content, vibes, planId });
        showSuccess('Post created successfully!');

        // Refresh feed to show new post
        await handleRefresh();
      } catch (error: any) {
        console.error('Error creating post:', error);
        throw error; // Re-throw so modal can show error
      }
    },
    [user, showSuccess, handleRefresh]
  );

  // Handle delete post
  const handleDeletePost = useCallback(
    async (postId: string) => {
      if (!user) return;

      try {
        await deletePost(postId, user.uid);

        // Remove from feed immediately
        setFeedItems((prev) => prev.filter((item) => item.id !== postId));

        showSuccess('Post deleted');
      } catch (error: any) {
        console.error('Error deleting post:', error);
        showError(error.message || 'Failed to delete post');
      }
    },
    [user, showSuccess, showError]
  );

  // Handle report post
  const handleReportPost = useCallback(
    async (postId: string) => {
      // TODO: Implement report functionality
      showInfo('Report submitted. We\'ll review this content soon.');
    },
    [showInfo]
  );

  // Render feed item
  const renderFeedItem = useCallback(
    ({ item }: { item: FeedItem }) => {
      switch (item.type) {
        case 'person':
          return (
            <PersonCard
              item={item}
              onPress={() => handleViewProfile(item.user.id)}
              onAddFriend={() => handleAddFriend(item.user.id)}
              onMessage={() => handleMessage(item.user.id)}
              addingFriend={sendingRequests.has(item.user.id)}
            />
          );

        case 'plan':
          return (
            <PlanCard
              item={item}
              onPress={() => handleViewPlanDetails(item.id)}
              onRSVP={() => handleRSVP(item.id)}
              isRSVPed={goingPlans.has(item.id)}
              rsvping={rsvpingPlans.has(item.id)}
            />
          );

        case 'post':
          return (
            <PostCard
              item={item}
              currentUserId={user?.uid}
              onDelete={() => handleDeletePost(item.id)}
              onReport={() => handleReportPost(item.id)}
              onViewPlan={
                item.linkedPlan
                  ? () => handleViewPlanDetails(item.linkedPlan!.id)
                  : undefined
              }
            />
          );

        default:
          return null;
      }
    },
    [
      user,
      sendingRequests,
      rsvpingPlans,
      goingPlans,
      handleViewProfile,
      handleAddFriend,
      handleMessage,
      handleViewPlanDetails,
      handleRSVP,
      handleDeletePost,
      handleReportPost,
    ]
  );

  // Render loading skeleton
  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonContainer}>
      {[1, 2, 3].map((i) => (
        <View key={i} style={styles.skeletonCard}>
          <View style={styles.skeletonHeader}>
            <View style={styles.skeletonAvatar} />
            <View style={styles.skeletonText}>
              <View style={styles.skeletonLine} />
              <View style={[styles.skeletonLine, { width: '60%' }]} />
            </View>
          </View>
          <View style={[styles.skeletonLine, { width: '100%', height: 100 }]} />
        </View>
      ))}
    </View>
  );

  // Render footer (loading more indicator)
  const renderFooter = () => {
    if (!loadingMore) return null;

    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.footerText}>Loading more...</Text>
      </View>
    );
  };

  // Render empty state
  const renderEmpty = () => {
    if (loading) return null;

    return (
      <EmptyState
        icon="🔍"
        title="No Matches Yet"
        description="We couldn't find anyone nearby with matching vibes. Check back soon!"
        actionLabel="Refresh"
        onAction={handleRefresh}
      />
    );
  };

  if (loading) {
    return renderLoadingSkeleton();
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>RoamMates</Text>
          <Text style={styles.hotelName}>
            📍 {userHotel ? [userHotel.name, userHotel.city].filter(Boolean).join(', ') : 'Select a hotel'}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.createPostButton}
            onPress={() => setShowCreatePostModal(true)}
          >
            <Text style={styles.createPostIcon}>+</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Text style={styles.filterIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Feed List */}
      <FlatList
        data={feedItems}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          feedItems.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={5}
      />

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters & Sort</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Sort Options */}
            <Text style={styles.sectionTitle}>Sort By</Text>
            <View style={styles.sortOptions}>
              {(['relevance', 'recent', 'popular'] as const).map((sort) => (
                <TouchableOpacity
                  key={sort}
                  style={[
                    styles.sortButton,
                    filters.sortBy === sort && styles.sortButtonActive,
                  ]}
                  onPress={() => setFilters({ ...filters, sortBy: sort })}
                >
                  <Text
                    style={[
                      styles.sortButtonText,
                      filters.sortBy === sort && styles.sortButtonTextActive,
                    ]}
                  >
                    {sort.charAt(0).toUpperCase() + sort.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Vibe Filters */}
            <Text style={styles.sectionTitle}>Filter by Vibes</Text>
            <View style={styles.vibesGrid}>
              {VIBE_TAGS.map((vibe) => (
                <TouchableOpacity
                  key={vibe.id}
                  style={[
                    styles.vibeOption,
                    selectedVibes.includes(vibe.id) && styles.vibeOptionActive,
                  ]}
                  onPress={() => toggleVibe(vibe.id)}
                >
                  <Text style={styles.vibeIcon}>{vibe.icon}</Text>
                  <Text style={styles.vibeLabel}>{vibe.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              <Button
                title="Reset"
                onPress={resetFilters}
                variant="outline"
                size="small"
                style={styles.modalActionButton}
              />
              <Button
                title="Apply"
                onPress={applyFilters}
                variant="primary"
                size="small"
                style={styles.modalActionButton}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Post Modal */}
      <CreatePostModal
        visible={showCreatePostModal}
        onClose={() => setShowCreatePostModal(false)}
        onSubmit={handleCreatePost}
        availablePlans={[]} // TODO: Pass user's upcoming plans
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  hotelName: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  createPostButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createPostIcon: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: 'bold',
    lineHeight: 26,
  },
  filterButton: {
    padding: 8,
  },
  filterIcon: {
    fontSize: 24,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 8,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  skeletonContainer: {
    padding: 16,
  },
  skeletonCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  skeletonHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  skeletonAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
  },
  skeletonText: {
    flex: 1,
    marginLeft: 12,
  },
  skeletonLine: {
    height: 12,
    backgroundColor: COLORS.background,
    borderRadius: 6,
    marginBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalClose: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 12,
    marginTop: 8,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  sortButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  sortButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  sortButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  sortButtonTextActive: {
    color: COLORS.white,
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  vibeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  vibeOptionActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  vibeIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  vibeLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  modalActionButton: {
    flex: 1,
  },
});
