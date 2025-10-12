/**
 * Firebase Index Test Utility
 *
 * Run this file to trigger all queries and automatically generate
 * composite index creation links from Firebase.
 *
 * USAGE:
 * 1. Make sure your .env file has valid Firebase credentials
 * 2. Import and run this in your app (e.g., from App.tsx)
 * 3. Check the console for index creation links
 * 4. Click each link to auto-create the index in Firebase Console
 */

import * as queries from './queries';

/**
 * Test all queries to trigger index creation
 */
export const testAllIndexes = async () => {
  console.log('🔍 Testing Firestore queries to trigger index creation...\n');

  const tests = [
    // Plans queries
    {
      name: 'Public Upcoming Plans',
      fn: () => queries.getPublicUpcomingPlans(5),
    },
    {
      name: 'Plans by Vibes (foodie)',
      fn: () => queries.getPlansByVibes('foodie', 5),
    },
    {
      name: 'Public Plans by Vibes (adventure)',
      fn: () => queries.getPublicPlansByVibes('adventure', 5),
    },
    {
      name: 'Plans by Creator',
      fn: () => queries.getPlansByCreator('test-user-id', 5),
    },
    {
      name: 'Plans by Participant',
      fn: () => queries.getPlansByParticipant('test-user-id', 5),
    },
    {
      name: 'Plans by Hotel',
      fn: () => queries.getPlansByHotel('test-hotel-id', 5),
    },

    // Users queries
    {
      name: 'Online Users at Hotel',
      fn: () => queries.getOnlineUsersAtHotel('test-hotel-id', 5),
    },
    {
      name: 'Online Users by Vibes (wellness)',
      fn: () => queries.getOnlineUsersByVibes('wellness', 5),
    },
    {
      name: 'Verified Users at Hotel',
      fn: () => queries.getVerifiedUsersAtHotel('test-hotel-id', 5),
    },

    // Posts queries
    {
      name: 'Posts by Author',
      fn: () => queries.getPostsByAuthor('test-user-id', 5),
    },
    {
      name: 'Posts by Vibes (nightlife)',
      fn: () => queries.getPostsByVibes('nightlife', 5),
    },
    {
      name: 'Posts by Plan',
      fn: () => queries.getPostsByPlan('test-plan-id', 5),
    },

    // Messages & Chats queries
    {
      name: 'Messages in Chat',
      fn: () => queries.getMessagesInChat('test-chat-id', 10),
    },
    {
      name: 'Unread Messages in Chat',
      fn: () => queries.getUnreadMessagesInChat('test-chat-id', 10),
    },
    {
      name: 'Chats for User',
      fn: () => queries.getChatsForUser('test-user-id', 5),
    },
    {
      name: 'Group Chats for User',
      fn: () => queries.getGroupChatsForUser('test-user-id', 5),
    },

    // Friendships queries
    {
      name: 'Friendships for User',
      fn: () => queries.getFriendshipsForUser('test-user-id', 10),
    },
    {
      name: 'Pending Friend Requests Received',
      fn: () => queries.getPendingFriendRequestsReceived('test-user-id', 5),
    },
    {
      name: 'Pending Friend Requests Sent',
      fn: () => queries.getPendingFriendRequestsSent('test-user-id', 5),
    },

    // Bookings queries
    {
      name: 'Bookings for User',
      fn: () => queries.getBookingsForUser('test-user-id', 5),
    },
    {
      name: 'Verified Bookings for User',
      fn: () => queries.getVerifiedBookingsForUser('test-user-id', 5),
    },

    // Partners queries
    {
      name: 'Partners by Vibes (culture)',
      fn: () => queries.getPartnersByVibes('culture', 5),
    },
    {
      name: 'Partners by Category',
      fn: () => queries.getPartnersByCategory('restaurant', 5),
    },
    {
      name: 'Partners by Hotel',
      fn: () => queries.getPartnersByHotel('test-hotel-id', 5),
    },
  ];

  let successCount = 0;
  let indexLinksFound = 0;

  for (const test of tests) {
    try {
      console.log(`⏳ Testing: ${test.name}...`);
      await test.fn();
      console.log(`✅ ${test.name} - Query executed successfully\n`);
      successCount++;
    } catch (error: any) {
      if (error.message?.includes('index')) {
        console.log(`🔗 ${test.name} - INDEX REQUIRED!`);
        console.log(`📋 ${error.message}\n`);
        indexLinksFound++;

        // Extract the URL from the error message if present
        const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
        if (urlMatch) {
          console.log(`🌐 Click here to create the index:`);
          console.log(`   ${urlMatch[1]}\n`);
        }
      } else {
        console.log(`⚠️  ${test.name} - Error:`, error.message, '\n');
      }
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successful queries: ${successCount}`);
  console.log(`🔗 Indexes to create: ${indexLinksFound}`);
  console.log(`📝 Total tests: ${tests.length}`);
  console.log('='.repeat(60));

  if (indexLinksFound > 0) {
    console.log('\n📌 NEXT STEPS:');
    console.log('1. Click each index creation link above');
    console.log('2. Firebase will auto-populate the index configuration');
    console.log('3. Click "Create Index" in the Firebase Console');
    console.log('4. Wait for indexes to build (may take a few minutes)');
    console.log('5. Re-run this test to verify all indexes are created\n');
  } else if (successCount === tests.length) {
    console.log('\n🎉 All indexes are created! Your Firestore is ready to go!\n');
  }
};

/**
 * Test a specific category of queries
 */
export const testPlanIndexes = () => {
  console.log('Testing Plan queries...');
  return Promise.all([
    queries.getPublicUpcomingPlans(1).catch((e) => console.log('Index needed:', e.message)),
    queries.getPlansByVibes('foodie', 1).catch((e) => console.log('Index needed:', e.message)),
    queries.getPublicPlansByVibes('adventure', 1).catch((e) =>
      console.log('Index needed:', e.message)
    ),
  ]);
};

export const testUserIndexes = () => {
  console.log('Testing User queries...');
  return Promise.all([
    queries
      .getOnlineUsersAtHotel('test-hotel', 1)
      .catch((e) => console.log('Index needed:', e.message)),
    queries
      .getOnlineUsersByVibes('wellness', 1)
      .catch((e) => console.log('Index needed:', e.message)),
  ]);
};

export const testPostIndexes = () => {
  console.log('Testing Post queries...');
  return Promise.all([
    queries
      .getPostsByAuthor('test-user', 1)
      .catch((e) => console.log('Index needed:', e.message)),
    queries
      .getPostsByVibes('nightlife', 1)
      .catch((e) => console.log('Index needed:', e.message)),
  ]);
};

export const testChatIndexes = () => {
  console.log('Testing Chat/Message queries...');
  return Promise.all([
    queries
      .getMessagesInChat('test-chat', 1)
      .catch((e) => console.log('Index needed:', e.message)),
    queries.getChatsForUser('test-user', 1).catch((e) => console.log('Index needed:', e.message)),
  ]);
};

/**
 * Quick test with a single query
 */
export const quickTest = async () => {
  console.log('🔍 Running quick index test...\n');

  try {
    await queries.getPublicUpcomingPlans(1);
    console.log('✅ Query successful - Index already exists or not needed\n');
  } catch (error: any) {
    if (error.message?.includes('index')) {
      console.log('🔗 Index creation needed!\n');
      console.log(error.message, '\n');

      const urlMatch = error.message.match(/(https:\/\/console\.firebase\.google\.com[^\s]+)/);
      if (urlMatch) {
        console.log('Click this link to create the index:');
        console.log(urlMatch[1], '\n');
      }
    } else {
      console.log('⚠️  Error:', error.message, '\n');
    }
  }
};
