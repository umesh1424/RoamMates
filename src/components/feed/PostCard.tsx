import React, { memo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, Alert } from 'react-native';
import { COLORS, VIBE_TAGS } from '../../constants/theme';
import Avatar from '../Avatar';
import Chip from '../Chip';
import { PostFeedItem } from '../../lib/firebase/feed';

interface PostCardProps {
  item: PostFeedItem;
  currentUserId?: string; // To check if post belongs to current user
  onPress?: () => void;
  onLike?: () => void;
  onDelete?: () => void;
  onReport?: () => void;
  onViewPlan?: () => void; // Navigate to plan details
  isLiked?: boolean;
}

function PostCard({
  item,
  currentUserId,
  onPress,
  onLike,
  onDelete,
  onReport,
  onViewPlan,
  isLiked = false
}: PostCardProps) {
  const { content, author, timestamp, likeCount, vibes, matchingVibes, linkedPlan } = item;
  const [showMenu, setShowMenu] = useState(false);

  const isOwnPost = currentUserId === author.id;

  // Format time ago
  const getTimeAgo = () => {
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

  const getVibeDetails = (vibeId: string) => {
    return VIBE_TAGS.find((v) => v.id === vibeId);
  };

  const handleDelete = () => {
    setShowMenu(false);
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete?.(),
        },
      ]
    );
  };

  const handleReport = () => {
    setShowMenu(false);
    Alert.alert(
      'Report Post',
      'Why are you reporting this post?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Spam', onPress: () => onReport?.() },
        { text: 'Inappropriate', onPress: () => onReport?.() },
        { text: 'Harassment', onPress: () => onReport?.() },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      {/* Author Header */}
      <View style={styles.header}>
        <Avatar
          name={author.name}
          source={author.profileImageUrl ? { uri: author.profileImageUrl } : undefined}
          size="medium"
        />

        <View style={styles.authorInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.authorName}>{author.name}</Text>
            {author.isVerified && <Text style={styles.verifiedBadge}>✓</Text>}
          </View>
          <Text style={styles.timestamp}>{getTimeAgo()}</Text>
        </View>

        {/* Three-dot menu */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowMenu(true)}
        >
          <Text style={styles.menuIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Post Content */}
      <Text style={styles.content}>{content}</Text>

      {/* Linked Plan */}
      {linkedPlan && (
        <TouchableOpacity
          style={styles.linkedPlan}
          onPress={onViewPlan}
          activeOpacity={onViewPlan ? 0.7 : 1}
        >
          <View style={styles.linkedPlanContent}>
            <Text style={styles.linkedPlanLabel}>📍 Going to:</Text>
            <Text style={styles.linkedPlanTitle}>{linkedPlan.title}</Text>
          </View>
          {onViewPlan && (
            <View style={styles.linkedPlanAction}>
              <Text style={styles.linkedPlanActionText}>See Details →</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Vibe Tags */}
      {vibes.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.vibesContainer}
          contentContainerStyle={styles.vibesContent}
        >
          {vibes.slice(0, 5).map((vibeId) => {
            const vibe = getVibeDetails(vibeId);
            if (!vibe) return null;

            const isMatching = matchingVibes.includes(vibeId);

            return (
              <Chip
                key={vibeId}
                label={vibe.label}
                leftIcon={<Text>{vibe.icon}</Text>}
                size="small"
                style={isMatching ? styles.matchingChip : undefined}
              />
            );
          })}
        </ScrollView>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={onLike}>
          <Text style={styles.actionIcon}>{isLiked ? '❤️' : '🤍'}</Text>
          <Text style={styles.actionText}>
            {likeCount > 0 ? likeCount : 'Like'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>💬</Text>
          <Text style={styles.actionText}>Comment</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Text style={styles.actionIcon}>📤</Text>
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
      </View>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuContent}>
            {isOwnPost ? (
              <>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={handleDelete}
                >
                  <Text style={styles.menuItemIcon}>🗑️</Text>
                  <Text style={[styles.menuItemText, styles.deleteText]}>Delete Post</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={handleReport}
                >
                  <Text style={styles.menuItemIcon}>🚩</Text>
                  <Text style={[styles.menuItemText, styles.reportText]}>Report Post</Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => setShowMenu(false)}
            >
              <Text style={styles.menuItemIcon}>✕</Text>
              <Text style={styles.menuItemText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
}

// Memoize to prevent unnecessary re-renders
export default memo(PostCard, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.isLiked === nextProps.isLiked
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flex: 1,
    marginLeft: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  verifiedBadge: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.primary,
  },
  timestamp: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  menuButton: {
    padding: 4,
  },
  menuIcon: {
    fontSize: 20,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  content: {
    fontSize: 15,
    color: COLORS.textPrimary,
    lineHeight: 22,
    marginBottom: 12,
  },
  linkedPlan: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  linkedPlanContent: {
    marginBottom: 4,
  },
  linkedPlanLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  linkedPlanTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  linkedPlanAction: {
    marginTop: 4,
  },
  linkedPlanActionText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  vibesContainer: {
    marginBottom: 12,
  },
  vibesContent: {
    gap: 6,
  },
  matchingChip: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionIcon: {
    fontSize: 18,
  },
  actionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 8,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  menuItemIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  deleteText: {
    color: COLORS.error,
  },
  reportText: {
    color: COLORS.warning,
  },
});
