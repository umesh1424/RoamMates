/**
 * UserReviewsSection Component
 *
 * Displays user reviews and ratings on profile
 * - Average rating with stars
 * - Review count
 * - Rating breakdown
 * - Individual reviews list
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import {
  getUserReviews,
  getUserRating,
  Review,
  UserRating,
  formatRating,
} from '../lib/firebase/reviews';

interface UserReviewsSectionProps {
  userId: string;
  compact?: boolean; // If true, only show summary
}

export default function UserReviewsSection({
  userId,
  compact = false,
}: UserReviewsSectionProps) {
  const [rating, setRating] = useState<UserRating | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showingAll, setShowingAll] = useState(false);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [userRating, userReviews] = await Promise.all([
        getUserRating(userId),
        compact ? Promise.resolve([]) : getUserReviews(userId),
      ]);
      setRating(userRating);
      setReviews(userReviews);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <View style={styles.starsRow}>
        {[...Array(fullStars)].map((_, i) => (
          <Text key={`full-${i}`} style={styles.starFilled}>
            ★
          </Text>
        ))}
        {hasHalfStar && <Text style={styles.starHalf}>★</Text>}
        {[...Array(emptyStars)].map((_, i) => (
          <Text key={`empty-${i}`} style={styles.starEmpty}>
            ☆
          </Text>
        ))}
      </View>
    );
  };

  const renderRatingBar = (count: number, total: number, stars: number) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;

    return (
      <View style={styles.ratingBarRow}>
        <Text style={styles.ratingBarLabel}>{stars}★</Text>
        <View style={styles.ratingBarContainer}>
          <View style={[styles.ratingBarFill, { width: `${percentage}%` }]} />
        </View>
        <Text style={styles.ratingBarCount}>{count}</Text>
      </View>
    );
  };

  const renderReview = ({ item }: { item: Review }) => {
    const reviewDate = new Date(item.createdAt);
    const formattedDate = reviewDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <View style={styles.reviewCard}>
        <View style={styles.reviewHeader}>
          <View style={styles.reviewerInfo}>
            <Text style={styles.reviewerName}>{item.reviewerName}</Text>
            <Text style={styles.reviewDate}>{formattedDate}</Text>
          </View>
          <View style={styles.reviewRating}>
            {[...Array(item.rating)].map((_, i) => (
              <Text key={i} style={styles.reviewStar}>
                ★
              </Text>
            ))}
          </View>
        </View>

        {item.comment && (
          <Text style={styles.reviewComment}>{item.comment}</Text>
        )}

        <Text style={styles.reviewEvent}>Event: {item.eventTitle}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  }

  if (!rating || rating.totalReviews === 0) {
    return (
      <View style={styles.noReviewsContainer}>
        <Text style={styles.noReviewsIcon}>⭐</Text>
        <Text style={styles.noReviewsText}>No reviews yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Rating Summary */}
      <View style={styles.summaryContainer}>
        <View style={styles.ratingDisplay}>
          <Text style={styles.ratingNumber}>
            {formatRating(rating.averageRating)}
          </Text>
          {renderStars(rating.averageRating)}
          <Text style={styles.reviewCount}>
            {rating.totalReviews} {rating.totalReviews === 1 ? 'review' : 'reviews'}
          </Text>
        </View>

        {!compact && (
          <View style={styles.ratingBreakdown}>
            {renderRatingBar(rating.ratingBreakdown['5'], rating.totalReviews, 5)}
            {renderRatingBar(rating.ratingBreakdown['4'], rating.totalReviews, 4)}
            {renderRatingBar(rating.ratingBreakdown['3'], rating.totalReviews, 3)}
            {renderRatingBar(rating.ratingBreakdown['2'], rating.totalReviews, 2)}
            {renderRatingBar(rating.ratingBreakdown['1'], rating.totalReviews, 1)}
          </View>
        )}
      </View>

      {/* Reviews List */}
      {!compact && reviews.length > 0 && (
        <View style={styles.reviewsListContainer}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.reviewsTitle}>Recent Reviews</Text>
            {reviews.length > 3 && !showingAll && (
              <TouchableOpacity onPress={() => setShowingAll(true)}>
                <Text style={styles.viewAllButton}>View All</Text>
              </TouchableOpacity>
            )}
          </View>

          <FlatList
            data={showingAll ? reviews : reviews.slice(0, 3)}
            renderItem={renderReview}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />

          {showingAll && reviews.length > 3 && (
            <TouchableOpacity
              style={styles.showLessButton}
              onPress={() => setShowingAll(false)}
            >
              <Text style={styles.showLessButtonText}>Show Less</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  loadingContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  noReviewsContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  noReviewsIcon: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  noReviewsText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  summaryContainer: {
    paddingBottom: SPACING.md,
  },
  ratingDisplay: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  ratingNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  starFilled: {
    fontSize: 24,
    color: '#FFD700',
    marginHorizontal: 2,
  },
  starHalf: {
    fontSize: 24,
    color: '#FFD700',
    opacity: 0.6,
    marginHorizontal: 2,
  },
  starEmpty: {
    fontSize: 24,
    color: COLORS.border,
    marginHorizontal: 2,
  },
  reviewCount: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  ratingBreakdown: {
    marginTop: SPACING.sm,
  },
  ratingBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  ratingBarLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    width: 30,
  },
  ratingBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: 4,
    marginHorizontal: SPACING.sm,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#FFD700',
  },
  ratingBarCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    width: 30,
    textAlign: 'right',
  },
  reviewsListContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  reviewsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  viewAllButton: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  reviewCard: {
    paddingVertical: SPACING.sm,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xs,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 12,
    color: COLORS.textTertiary,
  },
  reviewRating: {
    flexDirection: 'row',
  },
  reviewStar: {
    fontSize: 16,
    color: '#FFD700',
    marginLeft: 2,
  },
  reviewComment: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: SPACING.xs,
  },
  reviewEvent: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  showLessButton: {
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  showLessButtonText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
});
