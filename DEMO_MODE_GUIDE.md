# Demo Mode Guide

Complete guide to using demo mode and seed data in RoamMates.

## Table of Contents

- [Quick Start](#quick-start)
- [What is Demo Mode?](#what-is-demo-mode)
- [Seeding Demo Data](#seeding-demo-data)
- [Demo Personas](#demo-personas)
- [Developer Settings Screen](#developer-settings-screen)
- [Programmatic Usage](#programmatic-usage)
- [Auto-Fill Forms](#auto-fill-forms)
- [Troubleshooting](#troubleshooting)

---

## Quick Start

### 1. Access Developer Settings

Navigate to: **Settings > Developer Options**

Or import the screen directly:
```tsx
import DeveloperSettingsScreen from '@/screens/DeveloperSettingsScreen';
```

### 2. Enable Demo Mode

Toggle **Enable Demo Mode** switch in Developer Settings.

### 3. Seed Demo Data

Tap **Seed All Demo Data** button. This will populate:
- 15 demo users with complete profiles
- 5 hotels (Lisbon, Barcelona, Tulum, Bali, Tokyo)
- 100+ events across all hotels
- 20+ friendships between users
- 10+ chat conversations with messages
- Sample bookings and posts

### 4. Log In as Demo User

Use any of these credentials:

| Persona | Email | Password |
|---------|-------|----------|
| Sarah | sarah.chen@demo.com | demo123 |
| Mike | mike.rodriguez@demo.com | demo123 |
| Jenny | jenny.park@demo.com | demo123 |
| Alex | alex.tanaka@demo.com | demo123 |

---

## What is Demo Mode?

Demo mode is a feature that helps with:
- **Testing**: Quickly test features with realistic data
- **Demos**: Show the app to stakeholders with populated content
- **Development**: Avoid manual data entry during development
- **Onboarding**: Help new developers understand the app structure

### Demo Mode Features

When demo mode is enabled:

1. **Auto-Fill Forms** (optional)
   - Forms pre-populate with realistic data
   - Speeds up testing workflows
   - Can be toggled on/off

2. **Skip Animations** (optional)
   - Faster navigation during testing
   - Reduces time waiting for animations
   - Can be toggled on/off

3. **Debug Info** (optional)
   - Shows technical information on screens
   - Displays API calls and state changes
   - Useful for development
   - Can be toggled on/off

4. **Demo Persona Selection**
   - Choose which demo user's data to use
   - Affects auto-fill form data
   - Switch between Sarah, Mike, Jenny, or Alex

---

## Seeding Demo Data

### What Gets Seeded?

#### Users (15 total)
- **Demo Personas**: Sarah, Mike, Jenny, Alex (4 users)
- **Additional Users**: 11 more users with diverse profiles
- **Attributes**: Name, age, gender, vibes, bio, verification level, location

#### Hotels (5 total)
- Tagus Lantern Hotel (Portugal)
- Cobalt Courtyard Hotel (Spain)
- Ceiba Tide Hotel (Mexico)
- Fern and Reef Hotel (Indonesia)
- Paper Crane Court Hotel (Japan)

Each hotel includes:
- Coordinates and address
- Hotel ID for event association

#### Events (100+ total, ~20 per hotel)

**Hotel Events** (Official hotel events):
- Welcome Reception
- Rooftop Yoga
- Pool Party
- Wine Tasting Evening
- Live Music Night
- Cooking Class

**Partner Events** (Third-party activities):
- Street Food Tour
- Surfing Lessons
- City Walking Tour
- Sunset Boat Cruise
- Local Restaurant Dinner
- Museum Visit
- Beach Volleyball
- Nightlife Tour
- Yoga Retreat
- Photography Walk
- Cycling Tour
- Coffee Tasting
- Spa Day
- Karaoke Night

Events include:
- Realistic times (next 7 days)
- Varied prices ($0-$150)
- Capacity and current RSVPs
- Categories and vibe tags

#### Friendships (20+ connections)
- Sarah's friend network (5 friends)
- Other persona connections
- Random friendships between users

#### Chat Conversations (10+ threads)
- Pre-populated messages
- Recent timestamps
- Read/unread status

### Seeding Process

#### Via Developer Settings Screen
1. Open Developer Settings
2. Tap "Seed All Demo Data"
3. Confirm the action
4. Wait for completion (5-10 seconds)
5. View data summary

#### Programmatically
```tsx
import { seedAll, getDemoDataSummary } from '@/lib/firebase/seedData';

// Seed all data
await seedAll();

// Check what was seeded
const summary = await getDemoDataSummary();
console.log(summary);
// Output:
// {
//   totalUsers: 15,
//   totalHotels: 5,
//   totalEvents: 100,
//   totalFriendships: 20,
//   totalChats: 10,
//   onlineUsers: 8,
//   verifiedUsers: 12
// }
```

### Clearing Demo Data

⚠️ **Warning**: This deletes ALL data from Firebase. Cannot be undone!

#### Via Developer Settings Screen
1. Open Developer Settings
2. Tap "Clear All Data"
3. Confirm the destructive action
4. Data is deleted from Firebase

#### Programmatically
```tsx
import { clearAllData } from '@/lib/firebase/seedData';

await clearAllData();
```

---

## Demo Personas

### Sarah Chen
- **Age**: 23
- **Location**: Lisbon, Portugal
- **Hometown**: San Francisco, USA
- **Vibes**: Foodie, Culture, Nightlife
- **Verification**: Gold
- **Bio**: "Solo traveler exploring Europe! Love finding hidden food gems and making new friends."
- **Status**: "First time in Lisbon! 🇵🇹"
- **Friends**: 5 (Jenny, Mike, Carlos, Emma, Sofia)
- **Use Case**: Main demo persona, active social traveler

### Mike Rodriguez
- **Age**: 25
- **Location**: Barcelona, Spain
- **Hometown**: Miami, USA
- **Vibes**: Adventure, Beach, Fitness
- **Verification**: Silver
- **Bio**: "Beach lover and adventure seeker. Always up for water sports!"
- **Status**: "Surfing every day 🏄"
- **Friends**: 3 (Sarah, James, David)
- **Use Case**: Fitness-focused traveler

### Jenny Park
- **Age**: 24
- **Location**: Lisbon, Portugal
- **Hometown**: Seoul, South Korea
- **Vibes**: Wellness, Nature, Culture
- **Verification**: Gold
- **Bio**: "Wellness enthusiast and nature lover. Yoga teacher on sabbatical."
- **Status**: "Yoga at sunrise 🧘‍♀️"
- **Friends**: 3 (Sarah, Lisa, Aiko)
- **Use Case**: Wellness-focused traveler

### Alex Tanaka
- **Age**: 26
- **Location**: Tokyo, Japan
- **Hometown**: Tokyo, Japan
- **Vibes**: Nightlife, Music, Art
- **Verification**: Silver
- **Bio**: "DJ and music producer. Love exploring nightlife and art scenes."
- **Status**: "Tokyo nights 🌃"
- **Friends**: 2 (working at home hotel)
- **Use Case**: Nightlife and culture enthusiast

---

## Developer Settings Screen

The Developer Settings screen provides a centralized interface for managing demo mode.

### Features

#### Demo Mode Controls
- **Enable Demo Mode**: Master toggle for demo features
- **Skip Animations**: Speed up testing
- **Auto-Fill Forms**: Pre-populate form fields
- **Show Debug Info**: Display technical details

#### Persona Selection
- Choose default persona (Sarah, Mike, Jenny, Alex)
- Affects auto-fill data
- Quick switch buttons

#### Seed Data Management
- **Seed All Demo Data**: Populate database
- **View Data Summary**: See what's seeded
- **Clear All Data**: Reset database (destructive)

#### Demo Credentials
- Quick reference for login credentials
- Copy-paste friendly format
- Shows email, password, and user ID

### Access Pattern

Add to your navigation:
```tsx
// In your settings navigation
<Stack.Screen
  name="DeveloperSettings"
  component={DeveloperSettingsScreen}
  options={{ title: 'Developer Settings' }}
/>
```

Or create a debug menu:
```tsx
// Debug menu in Settings
{__DEV__ && (
  <TouchableOpacity onPress={() => navigation.navigate('DeveloperSettings')}>
    <Text>Developer Options</Text>
  </TouchableOpacity>
)}
```

---

## Programmatic Usage

### Check if Demo Mode is Enabled

```tsx
import { isDemoModeEnabled } from '@/constants/demoMode';

const isDemo = await isDemoModeEnabled();
if (isDemo) {
  // Show demo-specific UI
}
```

### Enable/Disable Demo Mode

```tsx
import { enableDemoMode, disableDemoMode } from '@/constants/demoMode';

// Enable
await enableDemoMode();

// Disable
await disableDemoMode();
```

### Get Demo Configuration

```tsx
import { getDemoConfig } from '@/constants/demoMode';

const config = await getDemoConfig();
console.log(config);
// {
//   enabled: true,
//   skipAnimations: false,
//   autoFillForms: true,
//   showDebugInfo: false,
//   defaultPersona: 'sarah'
// }
```

### Save Demo Configuration

```tsx
import { saveDemoConfig } from '@/constants/demoMode';

await saveDemoConfig({
  enabled: true,
  skipAnimations: true,
  autoFillForms: true,
  showDebugInfo: true,
  defaultPersona: 'mike',
});
```

### Get Demo Credentials

```tsx
import { getDemoCredentials } from '@/constants/demoMode';

const credentials = await getDemoCredentials();
// Returns credentials for current persona
// { email: 'sarah.chen@demo.com', password: 'demo123', userId: 'user_sarah_001' }
```

---

## Auto-Fill Forms

When auto-fill is enabled, forms can be pre-populated with demo data.

### Available Demo Form Data

```tsx
import { DEMO_FORM_DATA } from '@/constants/demoMode';

// Onboarding data
DEMO_FORM_DATA.displayName // 'Sarah Chen'
DEMO_FORM_DATA.age // 23
DEMO_FORM_DATA.gender // 'female'
DEMO_FORM_DATA.hometown // 'San Francisco, USA'
DEMO_FORM_DATA.vibes // ['foodie', 'culture', 'nightlife']
DEMO_FORM_DATA.bio // 'Solo traveler exploring Europe!'
DEMO_FORM_DATA.statusMessage // 'First time in Lisbon! 🇵🇹'

// Post creation
DEMO_FORM_DATA.postText // 'Excited to explore Lisbon today!'

// Event creation
DEMO_FORM_DATA.eventTitle // 'Group Dinner at Local Restaurant'
DEMO_FORM_DATA.eventDescription // 'Let\'s try authentic Portuguese cuisine together!'
DEMO_FORM_DATA.eventLocation // 'Alfama District'

// Messaging
DEMO_FORM_DATA.messageText // 'Hey! Want to meet up later?'
```

### Implementing Auto-Fill

```tsx
import { useEffect, useState } from 'react';
import { getDemoConfig, DEMO_FORM_DATA } from '@/constants/demoMode';

function OnboardingForm() {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    autoFillIfEnabled();
  }, []);

  const autoFillIfEnabled = async () => {
    const config = await getDemoConfig();
    if (config.enabled && config.autoFillForms) {
      setName(DEMO_FORM_DATA.displayName);
      setBio(DEMO_FORM_DATA.bio);
    }
  };

  return (
    <View>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Name"
      />
      <TextInput
        value={bio}
        onChangeText={setBio}
        placeholder="Bio"
      />
    </View>
  );
}
```

---

## Troubleshooting

### Demo data not appearing after seeding

**Issue**: Seeding completes but data doesn't show up

**Solutions**:
1. Check if you're connected to Firebase
2. Verify Firebase rules allow writes
3. Check console for errors
4. Try clearing and re-seeding

```tsx
// Clear and re-seed
await clearAllData();
await seedAll();
```

### Can't log in with demo credentials

**Issue**: Login fails with demo email/password

**Solutions**:
1. Make sure Firebase Authentication is set up
2. Demo users need to be created in Firebase Auth (not just Firestore)
3. Create auth users manually or via Firebase Admin SDK

```tsx
// Check if user exists in Auth
import { auth } from '@/lib/firebase';
const user = auth.currentUser;
console.log(user);
```

### Auto-fill not working

**Issue**: Forms not pre-populating

**Solutions**:
1. Check if demo mode is enabled
2. Verify auto-fill is toggled on
3. Make sure form component calls `getDemoConfig()`

```tsx
const config = await getDemoConfig();
console.log('Auto-fill enabled:', config.autoFillForms);
```

### Events not showing realistic times

**Issue**: Events appear at wrong times

**Solution**: Events are generated relative to "now". If you seed data and wait days, they'll be in the past.

```tsx
// Re-seed to get fresh dates
await clearAllData();
await seedAll();
```

### Too many background processes

**Issue**: Firebase batch operations failing

**Solution**: Seed data uses batched writes (500 operations per batch). If hitting limits, reduce batch size in `seedData.ts`.

```tsx
// In seedData.ts
const BATCH_SIZE = 250; // Reduce from 500
```

---

## Best Practices

### Development Workflow

1. **Enable demo mode at start of development**
   - Seed data once
   - Use throughout development
   - Re-seed when data structure changes

2. **Disable demo mode for production builds**
   ```tsx
   // In app config
   const ENABLE_DEMO_FEATURES = __DEV__;
   ```

3. **Use different personas for testing**
   - Sarah: Social features
   - Mike: Fitness/sports features
   - Jenny: Wellness features
   - Alex: Nightlife/culture features

4. **Clear data when testing edge cases**
   - Empty states
   - First-time user experience
   - Onboarding flows

### Testing Scenarios

#### Empty States
```tsx
await clearAllData();
// Test NoFriendsEmpty, NoEventsEmpty, etc.
```

#### Populated Experience
```tsx
await seedAll();
// Test feed, search, recommendations
```

#### Specific Persona Testing
```tsx
await saveDemoConfig({ defaultPersona: 'mike' });
// Test from Mike's perspective
```

---

## Additional Resources

- [State Components Guide](./STATES_GUIDE.md) - Empty states, errors, loading
- [Firebase Setup Guide](./FIREBASE_SETUP_GUIDE.md) - Firebase configuration
- [Onboarding Flow](./ONBOARDING_FLOW.md) - Onboarding implementation

---

## Support

If you encounter issues with demo mode or seed data:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review console logs for errors
3. Verify Firebase connection and rules
4. Try clearing and re-seeding data
5. Check that all required dependencies are installed

For questions or issues, contact the development team.
