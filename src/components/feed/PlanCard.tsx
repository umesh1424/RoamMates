import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { COLORS, VIBE_TAGS } from '../../constants/theme';
import Button from '../Button';
import Chip from '../Chip';
import Avatar from '../Avatar';
import { PlanFeedItem } from '../../lib/firebase/feed';

interface PlanCardProps {
  item: PlanFeedItem;
  onPress?: () => void;
  onRSVP: () => void;
  isRSVPed?: boolean;
  rsvping?: boolean;
}

function PlanCard({
  item,
  onPress,
  onRSVP,
  isRSVPed = false,
  rsvping = false,
}: PlanCardProps) {
  const {
    title,
    venue,
    startTime,
    price,
    capacity,
    attendees,
    attendeeAvatars,
    imageUrl,
    bonvoyPoints,
    isSponsored,
    vibes,
    matchingVibes,
  } = item;

  // Format date/time
  const formatDateTime = () => {
    const date = startTime.toDate();
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    if (date.toDateString() === today.toDateString()) {
      return `Today at ${timeStr}`;
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow at ${timeStr}`;
    } else {
      const dateStr = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      return `${dateStr} at ${timeStr}`;
    }
  };

  // Calculate capacity percentage
  const capacityPercentage = capacity > 0 ? (attendees / capacity) * 100 : 0;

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
      {/* Sponsored Badge */}
      {isSponsored && (
        <View style={styles.sponsoredBadge}>
          <Text style={styles.sponsoredText}>⭐ Sponsored</Text>
        </View>
      )}

      {/* Event Image */}
      {imageUrl && (
        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
      )}

      <View style={styles.content}>
        {/* Title and Venue */}
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.venue} numberOfLines={1}>
          📍 {venue.name}
        </Text>

        {/* Date/Time and Price */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>When</Text>
            <Text style={styles.infoValue}>{formatDateTime()}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Price</Text>
            <Text style={styles.infoValue}>
              {price === 0 ? 'Free' : `$${price}`}
            </Text>
          </View>
        </View>

        {/* Capacity Bar */}
        {capacity > 0 && (
          <View style={styles.capacitySection}>
            <View style={styles.capacityBar}>
              <View
                style={[
                  styles.capacityFill,
                  {
                    width: `${Math.min(capacityPercentage, 100)}%`,
                    backgroundColor:
                      capacityPercentage >= 90
                        ? '#EF4444'
                        : capacityPercentage >= 70
                        ? '#F59E0B'
                        : COLORS.primary,
                  },
                ]}
              />
            </View>
            <Text style={styles.capacityText}>
              {attendees} / {capacity} spots filled
            </Text>
          </View>
        )}

        {/* Attendee Avatars */}
        {attendees > 0 && (
          <View style={styles.attendeesSection}>
            <View style={styles.avatarStack}>
              {attendeeAvatars.slice(0, 3).map((avatarUrl, index) => (
                <View
                  key={index}
                  style={[styles.avatarWrapper, { marginLeft: index > 0 ? -12 : 0 }]}
                >
                  <Avatar
                    name={`User ${index}`}
                    source={{ uri: avatarUrl }}
                    size="small"
                  />
                </View>
              ))}
              {attendees > 3 && (
                <View style={[styles.avatarWrapper, { marginLeft: -12 }]}>
                  <View style={styles.moreAvatar}>
                    <Text style={styles.moreText}>+{attendees - 3}</Text>
                  </View>
                </View>
              )}
            </View>
            <Text style={styles.attendeesText}>
              {attendees} {attendees === 1 ? 'person' : 'people'} going
            </Text>
          </View>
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

        {/* Bonvoy Points Badge */}
        {bonvoyPoints > 0 && (
          <View style={styles.bonvoyBadge}>
            <Text style={styles.bonvoyText}>⚡ Earn {bonvoyPoints} Bonvoy Points</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            title="View Details"
            onPress={onPress || (() => {})}
            variant="outline"
            size="small"
            disabled={!onPress}
            style={styles.actionButton}
          />
          <Button
            title={isRSVPed ? 'Cancel RSVP' : 'RSVP'}
            onPress={onRSVP}
            variant={isRSVPed ? 'secondary' : 'primary'}
            size="small"
            loading={rsvping}
            style={styles.actionButton}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Memoize to prevent unnecessary re-renders
export default memo(PlanCard, (prevProps, nextProps) => {
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.isRSVPed === nextProps.isRSVPed &&
    prevProps.rsvping === nextProps.rsvping
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sponsoredBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  sponsoredText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  venue: {
    fontSize: 15,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 16,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  capacitySection: {
    marginBottom: 12,
  },
  capacityBar: {
    height: 6,
    backgroundColor: COLORS.background,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  capacityFill: {
    height: '100%',
    borderRadius: 3,
  },
  capacityText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  attendeesSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarStack: {
    flexDirection: 'row',
    marginRight: 8,
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
  },
  moreAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
  },
  attendeesText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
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
  bonvoyBadge: {
    backgroundColor: '#10B981' + '15',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  bonvoyText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
});
