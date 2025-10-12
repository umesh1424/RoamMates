import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Timestamp } from 'firebase/firestore';
import { COLORS } from '../constants/theme';
import Avatar from './Avatar';
import Button from './Button';
import { PublicUserProfile } from '../lib/firebase/friends';

export type FriendRequestCardVariant = 'received' | 'sent';

interface FriendRequestCardProps {
  variant: FriendRequestCardVariant;
  user: PublicUserProfile;
  createdAt: Timestamp;
  onPress?: () => void;
  // Received variant
  onAccept?: () => void;
  onReject?: () => void;
  accepting?: boolean;
  rejecting?: boolean;
  // Sent variant
  onCancel?: () => void;
  canceling?: boolean;
}

export default function FriendRequestCard({
  variant,
  user,
  createdAt,
  onPress,
  onAccept,
  onReject,
  accepting = false,
  rejecting = false,
  onCancel,
  canceling = false,
}: FriendRequestCardProps) {
  // Format time ago
  const getTimeAgo = (timestamp: Timestamp): string => {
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

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={styles.content}>
        {/* User Info */}
        <View style={styles.header}>
          <Avatar
            name={user.name}
            source={user.profileImageUrl ? { uri: user.profileImageUrl } : undefined}
            size="medium"
          />

          <View style={styles.userInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{user.name}</Text>
              {user.isVerified && <Text style={styles.verifiedBadge}>✓</Text>}
            </View>

            <Text style={styles.timeAgo}>{getTimeAgo(createdAt)}</Text>

            {user.bio && (
              <Text style={styles.bio} numberOfLines={1}>
                {user.bio}
              </Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {variant === 'received' && onAccept && onReject && (
            <View style={styles.receivedActions}>
              <Button
                title="Accept"
                onPress={onAccept}
                variant="primary"
                size="small"
                loading={accepting}
                style={styles.actionButton}
              />
              <Button
                title="Reject"
                onPress={onReject}
                variant="outline"
                size="small"
                loading={rejecting}
                style={styles.actionButton}
              />
            </View>
          )}

          {variant === 'sent' && (
            <View style={styles.sentActions}>
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingText}>Pending</Text>
              </View>
              {onCancel && (
                <Button
                  title="Cancel"
                  onPress={onCancel}
                  variant="ghost"
                  size="small"
                  loading={canceling}
                  style={styles.cancelButton}
                />
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  verifiedBadge: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.primary,
  },
  timeAgo: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  bio: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  actions: {
    marginTop: 4,
  },
  receivedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  sentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pendingBadge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pendingText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  cancelButton: {
    minWidth: 80,
  },
});
