import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import {
  Chat,
  getUserChats,
  subscribeToUserChats,
  deleteChat,
  formatTimeRemaining,
  getTimeUntilExpiration,
} from '../../lib/firebase/messages';

export default function ChatsListScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingChatIds, setDeletingChatIds] = useState<Set<string>>(new Set());

  // Load chats with real-time subscription
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeToUserChats(
      user.uid,
      (updatedChats) => {
        setChats(updatedChats);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error subscribing to chats:', error);
        showError('Failed to load chats');
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Pull to refresh
  const handleRefresh = useCallback(async () => {
    if (!user) return;

    try {
      setRefreshing(true);
      const updatedChats = await getUserChats(user.uid);
      setChats(updatedChats);
    } catch (error) {
      console.error('Error refreshing chats:', error);
      showError('Failed to refresh chats');
    } finally {
      setRefreshing(false);
    }
  }, [user, showError]);

  // Handle chat press
  const handleChatPress = useCallback(
    (chat: Chat) => {
      if (chat.type === 'group') {
        // Navigate to group chat
        // @ts-ignore
        navigation.navigate('Chat', {
          chatId: chat.id,
          otherUserId: '', // Not needed for group chats
          otherUserName: chat.groupName || 'Group Chat',
        });
      } else {
        // Navigate to DM chat
        const otherUser = chat.participants && chat.participants[0];
        if (!otherUser) {
          showError('Unable to open chat');
          return;
        }

        // @ts-ignore
        navigation.navigate('Chat', {
          chatId: chat.id,
          otherUserId: otherUser.id,
          otherUserName: otherUser.name,
        });
      }
    },
    [navigation, showError]
  );

  // Handle delete chat
  const handleDeleteChat = useCallback(
    (chatId: string) => {
      Alert.alert(
        'Delete Conversation',
        'Are you sure you want to delete this conversation? This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              if (!user) return;

              try {
                setDeletingChatIds((prev) => new Set(prev).add(chatId));
                await deleteChat(chatId, user.uid);
                showSuccess('Conversation deleted');
              } catch (error: any) {
                console.error('Error deleting chat:', error);
                showError(error.message || 'Failed to delete conversation');
              } finally {
                setDeletingChatIds((prev) => {
                  const next = new Set(prev);
                  next.delete(chatId);
                  return next;
                });
              }
            },
          },
        ]
      );
    },
    [user, showSuccess, showError]
  );

  // Render swipeable delete action
  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
    chatId: string
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={[styles.deleteAction, { transform: [{ scale }] }]}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteChat(chatId)}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Format timestamp
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return '';

    const now = Date.now();
    const then = timestamp.toMillis();
    const diff = now - then;

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  // Render chat item
  const renderChatItem = ({ item }: { item: Chat }) => {
    const isDeleting = deletingChatIds.has(item.id);
    const timeRemaining = formatTimeRemaining(getTimeUntilExpiration(item));

    // For group chats, use group name and icon
    // For DMs, use other participant's info
    const isGroupChat = item.type === 'group';
    const otherUser = !isGroupChat && item.participants ? item.participants[0] : null;

    const chatName = isGroupChat
      ? item.groupName || 'Group Chat'
      : otherUser?.name || 'Unknown User';

    const avatarSource = !isGroupChat && otherUser?.profileImageUrl
      ? { uri: otherUser.profileImageUrl }
      : undefined;

    return (
      <Swipeable
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, item.id)
        }
        overshootRight={false}
      >
        <TouchableOpacity
          style={[styles.chatItem, isDeleting && styles.chatItemDeleting]}
          onPress={() => handleChatPress(item)}
          disabled={isDeleting}
          activeOpacity={0.7}
        >
          {isGroupChat ? (
            <View style={styles.groupChatAvatar}>
              <Text style={styles.groupChatIcon}>👥</Text>
            </View>
          ) : (
            <Avatar
              name={chatName}
              source={avatarSource}
              size="medium"
            />
          )}

          <View style={styles.chatContent}>
            <View style={styles.chatHeader}>
              <Text style={styles.chatName} numberOfLines={1}>
                {chatName}
              </Text>
              {item.lastMessageAt && (
                <Text style={styles.timestamp}>{formatTimestamp(item.lastMessageAt)}</Text>
              )}
            </View>

            <Text style={styles.lastMessage} numberOfLines={1}>
              {item.lastMessage || 'No messages yet'}
            </Text>

            <View style={styles.chatFooter}>
              <Text style={styles.expirationText}>
                {isGroupChat && `${item.participantIds.length} members • `}⏰ Expires in {timeRemaining}
              </Text>
              {item.unreadCount && item.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  // Loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  // Empty state
  if (chats.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="💬"
          title="No Conversations Yet"
          description="Start chatting with people you meet at the hotel. Messages expire after 48 hours."
          actionLabel="Find People"
          onAction={() => {
            // Navigate to feed or people search
            // @ts-ignore
            navigation.navigate('FeedTab');
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingVertical: 8,
  },
  chatItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
  },
  chatItemDeleting: {
    opacity: 0.5,
  },
  chatContent: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 8,
  },
  lastMessage: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expirationText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  unreadBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 76,
  },
  deleteAction: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
  },
  deleteIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  deleteText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  groupChatAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupChatIcon: {
    fontSize: 28,
  },
});
