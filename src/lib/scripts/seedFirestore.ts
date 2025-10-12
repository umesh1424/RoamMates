/**
 * Firestore Database Seeding Script
 *
 * This script populates Firestore with seed data for all 8 hotel locations.
 * It creates:
 * - User profiles (users_public collection)
 * - Events/plans (plans collection)
 * - Social posts (posts collection)
 *
 * IMPORTANT: Run this script ONCE to populate the database.
 * Running multiple times will create duplicate data.
 *
 * Usage:
 * 1. Ensure you have a Firebase project configured
 * 2. Update ADMIN_USER_ID below with your user ID
 * 3. Run: npx ts-node src/lib/scripts/seedFirestore.ts
 */

import {
  collection,
  doc,
  writeBatch,
  Timestamp,
  getFirestore
} from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import {
  HOTELS,
  SEED_USERS,
  SEED_EVENTS,
  SEED_POSTS,
  getUpcomingTimestamp
} from '../data/seedData';
import type { VibeTagId } from '../types';

// =============================================================================
// CONFIGURATION
// =============================================================================

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// IMPORTANT: Replace this with your actual Firebase Auth user ID
// This user will be set as the creator of posts
const ADMIN_USER_ID = 'YOUR_USER_ID_HERE';

// =============================================================================
// INITIALIZATION
// =============================================================================

const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);

// =============================================================================
// SEEDING FUNCTIONS
// =============================================================================

/**
 * Seed user profiles for all locations
 */
async function seedUsers() {
  console.log('\n📝 Seeding users...');

  let totalUsers = 0;

  for (const hotel of HOTELS) {
    const hotelUsers = SEED_USERS[hotel.id as keyof typeof SEED_USERS];

    if (!hotelUsers) {
      console.log(`⚠️  No users found for ${hotel.name}`);
      continue;
    }

    console.log(`\n  Creating ${hotelUsers.length} users for ${hotel.name}...`);

    // Firestore batches are limited to 500 operations
    // Create multiple batches if needed
    let batch = writeBatch(firestore);
    let operationCount = 0;

    for (let i = 0; i < hotelUsers.length; i++) {
      const user = hotelUsers[i];

      // Generate a unique user ID
      const userId = `seed_${hotel.id}_user_${i + 1}`;
      const userRef = doc(firestore, 'users_public', userId);

      const userData = {
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: `${user.firstName} ${user.lastName}`,
        profileImageUrl: `https://i.pravatar.cc/300?u=${userId}`, // Random avatar
        bio: user.bio,
        vibes: user.vibes as VibeTagId[],
        marriottBonvoyNumber: null,
        bonvoyPoints: Math.floor(Math.random() * 5000),
        joinedAt: Timestamp.now(),
        lastActiveAt: Timestamp.now(),
        isOnline: Math.random() > 0.3, // 70% online
        totalFriends: Math.floor(Math.random() * 50),
        totalPlans: Math.floor(Math.random() * 20),
        totalPosts: Math.floor(Math.random() * 30),
        verified: user.verified || false,
        currentHotelId: hotel.id,
        age: user.age,
      };

      batch.set(userRef, userData);
      operationCount++;

      // Commit batch if we hit 500 operations
      if (operationCount >= 500) {
        await batch.commit();
        console.log(`    ✅ Committed batch of ${operationCount} users`);
        batch = writeBatch(firestore);
        operationCount = 0;
      }

      totalUsers++;
    }

    // Commit remaining operations
    if (operationCount > 0) {
      await batch.commit();
      console.log(`    ✅ Created ${hotelUsers.length} users for ${hotel.name}`);
    }
  }

  console.log(`\n✅ Total users created: ${totalUsers}`);
}

/**
 * Seed events/plans for all locations
 */
async function seedEvents() {
  console.log('\n📅 Seeding events...');

  let totalEvents = 0;

  for (const hotel of HOTELS) {
    const hotelEvents = SEED_EVENTS[hotel.id as keyof typeof SEED_EVENTS];

    if (!hotelEvents) {
      console.log(`⚠️  No events found for ${hotel.name}`);
      continue;
    }

    console.log(`\n  Creating ${hotelEvents.length} events for ${hotel.name}...`);

    let batch = writeBatch(firestore);
    let operationCount = 0;

    for (let i = 0; i < hotelEvents.length; i++) {
      const event = hotelEvents[i];

      // Get random organizer from this hotel's users
      const hotelUsers = SEED_USERS[hotel.id as keyof typeof SEED_USERS];
      const randomUserIndex = Math.floor(Math.random() * hotelUsers.length);
      const organizerId = `seed_${hotel.id}_user_${randomUserIndex + 1}`;

      // Generate unique event ID
      const eventId = `seed_${hotel.id}_event_${i + 1}`;
      const eventRef = doc(firestore, 'plans', eventId);

      // Random time in next 7 days
      const hoursFromNow = Math.floor(Math.random() * 168) + 2; // 2-170 hours

      const eventData = {
        title: event.title,
        description: event.description,
        organizerId: organizerId,
        organizerName: `${hotelUsers[randomUserIndex].firstName} ${hotelUsers[randomUserIndex].lastName}`,
        hotelId: hotel.id,
        venueName: event.venueName,
        location: event.location,
        startTime: getUpcomingTimestamp(hoursFromNow),
        price: event.price,
        currency: hotel.country === 'USA' ? 'USD' : hotel.country === 'UAE' ? 'AED' : hotel.country === 'Japan' ? 'JPY' : 'EUR',
        capacity: event.capacity,
        attendeeCount: Math.floor(Math.random() * Math.min(event.capacity - 1, 15)),
        attendeeIds: [],
        vibes: event.vibes,
        imageUrl: event.imageUrl || null,
        isSponsored: event.isSponsored || false,
        sponsoredRank: event.sponsoredRank || null,
        bonvoyPoints: event.bonvoyPoints,
        status: 'upcoming' as const,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      batch.set(eventRef, eventData);
      operationCount++;

      if (operationCount >= 500) {
        await batch.commit();
        console.log(`    ✅ Committed batch of ${operationCount} events`);
        batch = writeBatch(firestore);
        operationCount = 0;
      }

      totalEvents++;
    }

    if (operationCount > 0) {
      await batch.commit();
      console.log(`    ✅ Created ${hotelEvents.length} events for ${hotel.name}`);
    }
  }

  console.log(`\n✅ Total events created: ${totalEvents}`);
}

/**
 * Seed social posts for all locations
 */
async function seedPosts() {
  console.log('\n💬 Seeding social posts...');

  let totalPosts = 0;

  for (const hotel of HOTELS) {
    const hotelPosts = SEED_POSTS[hotel.id as keyof typeof SEED_POSTS];

    if (!hotelPosts) {
      console.log(`⚠️  No posts found for ${hotel.name}`);
      continue;
    }

    console.log(`\n  Creating ${hotelPosts.length} posts for ${hotel.name}...`);

    let batch = writeBatch(firestore);
    let operationCount = 0;

    for (let i = 0; i < hotelPosts.length; i++) {
      const post = hotelPosts[i];

      // Get random user from this hotel
      const hotelUsers = SEED_USERS[hotel.id as keyof typeof SEED_USERS];
      const randomUserIndex = Math.floor(Math.random() * hotelUsers.length);
      const authorId = `seed_${hotel.id}_user_${randomUserIndex + 1}`;
      const author = hotelUsers[randomUserIndex];

      // Generate unique post ID
      const postId = `seed_${hotel.id}_post_${i + 1}`;
      const postRef = doc(firestore, 'posts', postId);

      // Random time in last 12 hours
      const hoursAgo = Math.floor(Math.random() * 12);
      const createdAt = new Date();
      createdAt.setHours(createdAt.getHours() - hoursAgo);

      const postData = {
        authorId: authorId,
        authorName: `${author.firstName} ${author.lastName}`,
        authorProfileImage: `https://i.pravatar.cc/300?u=${authorId}`,
        hotelId: hotel.id,
        content: post.content,
        vibes: post.vibes as VibeTagId[],
        type: 'going_out' as const,
        likeCount: Math.floor(Math.random() * 20),
        commentCount: Math.floor(Math.random() * 10),
        likedBy: [],
        createdAt: Timestamp.fromDate(createdAt),
        updatedAt: Timestamp.fromDate(createdAt),
      };

      batch.set(postRef, postData);
      operationCount++;

      if (operationCount >= 500) {
        await batch.commit();
        console.log(`    ✅ Committed batch of ${operationCount} posts`);
        batch = writeBatch(firestore);
        operationCount = 0;
      }

      totalPosts++;
    }

    if (operationCount > 0) {
      await batch.commit();
      console.log(`    ✅ Created ${hotelPosts.length} posts for ${hotel.name}`);
    }
  }

  console.log(`\n✅ Total posts created: ${totalPosts}`);
}

// =============================================================================
// MAIN EXECUTION
// =============================================================================

async function main() {
  console.log('='.repeat(60));
  console.log('🌍 FIRESTORE DATABASE SEEDING SCRIPT');
  console.log('='.repeat(60));
  console.log(`\n📍 Seeding data for ${HOTELS.length} hotel locations...`);
  console.log(`⏰ Started at: ${new Date().toLocaleString()}\n`);

  try {
    // Check if admin user ID is set
    if (ADMIN_USER_ID === 'YOUR_USER_ID_HERE') {
      console.error('\n❌ ERROR: Please set ADMIN_USER_ID in the script before running!');
      console.error('   Get your user ID from Firebase Authentication console.\n');
      process.exit(1);
    }

    // Seed all data
    await seedUsers();
    await seedEvents();
    await seedPosts();

    console.log('\n' + '='.repeat(60));
    console.log('✅ SEEDING COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log(`\n⏰ Finished at: ${new Date().toLocaleString()}`);
    console.log('\n📊 Summary:');
    console.log(`   • ${HOTELS.length} hotel locations`);
    console.log(`   • ${Object.values(SEED_USERS).flat().length} users`);
    console.log(`   • ${Object.values(SEED_EVENTS).flat().length} events`);
    console.log(`   • ${Object.values(SEED_POSTS).flat().length} posts`);
    console.log('\n🎉 Your database is now populated with realistic test data!');
    console.log('   Open your app to see users, events, and posts for each location.\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR during seeding:', error);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Check your Firebase config in .env');
    console.error('   2. Ensure Firestore is enabled in Firebase Console');
    console.error('   3. Check Firestore security rules allow writes');
    console.error('   4. Verify your internet connection\n');
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

export { seedUsers, seedEvents, seedPosts };
