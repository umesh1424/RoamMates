/**
 * Database Seeding Script
 *
 * Run this script to populate Firebase with demo data:
 * - 15 mock users with profiles
 * - 5 hotels (Lisbon, Barcelona, Tulum, Bali, Tokyo)
 * - 100+ events across all hotels
 * - Friendships, conversations, bookings, and posts
 *
 * Usage:
 *   npx ts-node scripts/seedDatabase.ts
 */

import {
  seedUsers,
  seedHotels,
  seedPartners,
  seedPlans,
  seedFriendships,
  seedChats,
  seedBookings,
  seedPosts,
  clearAllData,
  getDemoDataSummary,
} from '../src/lib/firebase/seedData.node';

async function main() {
  console.log('\n🌱 Starting database seeding...\n');

  try {
    // Ask user if they want to clear existing data
    const shouldClear = process.argv.includes('--clear');

    if (shouldClear) {
      console.log('⚠️  Clearing existing demo data...');
      await clearAllData();
      console.log('✅ Existing data cleared\n');
    }

    // Seed data in order
    console.log('1️⃣  Seeding users...');
    await seedUsers();
    console.log('✅ Users seeded\n');

    console.log('2️⃣  Seeding hotels...');
    await seedHotels();
    console.log('✅ Hotels seeded\n');

    console.log('3️⃣  Seeding partner businesses...');
    await seedPartners();
    console.log('✅ Partners seeded\n');

    console.log('4️⃣  Seeding events/plans...');
    await seedPlans();
    console.log('✅ Events seeded\n');

    console.log('5️⃣  Seeding friendships...');
    await seedFriendships();
    console.log('✅ Friendships seeded\n');

    console.log('6️⃣  Seeding conversations...');
    await seedChats();
    console.log('✅ Conversations seeded\n');

    console.log('7️⃣  Seeding bookings...');
    await seedBookings();
    console.log('✅ Bookings seeded\n');

    console.log('8️⃣  Seeding posts...');
    await seedPosts();
    console.log('✅ Posts seeded\n');

    // Show summary
    const summary = await getDemoDataSummary();

    console.log('\n🎉 Database seeding complete!\n');
    console.log('📊 Summary:');
    console.log(`   • ${summary.users} users`);
    console.log(`   • ${summary.hotels} hotels`);
    console.log(`   • ${summary.partners} partner businesses`);
    console.log(`   • ${summary.totalEvents} events`);
    console.log(`   • ${summary.friendships} friendships`);
    console.log(`   • ${summary.chats} conversations`);
    console.log(`   • ${summary.bookings} bookings`);
    console.log(`   • ${summary.posts} posts\n`);

    console.log('🎭 Demo Personas:');
    summary.demoPersonas.forEach((persona, index) => {
      console.log(`   ${index + 1}. ${persona}`);
    });

    console.log('\n✨ You can now test the app with realistic demo data!\n');
    console.log('💡 Demo credentials are in DEMO_MODE_GUIDE.md\n');

  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the script
main()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
