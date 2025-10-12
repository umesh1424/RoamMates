import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Message,
  Chat,
  sendMessage,
  subscribeToMessages,
  getChatById,
  formatTimeRemaining,
  getTimeUntilExpiration,
  isChatExpired,
} from '../../lib/firebase/messages';

type ChatScreenRouteProp = RouteProp<
  {
    Chat: {
      chatId: string;
      otherUserId: string;
      otherUserName: string;
    };
  },
  'Chat'
>;

export default function ChatScreen() {
  const route = useRoute<ChatScreenRouteProp>();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { showError } = useToast();

  const { chatId, otherUserId, otherUserName } = route.params;

  const [messages, setMessages] = useState<Message[]>([]);
  const [chat, setChat] = useState<Chat | null>(null);
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');

  const flatListRef = useRef<FlatList>(null);

  // Load chat details
  useEffect(() => {
    if (!user) return;

    const loadChat = async () => {
      try {
        const chatData = await getChatById(chatId, user.uid);
        setChat(chatData);
        setLoading(false);
      } catch (error: any) {
        console.error('Error loading chat:', error);
        showError(error.message || 'Failed to load chat');
        setLoading(false);
      }
    };

    loadChat();
  }, [chatId, user]);

  // Subscribe to messages
  useEffect(() => {
    if (!chatId) return;

    const unsubscribe = subscribeToMessages(
      chatId,
      (updatedMessages) => {
        setMessages(updatedMessages);

        // Auto-scroll to bottom when new messages arrive
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      },
      (error) => {
        console.error('Error subscribing to messages:', error);
        showError('Failed to load messages');
      }
    );

    return () => unsubscribe();
  }, [chatId]);

  // Update expiration countdown
  useEffect(() => {
    if (!chat) return;

    const updateExpiration = () => {
      const remaining = getTimeUntilExpiration(chat);
      setTimeRemaining(formatTimeRemaining(remaining));
    };

    updateExpiration();
    const interval = setInterval(updateExpiration, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [chat]);

  // Handle send message
  const handleSend = useCallback(async () => {
    if (!user || !inputText.trim() || sending) return;

    if (!chat || isChatExpired(chat)) {
      showError('This chat has expired');
      return;
    }

    try {
      setSending(true);
      const messageText = inputText.trim();
      setInputText(''); // Clear input immediately for better UX

      await sendMessage(chatId, user.uid, messageText);
    } catch (error: any) {
      console.error('Error sending message:', error);
      showError(error.message || 'Failed to send message');
      setInputText(inputText); // Restore text on error
    } finally {
      setSending(false);
    }
  }, [user, inputText, sending, chat, chatId, showError]);

  // Handle menu press
  const handleMenuPress = () => {
    Alert.alert(
      'Chat Options',
      `Options for ${otherUserName}`,
      [
        {
          text: 'Report User',
          onPress: () => showError('Report feature coming soon'),
        },
        {
          text: 'Block User',
          style: 'destructive',
          onPress: () => showError('Block feature coming soon'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  // Handle group info press
  const handleGroupInfoPress = () => {
    if (!chat?.planId) return;

    // Navigate to GroupInfoScreen
    // @ts-ignore
    navigation.navigate('GroupInfo', {
      chatId: chat.id,
      planId: chat.planId,
    });
  };

  // Render message item
  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    // System messages (join/leave notifications)
    if (item.isSystemMessage) {
      return (
        <View style={styles.systemMessageContainer}>
          <Text style={styles.systemMessageText}>{item.content}</Text>
        </View>
      );
    }

    const isOwnMessage = item.senderId === user?.uid;
    const showAvatar = !isOwnMessage && chat?.type === 'group';

    // Check if we should show timestamp (show every 5 messages or time gap > 5 min)
    const showTimestamp = index === 0 ||
      (index % 5 === 0) ||
      (messages[index - 1] &&
       item.createdAt.toMillis() - messages[index - 1].createdAt.toMillis() > 5 * 60 * 1000);

    const formatMessageTime = (timestamp: any) => {
      const date = timestamp.toDate();
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    };

    return (
      <View style={styles.messageContainer}>
        {showTimestamp && (
          <View style={styles.timestampContainer}>
            <Text style={styles.timestampText}>
              {formatMessageTime(item.createdAt)}
            </Text>
          </View>
        )}

        <View
          style={[
            styles.messageRow,
            isOwnMessage && styles.messageRowOwn,
          ]}
        >
          {showAvatar && (
            <Avatar
              name={item.sender?.name || 'User'}
              source={
                item.sender?.profileImageUrl
                  ? { uri: item.sender.profileImageUrl }
                  : undefined
              }
              size="small"
              style={styles.messageAvatar}
            />
          )}

          <View style={{ flex: 1, maxWidth: '75%' }}>
            {/* Show sender name in group chats for other users' messages */}
            {chat?.type === 'group' && !isOwnMessage && (
              <Text style={styles.senderName}>{item.sender?.name || 'User'}</Text>
            )}

            <View
              style={[
                styles.messageBubble,
                isOwnMessage ? styles.messageBubbleOwn : styles.messageBubbleOther,
                !showAvatar && chat?.type === 'group' && styles.messageBubbleNoAvatar,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  isOwnMessage && styles.messageTextOwn,
                ]}
              >
                {item.content}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Render expiration banner
  const renderExpirationBanner = () => {
    if (!chat) return null;

    const expired = isChatExpired(chat);

    if (expired) {
      return (
        <View style={styles.expiredBanner}>
          <Text style={styles.expiredText}>
            ⚠️ This chat has expired. You can view messages but not send new ones.
          </Text>
        </View>
      );
    }

    // Show warning when less than 6 hours remain
    const remaining = getTimeUntilExpiration(chat);
    if (remaining < 6 * 60 * 60 * 1000) {
      return (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⏰ Chat expires in {timeRemaining}
          </Text>
        </View>
      );
    }

    return null;
  };

  // Loading state
  if (loading) {
    return <LoadingSpinner />;
  }

  if (!chat) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Chat not found</Text>
      </View>
    );
  }

  const expired = isChatExpired(chat);
  const canSend = !expired && inputText.trim().length > 0 && !sending;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          {chat.type === 'group' ? (
            <>
              <View style={styles.groupAvatarContainer}>
                <Text style={styles.groupAvatarIcon}>👥</Text>
              </View>

              <View style={styles.headerInfo}>
                <Text style={styles.headerName}>
                  {chat.groupName || 'Group Chat'}
                </Text>
                <Text style={styles.headerSubtitle}>
                  {chat.participantIds.length} participants • Expires in {timeRemaining}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Avatar
                name={otherUserName}
                source={
                  chat.participants?.[0]?.profileImageUrl
                    ? { uri: chat.participants[0].profileImageUrl }
                    : undefined
                }
                size="small"
              />

              <View style={styles.headerInfo}>
                <Text style={styles.headerName}>{otherUserName}</Text>
                <Text style={styles.headerSubtitle}>
                  Expires in {timeRemaining}
                </Text>
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={chat.type === 'group' ? handleGroupInfoPress : handleMenuPress}
        >
          <Text style={styles.menuIcon}>
            {chat.type === 'group' ? 'ⓘ' : '⋮'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Expiration Banner */}
      {renderExpirationBanner()}

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: false });
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              Start the conversation! Messages expire in 48 hours.
            </Text>
          </View>
        }
      />

      {/* Input Bar */}
      <View style={[styles.inputBar, expired && styles.inputBarDisabled]}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder={expired ? 'Chat has expired' : 'Type a message...'}
          placeholderTextColor={COLORS.textSecondary}
          multiline
          maxLength={500}
          editable={!expired}
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            canSend && styles.sendButtonActive,
          ]}
          onPress={handleSend}
          disabled={!canSend}
        >
          {sending ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text style={styles.sendIcon}>➤</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 12,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  menuButton: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 24,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  expiredBanner: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FCA5A5',
  },
  expiredText: {
    fontSize: 13,
    color: '#DC2626',
    textAlign: 'center',
  },
  warningBanner: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FCD34D',
  },
  warningText: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center',
  },
  messagesList: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  messageContainer: {
    marginBottom: 12,
  },
  timestampContainer: {
    alignItems: 'center',
    marginVertical: 8,
  },
  timestampText: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  messageRowOwn: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '75%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  messageBubbleOther: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageBubbleOwn: {
    backgroundColor: COLORS.primary,
  },
  messageBubbleNoAvatar: {
    marginLeft: 40,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  messageTextOwn: {
    color: COLORS.white,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inputBarDisabled: {
    opacity: 0.6,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonActive: {
    backgroundColor: COLORS.primary,
  },
  sendIcon: {
    fontSize: 18,
    color: COLORS.white,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 40,
  },
  groupAvatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupAvatarIcon: {
    fontSize: 20,
  },
  systemMessageContainer: {
    alignItems: 'center',
    marginVertical: 12,
  },
  systemMessageText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  senderName: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 2,
    marginLeft: 14,
  },
});
