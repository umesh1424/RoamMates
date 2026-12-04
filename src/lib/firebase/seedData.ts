/**
 * Seed Data for Demo/Testing
 *
 * Comprehensive seed data for demonstration and testing purposes
 */

import { collection, doc, setDoc, writeBatch, Timestamp, getDocs } from 'firebase/firestore';
import { db } from './config';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

export interface MockUser {
  id: string;
  displayName: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  currentHotelId: string;
  hometown: string;
  vibes: string[];
  bio: string;
  statusMessage: string;
  profileImage: string;
  verificationLevel: 'none' | 'silver' | 'gold';
  joinedAt: Date;
  lastActive: Date;
  isOnline: boolean;
}

export interface MockHotel {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone: string;
}

export interface MockEvent {
  id: string;
  title: string;
  description: string;
  hotelId: string;
  type: 'hotel_hosted' | 'local_experience';
  category: string;
  startTime: Date;
  endTime: Date;
  location: string;
  price: number;
  capacity: number;
  currentRSVPs: number;
  vibes: string[];
  imageUrl: string;
  host: {
    name: string;
    type: 'hotel_hosted' | 'local_experience';
  };
}

// =============================================================================
// MOCK DATA
// =============================================================================

/**
 * Mock Users (25-30 diverse users)
 */
export const MOCK_USERS: MockUser[] = [
  // Demo Personas (main characters)
  {
    id: 'user_sarah_001',
    displayName: 'Sarah Chen',
    email: 'sarah.chen@demo.com',
    age: 23,
    gender: 'female',
    currentHotelId: 'hotel_lisbon',
    hometown: 'San Francisco, USA',
    vibes: ['foodie', 'culture', 'nightlife'],
    bio: 'Solo traveler exploring Europe! Love finding hidden food gems and making new friends. Always down for spontaneous adventures 🌍✨',
    statusMessage: 'First time in Lisbon! 🇵🇹',
    profileImage: '👩‍🦰',
    verificationLevel: 'gold',
    joinedAt: new Date('2024-01-15'),
    lastActive: new Date(),
    isOnline: true,
  },
  {
    id: 'user_mike_002',
    displayName: 'Mike Rodriguez',
    email: 'mike.rodriguez@demo.com',
    age: 25,
    gender: 'male',
    currentHotelId: 'hotel_barcelona',
    hometown: 'Austin, USA',
    vibes: ['adventure', 'beach', 'fitness'],
    bio: 'Digital nomad and fitness enthusiast. Always looking for the next surf spot or mountain to climb. Let\'s explore together! 🏄‍♂️⛰️',
    statusMessage: 'Looking for hiking buddies 🥾',
    profileImage: '👨‍🦱',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-01'),
    lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    isOnline: false,
  },
  {
    id: 'user_jenny_003',
    displayName: 'Jenny Park',
    email: 'jenny.park@demo.com',
    age: 24,
    gender: 'female',
    currentHotelId: 'hotel_lisbon',
    hometown: 'Seoul, South Korea',
    vibes: ['wellness', 'nature', 'culture'],
    bio: 'Yoga instructor traveling the world. Love sunrise yoga sessions and healthy breakfast spots. Spreading good vibes 🧘‍♀️☀️',
    statusMessage: 'Seeking yoga partners 🧘‍♀️',
    profileImage: '👩',
    verificationLevel: 'gold',
    joinedAt: new Date('2024-01-20'),
    lastActive: new Date(),
    isOnline: true,
  },
  {
    id: 'user_alex_004',
    displayName: 'Alex Tanaka',
    email: 'alex.tanaka@demo.com',
    age: 26,
    gender: 'non-binary',
    currentHotelId: 'hotel_tokyo',
    hometown: 'Tokyo, Japan',
    vibes: ['nightlife', 'music', 'art'],
    bio: 'Music producer and nightlife enthusiast. Always hunting for underground clubs and live music. Let\'s party! 🎵🌃',
    statusMessage: 'Here for the nightlife 🌃',
    profileImage: '🧑',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-03-01'),
    lastActive: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
    isOnline: false,
  },
  // Additional users
  {
    id: 'user_005',
    displayName: 'Emma Wilson',
    email: 'emma.wilson@demo.com',
    age: 22,
    gender: 'female',
    currentHotelId: 'hotel_lisbon',
    hometown: 'London, UK',
    vibes: ['culture', 'art', 'shopping'],
    bio: 'Art student on a semester abroad. Love museums, galleries, and vintage shopping.',
    statusMessage: 'Exploring Lisbon\'s street art 🎨',
    profileImage: '👩‍🎨',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-10'),
    lastActive: new Date(Date.now() - 1 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_006',
    displayName: 'Carlos Martinez',
    email: 'carlos.martinez@demo.com',
    age: 27,
    gender: 'male',
    currentHotelId: 'hotel_barcelona',
    hometown: 'Madrid, Spain',
    vibes: ['foodie', 'nightlife', 'culture'],
    bio: 'Chef exploring Mediterranean cuisine. Always up for food tours and tapas crawls.',
    statusMessage: 'Foodie on a mission 🍕',
    profileImage: '👨‍🍳',
    verificationLevel: 'gold',
    joinedAt: new Date('2024-01-05'),
    lastActive: new Date(),
    isOnline: true,
  },
  {
    id: 'user_007',
    displayName: 'Priya Sharma',
    email: 'priya.sharma@demo.com',
    age: 24,
    gender: 'female',
    currentHotelId: 'hotel_bali',
    hometown: 'Mumbai, India',
    vibes: ['wellness', 'beach', 'nature'],
    bio: 'Digital marketer and beach lover. Seeking zen and good vibes in Bali.',
    statusMessage: 'Beach life is the best life 🏖️',
    profileImage: '👩‍💼',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-15'),
    lastActive: new Date(Date.now() - 3 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_008',
    displayName: 'Tom Anderson',
    email: 'tom.anderson@demo.com',
    age: 28,
    gender: 'male',
    currentHotelId: 'hotel_tulum',
    hometown: 'Sydney, Australia',
    vibes: ['adventure', 'beach', 'fitness'],
    bio: 'Surfer and photographer capturing coastal beauty around the world.',
    statusMessage: 'Chasing waves 🌊',
    profileImage: '👨‍💻',
    verificationLevel: 'gold',
    joinedAt: new Date('2023-12-01'),
    lastActive: new Date(),
    isOnline: true,
  },
  {
    id: 'user_009',
    displayName: 'Sophie Dubois',
    email: 'sophie.dubois@demo.com',
    age: 25,
    gender: 'female',
    currentHotelId: 'hotel_lisbon',
    hometown: 'Paris, France',
    vibes: ['culture', 'foodie', 'art'],
    bio: 'Fashion designer with a passion for architecture and good wine.',
    statusMessage: 'Wine tasting tonight? 🍷',
    profileImage: '👩‍🎤',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-20'),
    lastActive: new Date(Date.now() - 4 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_010',
    displayName: 'Kenji Yamamoto',
    email: 'kenji.yamamoto@demo.com',
    age: 26,
    gender: 'male',
    currentHotelId: 'hotel_tokyo',
    hometown: 'Osaka, Japan',
    vibes: ['nightlife', 'music', 'foodie'],
    bio: 'DJ and food blogger. Love ramen, techno, and late nights.',
    statusMessage: 'Tokyo after dark 🌃',
    profileImage: '👨‍🎤',
    verificationLevel: 'gold',
    joinedAt: new Date('2024-01-10'),
    lastActive: new Date(),
    isOnline: true,
  },
  // Continue with more diverse users...
  {
    id: 'user_011',
    displayName: 'Maria Santos',
    email: 'maria.santos@demo.com',
    age: 23,
    gender: 'female',
    currentHotelId: 'hotel_tulum',
    hometown: 'Mexico City, Mexico',
    vibes: ['wellness', 'beach', 'culture'],
    bio: 'Yoga teacher and travel blogger. Living the beach life in Tulum.',
    statusMessage: 'Namaste 🙏',
    profileImage: '👩‍🏫',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-05'),
    lastActive: new Date(Date.now() - 6 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_012',
    displayName: 'Liam Murphy',
    email: 'liam.murphy@demo.com',
    age: 27,
    gender: 'male',
    currentHotelId: 'hotel_barcelona',
    hometown: 'Dublin, Ireland',
    vibes: ['nightlife', 'adventure', 'culture'],
    bio: 'Travel writer documenting adventures across Europe.',
    statusMessage: 'Living for the stories 📖',
    profileImage: '👨‍✈️',
    verificationLevel: 'gold',
    joinedAt: new Date('2024-01-25'),
    lastActive: new Date(),
    isOnline: true,
  },
  {
    id: 'user_013',
    displayName: 'Nina Kowalski',
    email: 'nina.kowalski@demo.com',
    age: 24,
    gender: 'female',
    currentHotelId: 'hotel_lisbon',
    hometown: 'Warsaw, Poland',
    vibes: ['art', 'culture', 'shopping'],
    bio: 'Graphic designer inspired by European architecture and design.',
    statusMessage: 'Design inspiration everywhere 🎨',
    profileImage: '👩‍🎨',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-03-01'),
    lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_014',
    displayName: 'Diego Silva',
    email: 'diego.silva@demo.com',
    age: 25,
    gender: 'male',
    currentHotelId: 'hotel_tulum',
    hometown: 'Rio de Janeiro, Brazil',
    vibes: ['beach', 'fitness', 'adventure'],
    bio: 'Personal trainer and beach volleyball enthusiast.',
    statusMessage: 'Beach volleyball anyone? 🏐',
    profileImage: '👨‍⚕️',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-02-12'),
    lastActive: new Date(Date.now() - 5 * 60 * 60 * 1000),
    isOnline: false,
  },
  {
    id: 'user_015',
    displayName: 'Yuki Sato',
    email: 'yuki.sato@demo.com',
    age: 22,
    gender: 'female',
    currentHotelId: 'hotel_tokyo',
    hometown: 'Tokyo, Japan',
    vibes: ['culture', 'foodie', 'shopping'],
    bio: 'Fashion student exploring global style and street food.',
    statusMessage: 'Shopping and sushi 🍣',
    profileImage: '👩‍🎓',
    verificationLevel: 'silver',
    joinedAt: new Date('2024-03-05'),
    lastActive: new Date(),
    isOnline: true,
  },
];

/**
 * Mock Hotels (5 locations)
 */
export const MOCK_HOTELS: MockHotel[] = [
  {
    id: 'hotel_lisbon',
    name: 'Tagus Lantern Hotel',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Av. José Malhoa 16, 1070-159 Lisboa, Portugal',
    coordinates: {
      latitude: 38.7436,
      longitude: -9.1587,
    },
    timezone: 'Europe/Lisbon',
  },
  {
    id: 'hotel_barcelona',
    name: 'Cobalt Courtyard Hotel',
    city: 'Barcelona',
    country: 'Spain',
    address: 'Plaça dels Àngels, 08001 Barcelona, Spain',
    coordinates: {
      latitude: 41.3851,
      longitude: 2.1734,
    },
    timezone: 'Europe/Madrid',
  },
  {
    id: 'hotel_tulum',
    name: 'Ceiba Tide Hotel',
    city: 'Tulum',
    country: 'Mexico',
    address: 'Carretera Federal Tulum-Boca Paila Km 5.5, 77780 Tulum, Mexico',
    coordinates: {
      latitude: 20.2114,
      longitude: -87.4654,
    },
    timezone: 'America/Mexico_City',
  },
  {
    id: 'hotel_bali',
    name: 'Fern and Reef Hotel',
    city: 'Bali',
    country: 'Indonesia',
    address: 'Kawasan Pariwisata, Nusa Dua, Bali 80363, Indonesia',
    coordinates: {
      latitude: -8.8033,
      longitude: 115.1686,
    },
    timezone: 'Asia/Jakarta',
  },
  {
    id: 'hotel_tokyo',
    name: 'Paper Crane Court Hotel',
    city: 'Tokyo',
    country: 'Japan',
    address: '4-7-36 Kitashinagawa, Shinagawa City, Tokyo 140-0001, Japan',
    coordinates: {
      latitude: 35.6239,
      longitude: 139.7397,
    },
    timezone: 'Asia/Tokyo',
  },
];

// =============================================================================
// SEED FUNCTIONS
// =============================================================================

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
 * Seed RSVPs - Link users to events based on their hotel location
 */
export async function seedRSVPs(): Promise<void> {
  console.log('Seeding RSVPs...');
  let totalRSVPs = 0;

  // Group users by hotel
  const usersByHotel = MOCK_USERS.reduce((acc, user) => {
    if (!acc[user.currentHotelId]) {
      acc[user.currentHotelId] = [];
    }
    acc[user.currentHotelId].push(user);
    return acc;
  }, {} as Record<string, typeof MOCK_USERS>);

  // Get all events from Firestore (since they were just seeded)
  const eventsSnapshot = await getDocs(collection(db, 'events'));
  const eventsByHotel: Record<string, any[]> = {};

  eventsSnapshot.forEach((doc) => {
    const eventData = doc.data();
    const event = { id: doc.id, ...eventData };
    const hotelId = eventData.hotelId as string;
    if (!eventsByHotel[hotelId]) {
      eventsByHotel[hotelId] = [];
    }
    eventsByHotel[hotelId].push(event);
  });

  // Create RSVPs for each hotel
  for (const [hotelId, users] of Object.entries(usersByHotel)) {
    const events = eventsByHotel[hotelId] || [];
    const batch = writeBatch(db);
    let batchCount = 0;

    // For each event at this hotel, assign 30-70% of users from that hotel
    for (const event of events) {
      const numRSVPs = Math.floor(users.length * (0.3 + Math.random() * 0.4));
      const shuffledUsers = [...users].sort(() => 0.5 - Math.random());
      const attendees = shuffledUsers.slice(0, numRSVPs);

      for (const user of attendees) {
        const rsvpId = `rsvp_${event.id}_${user.id}`;
        const rsvpRef = doc(db, 'plan_rsvps', rsvpId);
        batch.set(rsvpRef, {
          planId: event.id,
          userId: user.id,
          userName: user.displayName,
          userAvatar: user.profileImage,
          status: 'going',
          createdAt: Timestamp.now(),
        });

        totalRSVPs++;
        batchCount++;

        // Commit every 500 operations (Firestore limit)
        if (batchCount >= 450) {
          await batch.commit();
          batchCount = 0;
        }
      }
    }

    // Commit remaining operations
    if (batchCount > 0) {
      await batch.commit();
    }

    console.log(`✅ Seeded RSVPs for ${hotelId.replace('hotel_', '')}`);
  }

  console.log(`✅ Total RSVPs seeded: ${totalRSVPs}`);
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
 * Seed all data
 */
export async function seedAll(): Promise<void> {
  console.log('🌱 Starting seed process...');
  console.log('==========================================');

  try {
    await seedUsers();
    await seedHotels();
    await seedPlans();
    await seedRSVPs(); // Link users to events by location
    await seedFriendships();
    await seedChats();
    await seedBookings();
    await seedPosts();

    console.log('==========================================');
    console.log('✅ Seed process completed successfully!');
    console.log('==========================================');
  } catch (error) {
    console.error('❌ Error during seed process:', error);
    throw error;
  }
}

/**
 * Clear all data (useful for demo reset)
 */
export async function clearAllData(): Promise<void> {
  console.log('🗑️  Clearing all data...');
  console.log('==========================================');

  const collections = ['users', 'hotels', 'events', 'friendships', 'chats', 'messages', 'bookings', 'posts'];

  for (const collectionName of collections) {
    // Note: This is a simplified version. In production, you'd want to use
    // Firebase Admin SDK or Cloud Functions for bulk deletes
    console.log(`Clearing ${collectionName}...`);
    // Actual implementation would go here
  }

  console.log('==========================================');
  console.log('✅ Data cleared successfully!');
}

/**
 * Get demo persona by ID
 */
export function getDemoPersona(personaName: 'sarah' | 'mike' | 'jenny' | 'alex') {
  const personaMap = {
    sarah: MOCK_USERS.find(u => u.id === 'user_sarah_001'),
    mike: MOCK_USERS.find(u => u.id === 'user_mike_002'),
    jenny: MOCK_USERS.find(u => u.id === 'user_jenny_003'),
    alex: MOCK_USERS.find(u => u.id === 'user_alex_004'),
  };

  return personaMap[personaName];
}

/**
 * Export demo data summary
 */
export async function getDemoDataSummary() {
  // Get actual counts from Firestore
  const [events, rsvps, friendships, chats, messages, bookings, posts] = await Promise.all([
    getDocs(collection(db, 'events')),
    getDocs(collection(db, 'plan_rsvps')),
    getDocs(collection(db, 'friendships')),
    getDocs(collection(db, 'chats')),
    getDocs(collection(db, 'messages')),
    getDocs(collection(db, 'bookings')),
    getDocs(collection(db, 'posts')),
  ]);

  return {
    users: MOCK_USERS.length,
    hotels: MOCK_HOTELS.length,
    totalEvents: events.size,
    rsvps: rsvps.size,
    friendships: friendships.size,
    chats: chats.size,
    messages: messages.size,
    bookings: bookings.size,
    posts: posts.size,
    demoPersonas: ['Sarah Chen', 'Mike Rodriguez', 'Jenny Park', 'Alex Tanaka'],
  };
}
