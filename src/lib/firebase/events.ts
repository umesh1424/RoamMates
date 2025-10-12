/**
 * Events Service
 *
 * Handles event discovery and browsing including:
 * - Fetching events with filters
 * - Marriott events and partner venue events
 * - Event search
 * - Vibe-based filtering
 * - Date/price/distance filtering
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
import { PlanFeedItem } from './feed';

// =============================================================================
// TYPES
// =============================================================================

export type EventType = 'all' | 'marriott_event' | 'partner_venue';

export interface EventFilters {
  vibes?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  priceRange?: {
    min: number;
    max: number;
  };
  distance?: number; // in miles
  spotsAvailable?: boolean;
  searchQuery?: string;
}

export interface EventLocation {
  latitude: number;
  longitude: number;
  address: string;
}

export interface Event extends PlanFeedItem {
  location?: EventLocation;
  planType: 'marriott_event' | 'partner_venue' | 'user_created';
  distance?: number; // calculated based on user location
}

// =============================================================================
// GET EVENTS
// =============================================================================

/**
 * Get events with optional filters
 */
export async function getEvents(
  hotelId: string,
  filters?: EventFilters,
  userLocation?: { latitude: number; longitude: number },
  limitCount: number = 20,
  lastVisible?: QueryDocumentSnapshot
): Promise<{ events: Event[]; lastDoc: QueryDocumentSnapshot | null }> {
  try {
    const plansRef = collection(firestore, 'plans');
    const now = Timestamp.now();

    // Base query: upcoming events at hotel
    let q = query(
      plansRef,
      where('hotelId', '==', hotelId),
      where('startTime', '>', now),
      where('isActive', '==', true)
    );

    // Apply vibe filter (if single vibe)
    if (filters?.vibes && filters.vibes.length === 1) {
      q = query(q, where('vibes', 'array-contains', filters.vibes[0]));
    }

    // Order by sponsored rank and start time
    q = query(q, orderBy('startTime', 'asc'), firestoreLimit(100));

    // Pagination
    if (lastVisible) {
      q = query(q, startAfter(lastVisible));
    }

    const snapshot = await getDocs(q);
    let events: Event[] = [];

    for (const docSnap of snapshot.docs) {
      const planData = docSnap.data();

      // Create event object
      const event: Event = {
        id: docSnap.id,
        type: 'plan',
        matchScore: 0,
        matchingVibes: [],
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
        vibes: planData.vibes || [],
        creatorId: planData.creatorId,
        planType: planData.planType || 'user_created',
        location: planData.location
          ? {
              latitude: planData.location.latitude,
              longitude: planData.location.longitude,
              address: planData.location.address || '',
            }
          : undefined,
      };

      // Calculate distance if user location provided
      if (userLocation && event.location) {
        event.distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          event.location.latitude,
          event.location.longitude
        );
      }

      events.push(event);
    }

    // Apply client-side filters
    events = applyClientFilters(events, filters);

    // Sort: Sponsored first, then by start time
    events.sort((a, b) => {
      if (a.isSponsored && !b.isSponsored) return -1;
      if (!a.isSponsored && b.isSponsored) return 1;
      if (a.isSponsored && b.isSponsored) {
        return (a.sponsoredRank || 999) - (b.sponsoredRank || 999);
      }
      return a.startTime.toMillis() - b.startTime.toMillis();
    });

    // Limit results
    const limitedEvents = events.slice(0, limitCount);
    const lastDoc = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;

    return { events: limitedEvents, lastDoc };
  } catch (error) {
    console.error('Error getting events:', error);
    return { events: [], lastDoc: null };
  }
}

/**
 * Apply client-side filters
 */
function applyClientFilters(events: Event[], filters?: EventFilters): Event[] {
  if (!filters) return events;

  let filtered = events;

  // Multiple vibes filter (AND logic - must have all selected vibes)
  if (filters.vibes && filters.vibes.length > 1) {
    filtered = filtered.filter((event) =>
      filters.vibes!.every((vibe) => event.vibes.includes(vibe))
    );
  }

  // Date range filter
  if (filters.dateRange) {
    const startMillis = filters.dateRange.start.getTime();
    const endMillis = filters.dateRange.end.getTime();

    filtered = filtered.filter((event) => {
      const eventMillis = event.startTime.toMillis();
      return eventMillis >= startMillis && eventMillis <= endMillis;
    });
  }

  // Price range filter
  if (filters.priceRange) {
    filtered = filtered.filter(
      (event) =>
        event.price >= filters.priceRange!.min && event.price <= filters.priceRange!.max
    );
  }

  // Distance filter
  if (filters.distance !== undefined && filters.distance > 0) {
    filtered = filtered.filter((event) => {
      if (!event.distance) return true; // Include if distance not calculated
      return event.distance <= filters.distance!;
    });
  }

  // Spots available filter
  if (filters.spotsAvailable) {
    filtered = filtered.filter((event) => {
      if (event.capacity === 0) return true; // No capacity limit
      return event.attendees < event.capacity;
    });
  }

  // Search query filter
  if (filters.searchQuery && filters.searchQuery.trim()) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (event) =>
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.venue.name.toLowerCase().includes(query)
    );
  }

  return filtered;
}

// =============================================================================
// GET MARRIOTT EVENTS
// =============================================================================

/**
 * Get Marriott-hosted events
 */
export async function getMarriottEvents(
  hotelId: string,
  limitCount: number = 20
): Promise<Event[]> {
  try {
    const plansRef = collection(firestore, 'plans');
    const now = Timestamp.now();

    const q = query(
      plansRef,
      where('hotelId', '==', hotelId),
      where('planType', '==', 'marriott_event'),
      where('startTime', '>', now),
      where('isActive', '==', true),
      orderBy('startTime', 'asc'),
      firestoreLimit(limitCount)
    );

    const snapshot = await getDocs(q);
    const events: Event[] = [];

    for (const docSnap of snapshot.docs) {
      const planData = docSnap.data();

      events.push({
        id: docSnap.id,
        type: 'plan',
        matchScore: 0,
        matchingVibes: [],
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
        vibes: planData.vibes || [],
        creatorId: planData.creatorId,
        planType: 'marriott_event',
        location: planData.location
          ? {
              latitude: planData.location.latitude,
              longitude: planData.location.longitude,
              address: planData.location.address || '',
            }
          : undefined,
      });
    }

    return events;
  } catch (error) {
    console.error('Error getting Marriott events:', error);
    return [];
  }
}

// =============================================================================
// GET PARTNER EVENTS
// =============================================================================

/**
 * Get partner venue events
 */
export async function getPartnerEvents(
  hotelId: string,
  limitCount: number = 20
): Promise<Event[]> {
  try {
    const plansRef = collection(firestore, 'plans');
    const now = Timestamp.now();

    const q = query(
      plansRef,
      where('hotelId', '==', hotelId),
      where('planType', '==', 'partner_venue'),
      where('startTime', '>', now),
      where('isActive', '==', true),
      orderBy('startTime', 'asc'),
      firestoreLimit(limitCount)
    );

    const snapshot = await getDocs(q);
    const events: Event[] = [];

    for (const docSnap of snapshot.docs) {
      const planData = docSnap.data();

      events.push({
        id: docSnap.id,
        type: 'plan',
        matchScore: 0,
        matchingVibes: [],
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
        vibes: planData.vibes || [],
        creatorId: planData.creatorId,
        planType: 'partner_venue',
        location: planData.location
          ? {
              latitude: planData.location.latitude,
              longitude: planData.location.longitude,
              address: planData.location.address || '',
            }
          : undefined,
      });
    }

    return events;
  } catch (error) {
    console.error('Error getting partner events:', error);
    return [];
  }
}

// =============================================================================
// SEARCH EVENTS
// =============================================================================

/**
 * Search events by query string
 * Note: Firebase doesn't support full-text search well, so we filter client-side
 */
export async function searchEvents(
  query: string,
  hotelId: string,
  limitCount: number = 50
): Promise<Event[]> {
  try {
    if (!query || query.trim().length < 2) {
      return [];
    }

    // Get all upcoming events and filter client-side
    const { events } = await getEvents(hotelId, undefined, undefined, limitCount);

    const searchQuery = query.toLowerCase();
    const filtered = events.filter(
      (event) =>
        event.title.toLowerCase().includes(searchQuery) ||
        event.description.toLowerCase().includes(searchQuery) ||
        event.venue.name.toLowerCase().includes(searchQuery)
    );

    return filtered;
  } catch (error) {
    console.error('Error searching events:', error);
    return [];
  }
}

// =============================================================================
// GET EVENTS BY VIBE
// =============================================================================

/**
 * Get events matching specific vibes
 */
export async function getEventsByVibe(
  vibeTags: string[],
  hotelId: string,
  limitCount: number = 20
): Promise<Event[]> {
  try {
    if (!vibeTags || vibeTags.length === 0) {
      return [];
    }

    const plansRef = collection(firestore, 'plans');
    const now = Timestamp.now();

    // Use array-contains-any for matching any of the vibes (max 10)
    const vibesQuery = vibeTags.slice(0, 10);

    const q = query(
      plansRef,
      where('hotelId', '==', hotelId),
      where('vibes', 'array-contains-any', vibesQuery),
      where('startTime', '>', now),
      where('isActive', '==', true),
      orderBy('startTime', 'asc'),
      firestoreLimit(limitCount)
    );

    const snapshot = await getDocs(q);
    const events: Event[] = [];

    for (const docSnap of snapshot.docs) {
      const planData = docSnap.data();

      events.push({
        id: docSnap.id,
        type: 'plan',
        matchScore: 0,
        matchingVibes: vibeTags.filter((vibe) => planData.vibes?.includes(vibe)),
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
        vibes: planData.vibes || [],
        creatorId: planData.creatorId,
        planType: planData.planType || 'user_created',
        location: planData.location
          ? {
              latitude: planData.location.latitude,
              longitude: planData.location.longitude,
              address: planData.location.address || '',
            }
          : undefined,
      });
    }

    return events;
  } catch (error) {
    console.error('Error getting events by vibe:', error);
    return [];
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in miles
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get event by ID
 */
export async function getEventById(eventId: string): Promise<Event | null> {
  try {
    const eventRef = doc(firestore, 'plans', eventId);
    const eventSnap = await getDoc(eventRef);

    if (!eventSnap.exists()) {
      return null;
    }

    const planData = eventSnap.data();

    return {
      id: eventSnap.id,
      type: 'plan',
      matchScore: 0,
      matchingVibes: [],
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
      vibes: planData.vibes || [],
      creatorId: planData.creatorId,
      planType: planData.planType || 'user_created',
      location: planData.location
        ? {
            latitude: planData.location.latitude,
            longitude: planData.location.longitude,
            address: planData.location.address || '',
          }
        : undefined,
    };
  } catch (error) {
    console.error('Error getting event by ID:', error);
    return null;
  }
}
