/**
 * Feed Service
 *
 * Handles vibe-based matching for the social feed including:
 * - User matching based on shared vibes
 * - Plan recommendations
 * - Post discovery
 * - Feed item mixing and ranking
 */

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  orderBy,
  limit as firestoreLimit,
  Timestamp,
  startAfter,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { firestore } from './config';
import { PublicUserProfile, getFriends } from './friends';

// =============================================================================
// TYPES
// =============================================================================

export type FeedItemType = 'person' | 'plan' | 'post';

export interface BaseFeedItem {
  id: string;
  type: FeedItemType;
  matchScore: number; // 0-100
  matchingVibes: string[]; // Vibe IDs that match with user
  timestamp: Timestamp;
}

export interface PersonFeedItem extends BaseFeedItem {
  type: 'person';
  user: PublicUserProfile;
  matchPercentage: number;
}

export interface PlanFeedItem extends BaseFeedItem {
  type: 'plan';
  title: string;
  description: string;
  venue: {
    name: string;
    location: string;
  };
  startTime: Timestamp;
  endTime: Timestamp;
  price: number;
  capacity: number;
  attendees: number;
  attendeeAvatars: string[]; // Up to 3 avatar URLs
  imageUrl?: string;
  bonvoyPoints: number;
  isSponsored: boolean;
  sponsoredRank?: number;
  hotelId: string;
  vibes: string[];
  creatorId: string;
}

export interface PostFeedItem extends BaseFeedItem {
  type: 'post';
  content: string;
  author: PublicUserProfile;
  linkedPlanId?: string;
  linkedPlan?: PlanFeedItem;
  likeCount: number;
  vibes: string[];
}

export type FeedItem = PersonFeedItem | PlanFeedItem | PostFeedItem;

export interface FeedFilters {
  vibes?: string[];
  sortBy: 'relevance' | 'recent' | 'popular';
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Calculate match score based on overlapping vibes
 */
function calculateMatchScore(userVibes: string[], itemVibes: string[]): number {
  if (!userVibes.length || !itemVibes.length) return 0;

  const matching = userVibes.filter((vibe) => itemVibes.includes(vibe));
  const matchPercentage = (matching.length / userVibes.length) * 100;

  return Math.round(matchPercentage);
}

/**
 * Get matching vibes between two arrays
 */
function getMatchingVibes(userVibes: string[], itemVibes: string[]): string[] {
  return userVibes.filter((vibe) => itemVibes.includes(vibe));
}

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// =============================================================================
// GET USER'S VIBES
// =============================================================================

/**
 * Get current user's vibe tags
 */
async function getUserVibes(userId: string): Promise<string[]> {
  try {
    const userRef = doc(firestore, 'users_public', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return [];
    }

    const userData = userSnap.data();
    return userData.vibes || [];
  } catch (error) {
    console.error('Error getting user vibes:', error);
    return [];
  }
}

// =============================================================================
// GET VIBE MATCHES (PEOPLE)
// =============================================================================

/**
 * Find users with overlapping vibes
 * Excludes current user and existing friends
 */
export async function getVibeMatches(
  userId: string,
  hotelId: string,
  limit: number = 20
): Promise<PersonFeedItem[]> {
  try {
    const userVibes = await getUserVibes(userId);
    if (!userVibes.length) return [];

    // Get existing friends to exclude
    const friends = await getFriends(userId);
    const friendIds = friends.map((f) => f.friendId);
    friendIds.push(userId); // Also exclude self

    // Query users with any matching vibes
    const usersRef = collection(firestore, 'users_public');

    // Get all users at the same hotel
    const usersQuery = query(
      usersRef,
      where('currentHotelId', '==', hotelId),
      firestoreLimit(100) // Get more, filter later
    );

    const snapshot = await getDocs(usersQuery);

    const matches: PersonFeedItem[] = [];

    for (const docSnap of snapshot.docs) {
      const userData = docSnap.data();
      const personId = docSnap.id;

      // Skip if friend or self
      if (friendIds.includes(personId)) continue;

      const personVibes = userData.vibes || [];
      const matchingVibes = getMatchingVibes(userVibes, personVibes);

      // Only include if there's at least one matching vibe
      if (matchingVibes.length > 0) {
        const matchScore = calculateMatchScore(userVibes, personVibes);
        const matchPercentage = Math.round((matchingVibes.length / userVibes.length) * 100);

        matches.push({
          id: personId,
          type: 'person',
          matchScore,
          matchPercentage,
          matchingVibes,
          timestamp: userData.createdAt || Timestamp.now(),
          user: {
            id: personId,
            name: userData.name,
            bio: userData.bio,
            vibes: personVibes,
            profileImageUrl: userData.profileImageUrl,
            isVerified: userData.isVerified,
            statusMessage: userData.statusMessage,
            createdAt: userData.createdAt,
          },
        });
      }
    }

    // Sort by match score (highest first)
    matches.sort((a, b) => b.matchScore - a.matchScore);

    return matches.slice(0, limit);
  } catch (error) {
    console.error('Error getting vibe matches:', error);
    return [];
  }
}

// =============================================================================
// GET RECOMMENDED PLANS
// =============================================================================

/**
 * Get plans that match user's vibes
 * Prioritizes sponsored plans and upcoming events
 */
export async function getRecommendedPlans(
  userId: string,
  hotelId: string,
  limit: number = 20
): Promise<PlanFeedItem[]> {
  try {
    const userVibes = await getUserVibes(userId);

    // Query plans at the same hotel
    const plansRef = collection(firestore, 'plans');
    const now = Timestamp.now();

    const plansQuery = query(
      plansRef,
      where('hotelId', '==', hotelId),
      where('startTime', '>', now), // Only upcoming events
      orderBy('startTime', 'asc'),
      firestoreLimit(100) // Get more, filter and sort later
    );

    const snapshot = await getDocs(plansQuery);

    const plans: PlanFeedItem[] = [];

    for (const docSnap of snapshot.docs) {
      const planData = docSnap.data();
      const planVibes = planData.vibes || [];

      const matchingVibes = userVibes.length
        ? getMatchingVibes(userVibes, planVibes)
        : planVibes; // If user has no vibes, show all plans

      const matchScore = userVibes.length
        ? calculateMatchScore(userVibes, planVibes)
        : 50; // Default score if no user vibes

      plans.push({
        id: docSnap.id,
        type: 'plan',
        matchScore,
        matchingVibes,
        timestamp: planData.createdAt || Timestamp.now(),
        title: planData.title,
        description: planData.description,
        venue: {
          name: planData.venueName || 'Venue',
          location: planData.location || '',
        },
        startTime: planData.startTime,
        endTime: planData.endTime,
        price: planData.price || 0,
        capacity: planData.capacity || 0,
        attendees: planData.attendees || 0,
        attendeeAvatars: planData.attendeeAvatars || [],
        imageUrl: planData.imageUrl,
        bonvoyPoints: planData.bonvoyPoints || 0,
        isSponsored: planData.isSponsored || false,
        sponsoredRank: planData.sponsoredRank,
        hotelId: planData.hotelId,
        vibes: planVibes,
        creatorId: planData.creatorId,
      });
    }

    // Sort: Sponsored first (by sponsoredRank), then by match score
    plans.sort((a, b) => {
      if (a.isSponsored && b.isSponsored) {
        return (a.sponsoredRank || 999) - (b.sponsoredRank || 999);
      }
      if (a.isSponsored) return -1;
      if (b.isSponsored) return 1;
      return b.matchScore - a.matchScore;
    });

    return plans.slice(0, limit);
  } catch (error) {
    console.error('Error getting recommended plans:', error);
    return [];
  }
}

// =============================================================================
// GET FEED ITEMS
// =============================================================================

/**
 * Get mixed feed items (people, plans, posts)
 * Implements pattern: person, plan, person, post, plan...
 */
export async function getFeedItems(
  userId: string,
  hotelId: string,
  limit: number = 20,
  filters?: FeedFilters
): Promise<FeedItem[]> {
  try {
    // Get all feed types in parallel
    const [people, plans] = await Promise.all([
      getVibeMatches(userId, hotelId, 30),
      getRecommendedPlans(userId, hotelId, 30),
      // TODO: Add getPosts when post collection is created
    ]);

    // Mix items in a pattern: person, plan, person, post, plan, person, plan...
    const feed: FeedItem[] = [];
    const pattern: FeedItemType[] = ['person', 'plan', 'person', 'plan'];

    let personIndex = 0;
    let planIndex = 0;
    let patternIndex = 0;

    while (feed.length < limit && (personIndex < people.length || planIndex < plans.length)) {
      const currentType = pattern[patternIndex % pattern.length];

      if (currentType === 'person' && personIndex < people.length) {
        feed.push(people[personIndex]);
        personIndex++;
      } else if (currentType === 'plan' && planIndex < plans.length) {
        feed.push(plans[planIndex]);
        planIndex++;
      }

      patternIndex++;

      // Prevent infinite loop if we run out of one type
      if (personIndex >= people.length && planIndex >= plans.length) {
        break;
      }
    }

    // Apply filters if provided
    let filteredFeed = feed;

    if (filters?.vibes && filters.vibes.length > 0) {
      filteredFeed = feed.filter((item) =>
        filters.vibes!.some((vibe) => item.matchingVibes.includes(vibe))
      );
    }

    // Apply sorting
    if (filters?.sortBy) {
      switch (filters.sortBy) {
        case 'recent':
          filteredFeed.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis());
          break;
        case 'popular':
          if (filteredFeed[0]?.type === 'plan') {
            filteredFeed.sort((a, b) => {
              const aAttendees = a.type === 'plan' ? a.attendees : 0;
              const bAttendees = b.type === 'plan' ? b.attendees : 0;
              return bAttendees - aAttendees;
            });
          }
          break;
        case 'relevance':
        default:
          // Already sorted by match score
          break;
      }
    }

    return filteredFeed.slice(0, limit);
  } catch (error) {
    console.error('Error getting feed items:', error);
    return [];
  }
}

// =============================================================================
// SUBSCRIBE TO FEED UPDATES
// =============================================================================

/**
 * Get fresh feed items (for pull-to-refresh)
 */
export async function refreshFeed(
  userId: string,
  hotelId: string,
  filters?: FeedFilters
): Promise<FeedItem[]> {
  return getFeedItems(userId, hotelId, 20, filters);
}

/**
 * Load more feed items (for infinite scroll)
 */
export async function loadMoreFeedItems(
  userId: string,
  hotelId: string,
  currentItems: FeedItem[],
  filters?: FeedFilters
): Promise<FeedItem[]> {
  // For simplicity, just get the next batch
  // In a real app, you'd use pagination with lastVisible document
  const allItems = await getFeedItems(userId, hotelId, currentItems.length + 20, filters);
  return allItems.slice(currentItems.length);
}
