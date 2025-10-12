import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, VIBE_TAGS } from '../constants/theme';
import Avatar from './Avatar';
import Chip from './Chip';
import Button from './Button';
import { PublicUserProfile } from '../lib/firebase/friends';

export type UserCardVariant = 'search' | 'friend' | 'friendRequest';

interface UserCardProps {
  user: PublicUserProfile;
  variant: UserCardVariant;
  onPress?: () => void;
  // Search variant
  onAddFriend?: () => void;
  addingFriend?: boolean;
  // Friend variant
  onMessage?: () => void;
  // Friend request variant
  onAccept?: () => void;
  onReject?: () => void;
  accepting?: boolean;
  rejecting?: boolean;
}

export default function UserCard({
  user,
  variant,
  onPress,
  onAddFriend,
  addingFriend = false,
  onMessage,
  onAccept,
  onReject,
  accepting = false,
  rejecting = false,
}: UserCardProps) {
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

      {/* Vibe Tags */}
      {user.vibes && user.vibes.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.vibesContainer}
          contentContainerStyle={styles.vibesContent}
        >
          {user.vibes.slice(0, 5).map((vibeId) => {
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
        </ScrollView>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        {variant === 'search' && onAddFriend && (
          <Button
            title="Add Friend"
            onPress={onAddFriend}
            variant="primary"
            size="small"
            loading={addingFriend}
            fullWidth
          />
        )}

        {variant === 'friend' && onMessage && (
          <Button
            title="Message"
            onPress={onMessage}
            variant="outline"
            size="small"
            icon="💬"
            fullWidth
          />
        )}

        {variant === 'friendRequest' && onAccept && onReject && (
          <View style={styles.requestActions}>
            <Button
              title="Accept"
              onPress={onAccept}
              variant="primary"
              size="small"
              loading={accepting}
              style={styles.requestButton}
            />
            <Button
              title="Reject"
              onPress={onReject}
              variant="outline"
              size="small"
              loading={rejecting}
              style={styles.requestButton}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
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
  vibesContainer: {
    marginBottom: 12,
  },
  vibesContent: {
    gap: 6,
  },
  actions: {
    marginTop: 4,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  requestButton: {
    flex: 1,
  },
});
