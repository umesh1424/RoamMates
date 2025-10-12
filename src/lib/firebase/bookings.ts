/**
 * Bookings Service
 *
 * Handles event bookings and RSVPs including:
 * - Creating bookings with seat selection
 * - Managing booking status
 * - QR code generation
 * - Bonvoy points calculation
 * - Commission calculation
 * - User booking history
 */

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
  runTransaction,
  Timestamp,
  orderBy,
  increment,
} from 'firebase/firestore';
import { firestore } from './config';
import { Event } from './events';
import {
  createPlanGroupChat,
  addUserToGroupChat,
  removeUserFromGroupChat,
} from './messages';

// =============================================================================
// TYPES
// =============================================================================

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'no_show';

export interface Booking {
  id: string;
  userId: string;
  planId: string;
  seats: number;
  totalPrice: number;
  bonvoyPoints: number;
  commission: number;
  status: BookingStatus;
  qrCode: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  planDetails?: Event;
}

export interface BookingHistory {
  upcoming: Booking[];
  past: Booking[];
  cancelled: Booking[];
}

// =============================================================================
// COMMISSION & POINTS CALCULATION
// =============================================================================

/**
 * Calculate commission based on price and rate
 * Default rate: 10%
 */
export function calculateCommission(price: number, rate: number = 0.1): number {
  return Math.round(price * rate * 100) / 100;
}

/**
 * Calculate Bonvoy points to earn
 * 10 points per dollar spent
 */
export function calculateBonvoyPoints(price: number): number {
  return Math.floor(price * 10);
}

// =============================================================================
// QR CODE GENERATION
// =============================================================================

/**
 * Generate QR code string for booking
 */
export function generateQRCode(bookingId: string): string {
  return `MARRIOTT-${bookingId}`;
}

// =============================================================================
// CREATE BOOKING
// =============================================================================

/**
 * Create a new booking for an event
 * Uses transaction to ensure consistency
 */
export async function createBooking(
  userId: string,
  planId: string,
  seats: number
): Promise<string> {
  try {
    let planTitle = '';
    let userName = '';

    const bookingId = await runTransaction(firestore, async (transaction) => {
      // Get plan details
      const planRef = doc(firestore, 'plans', planId);
      const planSnap = await transaction.get(planRef);

      if (!planSnap.exists()) {
        throw new Error('Event not found');
      }

      const planData = planSnap.data();
      planTitle = planData.title || 'Event'; // Store for later use

      // Get user name for group chat
      const userRef = doc(firestore, 'users_public', userId);
      const userSnap = await transaction.get(userRef);
      if (userSnap.exists()) {
        userName = userSnap.data().name || 'User';
      }

      // Check if event is still active
      if (!planData.isActive) {
        throw new Error('This event is no longer available');
      }

      // Check if event has passed
      const now = Timestamp.now();
      if (planData.startTime.toMillis() < now.toMillis()) {
        throw new Error('This event has already started');
      }

      // Check capacity
      const currentAttendees = planData.attendees || 0;
      const capacity = planData.capacity || 0;

      if (capacity > 0 && currentAttendees + seats > capacity) {
        const available = capacity - currentAttendees;
        throw new Error(
          `Not enough spots available. Only ${available} spot${available !== 1 ? 's' : ''} remaining.`
        );
      }

      // Check if user already has a booking for this event
      const existingBookingsRef = collection(firestore, 'bookings');
      const existingQuery = query(
        existingBookingsRef,
        where('userId', '==', userId),
        where('planId', '==', planId),
        where('status', 'in', ['confirmed', 'completed'])
      );
      const existingBookings = await getDocs(existingQuery);

      if (!existingBookings.empty) {
        throw new Error('You already have a booking for this event');
      }

      // Calculate prices and points
      const pricePerPerson = planData.price || 0;
      const totalPrice = pricePerPerson * seats;
      const bonvoyPoints = calculateBonvoyPoints(totalPrice);
      const commission = calculateCommission(totalPrice);

      // Create booking document
      const bookingsRef = collection(firestore, 'bookings');
      const newBookingRef = doc(bookingsRef);
      const bookingId = newBookingRef.id;
      const qrCode = generateQRCode(bookingId);

      transaction.set(newBookingRef, {
        userId,
        planId,
        seats,
        totalPrice,
        bonvoyPoints,
        commission,
        status: 'confirmed',
        qrCode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Update plan attendees count
      transaction.update(planRef, {
        attendees: increment(seats),
        updatedAt: serverTimestamp(),
      });

      // Update user's current plan
      const userPublicRef = doc(firestore, 'users_public', userId);
      transaction.update(userPublicRef, {
        currentPlanId: planId,
        updatedAt: serverTimestamp(),
      });

      // Create "I'm Going" post (optional - can be done outside transaction)
      const postsRef = collection(firestore, 'posts');
      const newPostRef = doc(postsRef);

      transaction.set(newPostRef, {
        authorId: userId,
        content: `I'm going to ${planData.title}! 🎉`,
        linkedPlanId: planId,
        vibes: planData.vibes || [],
        likeCount: 0,
        commentCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return bookingId;
    });

    // After booking is created successfully, add user to group chat
    try {
      // Create or get group chat for this plan
      const chatId = await createPlanGroupChat(planId, userId, planTitle);

      // Add user to the group chat (will create system message)
      await addUserToGroupChat(chatId, userId, userName);
    } catch (chatError) {
      // Log error but don't fail the booking
      console.error('Error adding user to group chat:', chatError);
      // Booking was successful, so we still return the bookingId
    }

    return bookingId;
  } catch (error: any) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

// =============================================================================
// GET USER BOOKINGS
// =============================================================================

/**
 * Get all bookings for a user, categorized by status
 */
export async function getUserBookings(userId: string): Promise<BookingHistory> {
  try {
    const bookingsRef = collection(firestore, 'bookings');
    const q = query(
      bookingsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const now = Timestamp.now();

    const upcoming: Booking[] = [];
    const past: Booking[] = [];
    const cancelled: Booking[] = [];

    for (const docSnap of snapshot.docs) {
      const data = docSnap.data();

      // Get plan details
      const planRef = doc(firestore, 'plans', data.planId);
      const planSnap = await getDoc(planRef);

      let planDetails: Event | undefined;
      if (planSnap.exists()) {
        const planData = planSnap.data();
        planDetails = {
          id: planSnap.id,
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
        };
      }

      const booking: Booking = {
        id: docSnap.id,
        userId: data.userId,
        planId: data.planId,
        seats: data.seats,
        totalPrice: data.totalPrice,
        bonvoyPoints: data.bonvoyPoints,
        commission: data.commission,
        status: data.status,
        qrCode: data.qrCode,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        planDetails,
      };

      // Categorize booking
      if (data.status === 'cancelled') {
        cancelled.push(booking);
      } else if (planDetails && planDetails.startTime.toMillis() > now.toMillis()) {
        upcoming.push(booking);
      } else {
        past.push(booking);
      }
    }

    return { upcoming, past, cancelled };
  } catch (error) {
    console.error('Error getting user bookings:', error);
    return { upcoming: [], past: [], cancelled: [] };
  }
}

// =============================================================================
// GET BOOKING BY ID
// =============================================================================

/**
 * Get a specific booking by ID
 */
export async function getBookingById(bookingId: string): Promise<Booking | null> {
  try {
    const bookingRef = doc(firestore, 'bookings', bookingId);
    const bookingSnap = await getDoc(bookingRef);

    if (!bookingSnap.exists()) {
      return null;
    }

    const data = bookingSnap.data();

    // Get plan details
    const planRef = doc(firestore, 'plans', data.planId);
    const planSnap = await getDoc(planRef);

    let planDetails: Event | undefined;
    if (planSnap.exists()) {
      const planData = planSnap.data();
      planDetails = {
        id: planSnap.id,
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
      };
    }

    return {
      id: bookingSnap.id,
      userId: data.userId,
      planId: data.planId,
      seats: data.seats,
      totalPrice: data.totalPrice,
      bonvoyPoints: data.bonvoyPoints,
      commission: data.commission,
      status: data.status,
      qrCode: data.qrCode,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      planDetails,
    };
  } catch (error) {
    console.error('Error getting booking by ID:', error);
    return null;
  }
}

// =============================================================================
// CANCEL BOOKING
// =============================================================================

/**
 * Cancel a booking
 * Uses transaction to ensure consistency
 */
export async function cancelBooking(bookingId: string, userId: string): Promise<void> {
  try {
    let planId = '';
    let userName = '';

    await runTransaction(firestore, async (transaction) => {
      // Get booking
      const bookingRef = doc(firestore, 'bookings', bookingId);
      const bookingSnap = await transaction.get(bookingRef);

      if (!bookingSnap.exists()) {
        throw new Error('Booking not found');
      }

      const bookingData = bookingSnap.data();
      planId = bookingData.planId; // Store for later use

      // Get user name for group chat
      const userRef = doc(firestore, 'users_public', userId);
      const userSnap = await transaction.get(userRef);
      if (userSnap.exists()) {
        userName = userSnap.data().name || 'User';
      }

      // Verify ownership
      if (bookingData.userId !== userId) {
        throw new Error('You can only cancel your own bookings');
      }

      // Check if already cancelled
      if (bookingData.status === 'cancelled') {
        throw new Error('Booking is already cancelled');
      }

      // Check if event has passed
      const planRef = doc(firestore, 'plans', bookingData.planId);
      const planSnap = await transaction.get(planRef);

      if (!planSnap.exists()) {
        throw new Error('Event not found');
      }

      const planData = planSnap.data();
      const now = Timestamp.now();

      if (planData.startTime.toMillis() < now.toMillis()) {
        throw new Error('Cannot cancel booking for past events');
      }

      // Update booking status
      transaction.update(bookingRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });

      // Update plan attendees count
      transaction.update(planRef, {
        attendees: increment(-bookingData.seats),
        updatedAt: serverTimestamp(),
      });

      // Clear user's current plan if it matches
      const userPublicRef = doc(firestore, 'users_public', userId);
      const userPublicSnap = await transaction.get(userPublicRef);

      if (userPublicSnap.exists()) {
        const userData = userPublicSnap.data();
        if (userData.currentPlanId === bookingData.planId) {
          transaction.update(userPublicRef, {
            currentPlanId: null,
            updatedAt: serverTimestamp(),
          });
        }
      }
    });

    // After booking is cancelled successfully, remove user from group chat
    try {
      // Find the group chat for this plan
      const chatsRef = collection(firestore, 'chats');
      const q = query(
        chatsRef,
        where('type', '==', 'group'),
        where('planId', '==', planId)
      );

      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const chatId = snapshot.docs[0].id;
        // Remove user from the group chat (will create system message)
        await removeUserFromGroupChat(chatId, userId, userName);
      }
    } catch (chatError) {
      // Log error but don't fail the cancellation
      console.error('Error removing user from group chat:', chatError);
      // Cancellation was successful, so we don't throw
    }
  } catch (error: any) {
    console.error('Error cancelling booking:', error);
    throw error;
  }
}

// =============================================================================
// CHECK USER BOOKING STATUS
// =============================================================================

/**
 * Check if user has an active booking for a plan
 */
export async function checkUserBooking(
  userId: string,
  planId: string
): Promise<Booking | null> {
  try {
    const bookingsRef = collection(firestore, 'bookings');
    const q = query(
      bookingsRef,
      where('userId', '==', userId),
      where('planId', '==', planId),
      where('status', 'in', ['confirmed', 'completed'])
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const docSnap = snapshot.docs[0];
    const data = docSnap.data();

    return {
      id: docSnap.id,
      userId: data.userId,
      planId: data.planId,
      seats: data.seats,
      totalPrice: data.totalPrice,
      bonvoyPoints: data.bonvoyPoints,
      commission: data.commission,
      status: data.status,
      qrCode: data.qrCode,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  } catch (error) {
    console.error('Error checking user booking:', error);
    return null;
  }
}
