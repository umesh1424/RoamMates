import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Alert,
  Text,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { FriendsListScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../contexts/ToastContext';
import Input from '../components/Input';
import UserCard from '../components/UserCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  subscribeFriends,
  removeFriend,
  Friendship,
} from '../lib/firebase/friends';

export default function FriendsListScreen({ navigation }: FriendsListScreenProps) {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const swipeableRefs = useRef<Map<string, Swipeable>>(new Map());

  // Subscribe to friends list
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeFriends(
      user.uid,
      (updatedFriends) => {
        setFriends(updatedFriends);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error in friends listener:', error);
        showError('Failed to load friends');
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [user, showError]);

  // Filter friends by search query
  const filteredFriends = useMemo(() => {
    if (!searchQuery.trim()) return friends;

    const query = searchQuery.toLowerCase();
    return friends.filter((friendship) =>
      friendship.friend?.name.toLowerCase().includes(query)
    );
  }, [friends, searchQuery]);

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // The real-time listener will update the data
  }, []);

  // Handle message
  const handleMessage = useCallback(
    (friendId: string) => {
      // TODO: Navigate to chat screen
      showInfo('Chat feature coming soon!');
    },
    [showInfo]
  );

  // Handle remove friend
  const handleRemoveFriend = useCallback(
    (friendId: string, friendName: string) => {
      // Close any open swipeable
      swipeableRefs.current.get(friendId)?.close();

      Alert.alert(
        'Remove Friend',
        `Are you sure you want to remove ${friendName} from your friends?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: async () => {
              if (!user) return;

              try {
                await removeFriend(user.uid, friendId);
                showSuccess('Friend removed');
              } catch (error: any) {
                console.error('Error removing friend:', error);
                showError('Failed to remove friend');
              }
            },
          },
        ]
      );
    },
    [user, showSuccess, showError]
  );

  // Render swipe actions
  const renderRightActions = useCallback(
    (
      progress: Animated.AnimatedInterpolation<number>,
      dragX: Animated.AnimatedInterpolation<number>,
      friendId: string,
      friendName: string
    ) => {
      const translateX = dragX.interpolate({
        inputRange: [-160, 0],
        outputRange: [0, 160],
        extrapolate: 'clamp',
      });

      return (
        <Animated.View
          style={[
            styles.swipeActions,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          <TouchableOpacity
            style={[styles.swipeAction, styles.messageAction]}
            onPress={() => {
              swipeableRefs.current.get(friendId)?.close();
              handleMessage(friendId);
            }}
          >
            <Text style={styles.swipeActionText}>💬</Text>
            <Text style={styles.swipeActionLabel}>Message</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.swipeAction, styles.removeAction]}
            onPress={() => handleRemoveFriend(friendId, friendName)}
          >
            <Text style={styles.swipeActionText}>🗑️</Text>
            <Text style={styles.swipeActionLabel}>Remove</Text>
          </TouchableOpacity>
        </Animated.View>
      );
    },
    [handleMessage, handleRemoveFriend]
  );

  // Render friend card with swipe
  const renderFriendCard = useCallback(
    ({ item }: { item: Friendship }) => {
      if (!item.friend) return null;

      return (
        <Swipeable
          ref={(ref) => {
            if (ref) {
              swipeableRefs.current.set(item.friendId, ref);
            } else {
              swipeableRefs.current.delete(item.friendId);
            }
          }}
          renderRightActions={(progress, dragX) =>
            renderRightActions(progress, dragX, item.friendId, item.friend!.name)
          }
          overshootRight={false}
          friction={2}
        >
          <UserCard
            user={item.friend}
            variant="friend"
            onMessage={() => handleMessage(item.friendId)}
            onPress={() => {
              // TODO: Navigate to user profile
              showInfo('Profile view coming soon!');
            }}
          />
        </Swipeable>
      );
    },
    [renderRightActions, handleMessage, showInfo]
  );

  // Get empty state
  const renderEmptyState = () => {
    if (loading) {
      return null;
    }

    if (searchQuery.trim() && filteredFriends.length === 0) {
      return (
        <EmptyState
          icon="🔍"
          title="No Friends Found"
          description={`No friends matching "${searchQuery}"`}
        />
      );
    }

    if (friends.length === 0) {
      return (
        <EmptyState
          icon="👥"
          title="No Friends Yet"
          description="Add friends to see them here"
          actionLabel="Add Friends"
          onAction={() => navigation.navigate('AddFriends')}
        />
      );
    }

    return null;
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading friends..." />;
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      {friends.length > 0 && (
        <View style={styles.searchContainer}>
          <Input
            placeholder="Search friends..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
            containerStyle={styles.searchInput}
          />
        </View>
      )}

      {/* Friends List */}
      <FlatList
        data={filteredFriends}
        renderItem={renderFriendCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          filteredFriends.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />

      {/* Swipe Hint */}
      {friends.length > 0 && (
        <View style={styles.hintContainer}>
          <Text style={styles.hintText}>← Swipe left for actions</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInput: {
    marginBottom: 0,
  },
  searchIcon: {
    fontSize: 18,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
  },
  swipeActions: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  swipeAction: {
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginLeft: 8,
  },
  messageAction: {
    backgroundColor: COLORS.primary,
  },
  removeAction: {
    backgroundColor: '#EF4444',
  },
  swipeActionText: {
    fontSize: 24,
    marginBottom: 4,
  },
  swipeActionLabel: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  hintContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
});
