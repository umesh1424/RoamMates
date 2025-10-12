# Seed Data Guide

This guide explains how to populate your Firestore database with realistic test data for all 8 hotel locations.

---

## Overview

The seed data system provides realistic test data for development and testing:

- **8 Hotel Locations**: Lisbon, Barcelona, Tulum, Bali, Tokyo, Paris, Dubai, NYC
- **80 Users**: 10 unique users per hotel location with diverse profiles
- **40 Events/Plans**: 5 curated events per location (tours, activities, social gatherings)
- **40 Venues**: 5 restaurants/bars per location
- **40 Social Posts**: 5 "going out" posts per location

---

## Files

### 1. `/src/lib/data/seedData.ts`
Contains all seed data organized by location:
- `HOTELS` - Hotel metadata with timezones
- `SEED_USERS` - User profiles for each location
- `SEED_EVENTS` - Events and activities
- `SEED_VENUES` - Restaurants, bars, venues
- `SEED_POSTS` - Social "going out" posts
- Helper functions for timestamps and randomization

### 2. `/src/lib/scripts/seedFirestore.ts`
Script to upload all seed data to Firestore. Creates:
- `users_public` collection documents
- `plans` collection documents
- `posts` collection documents

---

## How to Run the Seeding Script

### Prerequisites

1. **Firebase Project Setup**
   - Ensure Firebase is configured in your `.env` file
   - Firestore must be enabled in Firebase Console
   - Check that security rules allow writes

2. **User Authentication**
   - You need to be logged in to Firebase Auth
   - Get your user ID from Firebase Console > Authentication

### Steps

#### Step 1: Update Admin User ID

Open `/src/lib/scripts/seedFirestore.ts` and replace the placeholder:

```typescript
// Line 46
const ADMIN_USER_ID = 'YOUR_USER_ID_HERE';
```

Replace with your actual Firebase Auth user ID:

```typescript
const ADMIN_USER_ID = 'abc123xyz456...';
```

#### Step 2: Run the Script

There are two ways to run the seeding script:

**Option A: Via ts-node (Recommended)**
```bash
npx ts-node src/lib/scripts/seedFirestore.ts
```

**Option B: Create npm script**

Add to `package.json`:
```json
{
  "scripts": {
    "seed": "ts-node src/lib/scripts/seedFirestore.ts"
  }
}
```

Then run:
```bash
npm run seed
```

#### Step 3: Verify in Firebase Console

1. Open [Firebase Console](https://console.firebase.google.com)
2. Navigate to Firestore Database
3. Check that collections have been created:
   - `users_public` - Should have ~80 documents
   - `plans` - Should have ~40 documents
   - `posts` - Should have ~40 documents

---

## What Gets Created

### Users (users_public collection)

Each user document contains:
```typescript
{
  firstName: string,
  lastName: string,
  displayName: string,
  profileImageUrl: string,        // Random avatar
  bio: string,                     // Location-specific bio
  vibes: string[],                 // Array of vibe tags
  marriottBonvoyNumber: null,
  bonvoyPoints: number,            // Random 0-5000
  joinedAt: Timestamp,
  lastActiveAt: Timestamp,
  isOnline: boolean,               // 70% chance true
  totalFriends: number,            // Random 0-50
  totalPlans: number,              // Random 0-20
  totalPosts: number,              // Random 0-30
  verified: boolean,
  currentHotelId: string,          // e.g., 'marriott-lisbon'
  age: number
}
```

**User IDs follow pattern**: `seed_marriott-lisbon_user_1`, `seed_marriott-tokyo_user_3`, etc.

### Events (plans collection)

Each event document contains:
```typescript
{
  title: string,                   // e.g., "Sunset Fado Night in Alfama"
  description: string,
  organizerId: string,             // Random user from same hotel
  organizerName: string,
  hotelId: string,
  venueName: string,
  location: string,
  startTime: Timestamp,            // Random time in next 7 days
  price: number,
  currency: string,                // USD, EUR, AED, JPY based on location
  capacity: number,
  attendeeCount: number,           // Random 0-15
  attendeeIds: string[],
  vibes: string[],
  imageUrl: string | null,
  isSponsored: boolean,
  sponsoredRank: number | null,
  bonvoyPoints: number,
  status: 'upcoming',
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Event IDs follow pattern**: `seed_marriott-paris_event_1`, etc.

### Posts (posts collection)

Each post document contains:
```typescript
{
  authorId: string,                // Random user from same hotel
  authorName: string,
  authorProfileImage: string,
  hotelId: string,
  content: string,                 // e.g., "Who's down for drinks in Bairro Alto tonight?"
  vibes: string[],
  type: 'going_out',
  likeCount: number,               // Random 0-20
  commentCount: number,            // Random 0-10
  likedBy: string[],
  createdAt: Timestamp,            // Random time in last 12 hours
  updatedAt: Timestamp
}
```

**Post IDs follow pattern**: `seed_marriott-bali_post_1`, etc.

---

## Sample Data by Location

### Lisbon (marriott-lisbon)
- **Users**: Sofia (food tour guide), Miguel (surf instructor), Emma (art student)
- **Events**: Sunset Fado Night, Pastel de Nata Baking, Tram 28 Photo Walk
- **Venues**: Time Out Market, PARK Bar, Cervejaria Ramiro
- **Posts**: "Who's down for drinks in Bairro Alto tonight?"

### Barcelona (marriott-barcelona)
- **Users**: Carlos (tapas guide), Laura (flamenco dancer), David (photographer)
- **Events**: Sagrada Familia Tour, Tapas & Flamenco, Paella Cooking Workshop
- **Venues**: El Xampanyet, Paradiso, La Boqueria
- **Posts**: "Tapas crawl through El Born tonight, let's go!"

### Tulum (marriott-tulum)
- **Users**: Diego (cenote diving instructor), Camila (yoga teacher), Jake (photographer)
- **Events**: Cenote Diving, Sunrise Yoga, Mayan Ruins Tour
- **Venues**: Hartwood, Papaya Playa Project, El Asadero
- **Posts**: "Sunrise yoga on the beach tomorrow, all welcome!"

### Bali (marriott-bali)
- **Users**: Made (tour guide), Sarah (yoga teacher), Liam (surf coach)
- **Events**: Mount Batur Trek, Balinese Cooking Class, Yoga Retreat
- **Venues**: Locavore, Potato Head Beach Club, Warung Biah Biah
- **Posts**: "Sunrise trek up Mount Batur tomorrow 3am, who's brave?"

### Tokyo (marriott-tokyo)
- **Users**: Yuki (food blogger), Kenji (tech entrepreneur), Hiroshi (sake sommelier)
- **Events**: Tsukiji Fish Market Tour, Karaoke Night, Sake Tasting
- **Venues**: Tsukiji Market, Robot Restaurant, Ichiran Ramen
- **Posts**: "Ramen crawl through Shinjuku tonight, let's do this!"

### Paris (marriott-paris)
- **Users**: Antoine (sommelier), Chloé (fashion designer), Amélie (pastry chef)
- **Events**: Wine & Cheese Pairing, Macaron Baking, Eiffel Tower Picnic
- **Venues**: Le Comptoir du Relais, Harry's New York Bar, Angelina
- **Posts**: "Wine tasting in Le Marais tonight, who's classy?"

### Dubai (marriott-dubai)
- **Users**: Ahmed (hospitality consultant), Layla (personal shopper), Marcus (safari guide)
- **Events**: Desert Safari & BBQ, Burj Khalifa Tour, Yacht Cruise
- **Venues**: At.mosphere, Zuma, White Dubai
- **Posts**: "Desert safari tonight, who's ready for dune bashing??"

### NYC (marriott-nyc)
- **Users**: Michael (food tour guide), Jessica (Broadway actress), David (jazz club owner)
- **Events**: Broadway Show & Dinner, NYC Food Tour, Brooklyn Art Tour
- **Venues**: Katz's Deli, The Dead Rabbit, Levain Bakery
- **Posts**: "Rooftop bar crawl through Manhattan tonight, let's go!"

---

## Customization

### Adding More Users

Edit `/src/lib/data/seedData.ts`:

```typescript
export const SEED_USERS = {
  'marriott-lisbon': [
    // ... existing users
    {
      firstName: 'Your',
      lastName: 'Name',
      vibes: ['adventure', 'foodie'],
      bio: 'Your bio here',
      age: 25,
      verified: false
    },
  ],
};
```

### Adding More Events

```typescript
export const SEED_EVENTS = {
  'marriott-barcelona': [
    // ... existing events
    {
      title: 'Your Event Title',
      description: 'Event description',
      venueName: 'Venue Name',
      location: 'Barcelona',
      price: 25,
      capacity: 20,
      bonvoyPoints: 300,
      vibes: ['culture', 'art'],
    },
  ],
};
```

### Changing Timestamps

Events are created with random times in the next 7 days. To change this:

```typescript
// In seedFirestore.ts, line ~181
const hoursFromNow = Math.floor(Math.random() * 168) + 2; // 2-170 hours (7 days)
```

Change to 14 days:
```typescript
const hoursFromNow = Math.floor(Math.random() * 336) + 2; // 2-338 hours (14 days)
```

---

## Troubleshooting

### Error: "ADMIN_USER_ID not set"
- **Cause**: You forgot to update the ADMIN_USER_ID constant
- **Fix**: Set your Firebase Auth user ID in `seedFirestore.ts` line 46

### Error: "Firebase config not found"
- **Cause**: Missing or incorrect `.env` file
- **Fix**: Ensure `.env` contains valid Firebase config:
  ```
  EXPO_PUBLIC_FIREBASE_API_KEY=...
  EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
  EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
  EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
  EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
  EXPO_PUBLIC_FIREBASE_APP_ID=...
  ```

### Error: "Permission denied"
- **Cause**: Firestore security rules block writes
- **Fix**: Temporarily set rules to allow writes:
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read, write: if request.auth != null;
      }
    }
  }
  ```

### Error: "Module not found: ts-node"
- **Cause**: ts-node not installed
- **Fix**: Install ts-node:
  ```bash
  npm install --save-dev ts-node
  ```

### Duplicate Data Warning
- **Issue**: Running the script multiple times creates duplicate data
- **Fix**: Delete collections in Firebase Console before re-running
- **Prevention**: Run the script only once per environment

---

## Data Reset

To clear all seed data and start fresh:

### Option 1: Firebase Console (Manual)
1. Go to Firebase Console > Firestore
2. Delete entire collections:
   - `users_public`
   - `plans`
   - `posts`
3. Re-run seeding script

### Option 2: Script (Automatic)

Create a delete script at `/src/lib/scripts/clearFirestore.ts`:

```typescript
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { firestore } from '../firebase/config';

async function clearCollection(collectionName: string) {
  const snapshot = await getDocs(collection(firestore, collectionName));
  const batch = [];

  for (const document of snapshot.docs) {
    batch.push(deleteDoc(doc(firestore, collectionName, document.id)));
  }

  await Promise.all(batch);
  console.log(`✅ Cleared ${collectionName}`);
}

async function main() {
  await clearCollection('users_public');
  await clearCollection('plans');
  await clearCollection('posts');
  console.log('🎉 All seed data cleared!');
}

main();
```

Run with:
```bash
npx ts-node src/lib/scripts/clearFirestore.ts
```

---

## Production Notes

⚠️ **IMPORTANT**: This seed data is for **DEVELOPMENT ONLY**

### Before Production:

1. **Remove seed users**
   - Seed user IDs start with `seed_` prefix
   - Delete all documents with IDs matching `seed_*` pattern

2. **Remove test data**
   - Delete all plans and posts with seed user authors
   - Clear test events

3. **Update security rules**
   - Restrict writes to authenticated users only
   - Add proper validation rules

4. **Disable seeding script**
   - Remove npm script from package.json
   - Or add environment check to prevent running in production

### Production Data Strategy:

Instead of seed data, consider:
- Real user onboarding creates profiles
- Hotel staff create events via admin panel
- Users create authentic social posts
- Analytics track engagement and growth

---

## Next Steps

After seeding your database:

1. **Test the Feed Screen**
   - Open the app
   - Navigate to Feed tab
   - You should see users, events, and posts from your selected hotel

2. **Test Discovery Features**
   - Filter by vibes
   - Sort by relevance/recent/popular
   - Send friend requests

3. **Test Location Switching**
   - Update your profile's `currentHotelId`
   - Refresh feed to see location-specific content

4. **Test Events**
   - View event details
   - RSVP to events
   - See attendee lists

5. **Customize Data**
   - Edit seed data to match your testing needs
   - Add more users/events for specific scenarios
   - Create edge cases for testing

---

## Support

If you encounter issues:

1. Check Firebase Console for errors
2. Review Firestore security rules
3. Verify `.env` configuration
4. Check console logs for detailed error messages

For questions about the seed data structure or script, refer to:
- `/src/lib/data/seedData.ts` - Data definitions
- `/src/lib/scripts/seedFirestore.ts` - Seeding logic
- Firebase Firestore documentation

---

## Summary

The seed data system provides a complete, realistic dataset for development:
- ✅ 80 diverse users across 8 locations
- ✅ 40 location-specific events
- ✅ 40 venues and restaurants
- ✅ 40 social posts
- ✅ Automated seeding script
- ✅ Location-aware feed system

Run the seeding script once to populate your database, then start building and testing your social travel features!
