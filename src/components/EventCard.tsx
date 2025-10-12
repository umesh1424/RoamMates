import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SIZES } from '../constants/theme';
import { SCREEN_NAMES } from '../lib/types/navigation';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - SIZES.padding * 2;

interface Event {
  id: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  location: string;
  price: number;
  capacity: number;
  currentRSVPs: number;
  vibes: string[];
  imageUrl?: string;
  type: 'marriott' | 'partner';
  host: {
    name: string;
    type: 'marriott' | 'partner';
  };
}

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const navigation = useNavigation();

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) {
      return `Today at ${formatTime(date)}`;
    } else if (isTomorrow) {
      return `Tomorrow at ${formatTime(date)}`;
    } else {
      const options: Intl.DateTimeFormatOptions = {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      };
      return date.toLocaleDateString('en-US', options);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const fillPercentage = (event.currentRSVPs / event.capacity) * 100;
  const isAlmostFull = fillPercentage >= 80;
  const isSoldOut = event.currentRSVPs >= event.capacity;

  const handlePress = () => {
    // Navigate to event details (using PlanDetails screen)
    navigation.navigate(SCREEN_NAMES.EVENT_DETAILS as any, {
      eventId: event.id,
    });
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {/* Event Image/Icon */}
      <View style={styles.imageContainer}>
        <Text style={styles.imageEmoji}>{event.imageUrl || '🎉'}</Text>
        {event.type === 'marriott' && (
          <View style={styles.marriottBadge}>
            <Text style={styles.badgeText}>Marriott</Text>
          </View>
        )}
        {isSoldOut && (
          <View style={styles.soldOutBadge}>
            <Text style={styles.soldOutText}>SOLD OUT</Text>
          </View>
        )}
      </View>

      {/* Event Content */}
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>

        {/* Host */}
        <Text style={styles.host}>{event.host.name}</Text>

        {/* Date & Location */}
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📅</Text>
          <Text style={styles.infoText} numberOfLines={1}>
            {formatDate(event.startTime)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText} numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        {/* Vibes */}
        {event.vibes && event.vibes.length > 0 && (
          <View style={styles.vibesContainer}>
            {event.vibes.slice(0, 3).map((vibe, index) => (
              <View key={index} style={styles.vibeTag}>
                <Text style={styles.vibeText}>{vibe}</Text>
              </View>
            ))}
            {event.vibes.length > 3 && (
              <Text style={styles.moreVibes}>+{event.vibes.length - 3}</Text>
            )}
          </View>
        )}

        {/* Capacity Bar */}
        <View style={styles.capacitySection}>
          <View style={styles.capacityBar}>
            <View
              style={[
                styles.capacityFill,
                {
                  width: `${Math.min(fillPercentage, 100)}%`,
                  backgroundColor: isSoldOut
                    ? COLORS.error
                    : isAlmostFull
                    ? COLORS.warning
                    : COLORS.primary,
                },
              ]}
            />
          </View>
          <Text style={styles.capacityText}>
            {event.currentRSVPs}/{event.capacity} spots
            {isAlmostFull && !isSoldOut && ' 🔥'}
          </Text>
        </View>

        {/* Footer: Price & Button */}
        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            {event.price === 0 ? (
              <Text style={styles.priceFreeze}>FREE</Text>
            ) : (
              <>
                <Text style={styles.priceValue}>${event.price}</Text>
                <Text style={styles.priceLabel}>per person</Text>
              </>
            )}
          </View>

          <TouchableOpacity
            style={[styles.viewButton, isSoldOut && styles.viewButtonDisabled]}
            onPress={handlePress}
            disabled={isSoldOut}
          >
            <Text style={styles.viewButtonText}>
              {isSoldOut ? 'Sold Out' : 'View Details'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginHorizontal: SIZES.padding,
    marginVertical: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  imageContainer: {
    height: 120,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  imageEmoji: {
    fontSize: 48,
  },
  marriottBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
  },
  soldOutBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.error,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  soldOutText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
    lineHeight: 24,
  },
  host: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoIcon: {
    fontSize: 14,
    marginRight: 8,
    width: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  vibesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginBottom: 12,
  },
  vibeTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 6,
  },
  vibeText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
  },
  moreVibes: {
    fontSize: 12,
    color: COLORS.textSecondary,
    alignSelf: 'center',
    marginLeft: 4,
  },
  capacitySection: {
    marginTop: 12,
    marginBottom: 16,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  priceLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  priceFreeze: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.success,
  },
  viewButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
    opacity: 0.5,
  },
  viewButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
