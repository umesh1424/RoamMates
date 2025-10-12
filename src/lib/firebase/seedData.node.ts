/**
 * Node.js-compatible Seed Data
 *
 * Uses Node config instead of React Native @env
 */

import { collection, doc, setDoc, writeBatch, Timestamp } from 'firebase/firestore';
import { db } from './config.node';
import {
  MOCK_USERS,
  MOCK_HOTELS,
  MOCK_PARTNERS,
  MockUser,
  MockHotel,
  MockPartner,
} from './mockData';
import { generateEventsForHotel, generateFriendships, generateMockChats } from './seedHelpers';

/**
 * Seed users into Firestore
 */
export async function seedUsers(): Promise<void> {
  console.log('Seeding users...');
  const batch = writeBatch(db);

  MOCK_USERS.forEach((user) => {
    const userRef = doc(db, 'users', user.id);
    batch.set(userRef, {
      ...user,
      joinedAt: Timestamp.fromDate(user.joinedAt),
      lastActive: Timestamp.fromDate(user.lastActive),
    });
  });

  await batch.commit();
  console.log(`✅ Seeded ${MOCK_USERS.length} users`);
}

/**
 * Seed hotels into Firestore
 */
export async function seedHotels(): Promise<void> {
  console.log('Seeding hotels...');
  const batch = writeBatch(db);

  MOCK_HOTELS.forEach((hotel) => {
    const hotelRef = doc(db, 'hotels', hotel.id);
    batch.set(hotelRef, hotel);
  });

  await batch.commit();
  console.log(`✅ Seeded ${MOCK_HOTELS.length} hotels`);
}

/**
 * Seed partner businesses into Firestore
 */
export async function seedPartners(): Promise<void> {
  console.log('Seeding partners...');
  const batch = writeBatch(db);

  MOCK_PARTNERS.forEach((partner) => {
    const partnerRef = doc(db, 'partners', partner.id);
    batch.set(partnerRef, partner);
  });

  await batch.commit();
  console.log(`✅ Seeded ${MOCK_PARTNERS.length} partners`);
}

/**
 * Seed events/plans into Firestore
 */
export async function seedPlans(): Promise<void> {
  console.log('Seeding events...');
  let totalEvents = 0;

  for (const hotel of MOCK_HOTELS) {
    const events = generateEventsForHotel(hotel.id, hotel.name);
    const batch = writeBatch(db);

    events.forEach((event) => {
      const eventRef = doc(db, 'events', event.id);
      batch.set(eventRef, {
        ...event,
        startTime: Timestamp.fromDate(event.startTime),
        endTime: Timestamp.fromDate(event.endTime),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    await batch.commit();
    totalEvents += events.length;
    console.log(`✅ Seeded ${events.length} events for ${hotel.name}`);
  }

  console.log(`✅ Total events seeded: ${totalEvents}`);
}

/**
 * Seed friendships into Firestore
 */
export async function seedFriendships(): Promise<void> {
  console.log('Seeding friendships...');
  const userIds = MOCK_USERS.map((u) => u.id);
  const friendships = generateFriendships(userIds);
  const batch = writeBatch(db);

  friendships.forEach(([user1Id, user2Id], index) => {
    const friendshipRef = doc(db, 'friendships', `friendship_${index}`);
    batch.set(friendshipRef, {
      userIds: [user1Id, user2Id],
      createdAt: Timestamp.now(),
      status: 'accepted',
    });
  });

  await batch.commit();
  console.log(`✅ Seeded ${friendships.length} friendships`);
}

/**
 * Seed chats and messages into Firestore
 */
export async function seedChats(): Promise<void> {
  console.log('Seeding chats...');
  const chats = generateMockChats();

  for (const chat of chats) {
    // Create chat document
    const chatRef = doc(db, 'chats', chat.id);
    await setDoc(chatRef, {
      participants: chat.participants,
      lastMessage: chat.messages[chat.messages.length - 1].text,
      lastMessageTime: Timestamp.fromDate(chat.messages[chat.messages.length - 1].createdAt),
      createdAt: Timestamp.fromDate(chat.messages[0].createdAt),
    });

    // Create messages
    const batch = writeBatch(db);
    chat.messages.forEach((message) => {
      const messageRef = doc(db, 'messages', message.id);
      batch.set(messageRef, {
        ...message,
        chatId: chat.id,
        createdAt: Timestamp.fromDate(message.createdAt),
      });
    });

    await batch.commit();
  }

  console.log(`✅ Seeded ${chats.length} chats`);
}

/**
 * Seed bookings into Firestore
 */
export async function seedBookings(): Promise<void> {
  console.log('Seeding bookings...');
  const batch = writeBatch(db);

  // Sarah's bookings
  const sarahBookings = [
    { eventId: 'event_hotel_lisbon_0_0', userId: 'user_sarah_001' },
    { eventId: 'event_hotel_lisbon_1_1', userId: 'user_sarah_001' },
    { eventId: 'event_hotel_lisbon_2_0', userId: 'user_sarah_001' },
  ];

  sarahBookings.forEach((booking, index) => {
    const bookingRef = doc(db, 'bookings', `booking_sarah_${index}`);
    batch.set(bookingRef, {
      ...booking,
      status: 'confirmed',
      createdAt: Timestamp.now(),
      qrCode: `QR_${booking.userId}_${booking.eventId}`,
    });
  });

  // Add some bookings for other users
  const otherBookings = [
    { eventId: 'event_hotel_lisbon_0_0', userId: 'user_jenny_003' },
    { eventId: 'event_hotel_lisbon_1_1', userId: 'user_jenny_003' },
    { eventId: 'event_hotel_lisbon_0_0', userId: 'user_005' },
    { eventId: 'event_hotel_barcelona_0_1', userId: 'user_mike_002' },
    { eventId: 'event_hotel_barcelona_1_0', userId: 'user_mike_002' },
  ];

  otherBookings.forEach((booking, index) => {
    const bookingRef = doc(db, 'bookings', `booking_other_${index}`);
    batch.set(bookingRef, {
      ...booking,
      status: 'confirmed',
      createdAt: Timestamp.now(),
      qrCode: `QR_${booking.userId}_${booking.eventId}`,
    });
  });

  await batch.commit();
  console.log(`✅ Seeded ${sarahBookings.length + otherBookings.length} bookings`);
}

/**
 * Seed posts into Firestore
 */
export async function seedPosts(): Promise<void> {
  console.log('Seeding posts...');
  const batch = writeBatch(db);

  const posts = [
    {
      id: 'post_001',
      userId: 'user_sarah_001',
      userName: 'Sarah Chen',
      userAvatar: '👩‍🦰',
      type: 'going',
      eventId: 'event_hotel_lisbon_0_0',
      eventTitle: 'Welcome Reception',
      text: 'Can\'t wait for the welcome reception tonight! First night in Lisbon! 🎉',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      likes: 12,
      comments: 3,
    },
    {
      id: 'post_002',
      userId: 'user_jenny_003',
      userName: 'Jenny Park',
      userAvatar: '👩',
      type: 'going',
      eventId: 'event_hotel_lisbon_1_1',
      eventTitle: 'Rooftop Yoga',
      text: 'Sunrise yoga tomorrow! Join me 🧘‍♀️☀️',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      likes: 8,
      comments: 2,
    },
    {
      id: 'post_003',
      userId: 'user_006',
      userName: 'Carlos Martinez',
      userAvatar: '👨‍🍳',
      type: 'text',
      text: 'Just discovered the best pastel de nata in Lisbon! 🥐 Ask me for the spot!',
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      likes: 15,
      comments: 5,
    },
  ];

  posts.forEach((post) => {
    const postRef = doc(db, 'posts', post.id);
    batch.set(postRef, {
      ...post,
      createdAt: Timestamp.fromDate(post.createdAt),
    });
  });

  await batch.commit();
  console.log(`✅ Seeded ${posts.length} posts`);
}

/**
 * Clear all data (useful for demo reset)
 */
export async function clearAllData(): Promise<void> {
  console.log('🗑️  Clearing all data...');
  console.log('Note: In a Node.js script, you would use Firebase Admin SDK for bulk deletes');
  console.log('For now, this is a placeholder');
}

/**
 * Export demo data summary
 */
export async function getDemoDataSummary() {
  return {
    users: MOCK_USERS.length,
    hotels: MOCK_HOTELS.length,
    partners: MOCK_PARTNERS.length,
    eventsPerHotel: '~20-25',
    totalEvents: '~100-125',
    friendships: '~20-25',
    chats: '2',
    bookings: '~10',
    posts: '3',
    demoPersonas: ['Sarah Chen', 'Mike Rodriguez', 'Jenny Park', 'Alex Tanaka'],
  };
}
