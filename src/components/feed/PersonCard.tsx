import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, VIBE_TAGS } from '../../constants/theme';
import Avatar from '../Avatar';
import Button from '../Button';
import Chip from '../Chip';
import { PersonFeedItem } from '../../lib/firebase/feed';

interface PersonCardProps {
  item: PersonFeedItem;
  onPress?: () => void;
  onAddFriend: () => void;
  onMessage: () => void;
  addingFriend?: boolean;
}

function PersonCard({
  item,
  onPress,
  onAddFriend,
  onMessage,
  addingFriend = false,
}: PersonCardProps) {
  const { user, matchPercentage, matchingVibes } = item;

  const getVibeDetails = (vibeId: string) => {
    return VIBE_TAGS.find((v) => v.id === vibeId);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      {/* Match Badge */}
      <View style={styles.matchBadge}>
        <Text style={styles.matchText}>✨ {matchPercentage}% Match</Text>
      </View>

      {/* User Info */}
      <View style={styles.header}>
        <Avatar
          name={user.name}
          source={user.profileImageUrl ? { uri: user.profileImageUrl } : undefined}
          size="large"
        />

        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{user.name}</Text>
            {user.isVerified && <Text style={styles.verifiedBadge}>✓</Text>}
          </View>

          {user.statusMessage && (
            <Text style={styles.statusMessage} numberOfLines={2}>
              {user.statusMessage}
            </Text>
          )}

          {user.bio && (
            <Text style={styles.bio} numberOfLines={2}>
              {user.bio}
            </Text>
          )}
        </View>
      </View>

      {/* Matching Interests */}
      {matchingVibes.length > 0 && (
        <View style={styles.matchingSection}>
          <Text style={styles.matchingText}>
            {matchingVibes.length} matching interest{matchingVibes.length > 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {/* Vibe Tags */}
      {user.vibes && user.vibes.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.vibesContainer}
          contentContainerStyle={styles.vibesContent}
        >
          {user.vibes.slice(0, 6).map((vibeId) => {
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

      {/* Quick Actions */}
      <View style={styles.actions}>
        <Button
          title="Add Friend"
          onPress={onAddFriend}
          variant="primary"
          size="small"
          loading={addingFriend}
          style={styles.actionButton}
        />
        <Button
          title="Message"
          onPress={onMessage}
          variant="outline"
          size="small"
          icon="💬"
          style={styles.actionButton}
        />
      </View>
    </TouchableOpacity>
  );
}

// Memoize to prevent unnecessary re-renders
export default memo(PersonCard, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.addingFriend === nextProps.addingFriend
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
  matchBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  matchText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 60, // Space for match badge
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  verifiedBadge: {
    marginLeft: 4,
    fontSize: 16,
    color: COLORS.primary,
  },
  statusMessage: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontStyle: 'italic',
  },
  bio: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  matchingSection: {
    marginBottom: 12,
  },
  matchingText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  vibesContainer: {
    marginBottom: 16,
  },
  vibesContent: {
    gap: 6,
  },
  matchingChip: {
    backgroundColor: COLORS.primary + '15', // 15% opacity
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});
