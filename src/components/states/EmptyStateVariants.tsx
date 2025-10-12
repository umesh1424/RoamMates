/**
 * EmptyState Variants
 *
 * Pre-configured empty states for common scenarios
 */

import React from 'react';
import EmptyState from './EmptyState';
import { ViewStyle } from 'react-native';

interface EmptyStateVariantProps {
  onButtonPress?: () => void;
  style?: ViewStyle;
}

/**
 * No friends empty state
 */
export function NoFriendsEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="👥"
      title="No friends yet"
      description="Start connecting with fellow travelers"
      buttonText="Find Friends"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No messages empty state
 */
export function NoMessagesEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="💬"
      title="No messages"
      description="Your conversations will appear here"
      buttonText="Start a Conversation"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No bookings empty state
 */
export function NoBookingsEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="🎟️"
      title="No bookings yet"
      description="Discover events and activities"
      buttonText="Explore Events"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No posts empty state
 */
export function NoPostsEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="📝"
      title="No posts yet"
      description="Share your travel experiences"
      buttonText="Create Post"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * Search no results empty state
 */
export function SearchNoResults({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="🔍"
      title="No results found"
      description="Try a different search term"
      buttonText="Clear Search"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No notifications empty state
 */
export function NoNotificationsEmpty({ style }: { style?: ViewStyle }) {
  return (
    <EmptyState
      icon="🔔"
      title="No notifications"
      description="You're all caught up!"
      style={style}
    />
  );
}

/**
 * No plans empty state
 */
export function NoPlansEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="📅"
      title="No plans yet"
      description="Create or join activities with other travelers"
      buttonText="Explore Plans"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No matches empty state
 */
export function NoMatchesEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="✨"
      title="No matches yet"
      description="Update your profile to find travelers with similar interests"
      buttonText="Edit Profile"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No reviews empty state
 */
export function NoReviewsEmpty({ style }: { style?: ViewStyle }) {
  return (
    <EmptyState
      icon="⭐"
      title="No reviews yet"
      description="Be the first to leave a review"
      style={style}
    />
  );
}

/**
 * No photos empty state
 */
export function NoPhotosEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="📸"
      title="No photos yet"
      description="Share your travel memories"
      buttonText="Add Photo"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}

/**
 * No badges empty state
 */
export function NoBadgesEmpty({ style }: { style?: ViewStyle }) {
  return (
    <EmptyState
      icon="🏆"
      title="No badges earned"
      description="Complete activities to earn badges and rewards"
      style={style}
    />
  );
}

/**
 * No saved items empty state
 */
export function NoSavedItemsEmpty({ onButtonPress, style }: EmptyStateVariantProps) {
  return (
    <EmptyState
      icon="💾"
      title="No saved items"
      description="Save events and places you're interested in"
      buttonText="Explore"
      onButtonPress={onButtonPress}
      style={style}
    />
  );
}
