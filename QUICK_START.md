# Marriott Connect - Quick Start

Get your app running in 5 minutes!

## Prerequisites

- ✅ Node.js installed
- ✅ Expo Go app on your phone (or iOS Simulator / Android Emulator)
- ✅ Firebase account

## 5-Minute Setup

### 1️⃣ Configure Firebase (2 minutes)

```bash
# Open the .env file
open .env

# Or use any text editor
code .env
```

Fill in your Firebase credentials from [Firebase Console](https://console.firebase.google.com):
- Get these from: Project Settings → Your apps → Config

### 2️⃣ Enable Firebase Services (2 minutes)

In [Firebase Console](https://console.firebase.google.com):

1. **Authentication** → Get Started → Enable Email/Password
2. **Firestore Database** → Create Database → Production mode
3. **Storage** → Get Started → Production mode
4. **Firestore Rules** → Copy from `src/lib/firebase/SECURITY_RULES.md` → Publish

### 3️⃣ Start the App (1 minute)

```bash
# Start Expo development server
npm start

# Then press:
# - 'i' for iOS Simulator
# - 'a' for Android Emulator
# - Scan QR code with Expo Go app
```

### 4️⃣ Create Indexes (automatic)

1. Press the **"Test & Create Indexes"** button in the app
2. Check your terminal for index creation links
3. Click each link → Click "Create Index" in Firebase Console
4. Wait 1-5 minutes for indexes to build

**Done!** 🎉

---

## What's Included

### ✅ Firebase Configuration
- `/src/lib/firebase/config.ts` - Firebase initialization with offline persistence
- `.env` - Environment variables (fill in your credentials)

### ✅ TypeScript Types
- `/src/lib/types.ts` - Complete type definitions for all 10 Firestore collections

### ✅ Security Rules
- `/src/lib/firebase/SECURITY_RULES.md` - Production-ready security rules

### ✅ Composite Indexes
- `/src/lib/firebase/COMPOSITE_INDEXES.md` - Complete index documentation
- `firestore.indexes.json` - Firebase CLI configuration
- `/src/lib/firebase/queries.ts` - 24+ query functions
- `/src/lib/firebase/test-indexes.ts` - Automatic index creation utility

### ✅ App Configuration
- `app.json` - Expo configuration with all permissions
- `/src/constants/theme.ts` - Marriott brand colors and 12 vibe tags

---

## File Structure

```
marriott-connect/
├── src/
│   ├── lib/
│   │   ├── firebase/
│   │   │   ├── config.ts           ← Firebase initialization
│   │   │   ├── queries.ts          ← Query functions
│   │   │   ├── test-indexes.ts     ← Index testing utility
│   │   │   ├── SECURITY_RULES.md   ← Security rules
│   │   │   └── COMPOSITE_INDEXES.md ← Index documentation
│   │   └── types.ts                ← TypeScript types
│   └── constants/
│       └── theme.ts                ← Colors, typography, vibes
├── .env                            ← Firebase credentials (fill this in!)
├── .env.example                    ← Template
├── App.tsx                         ← Main app with index test button
├── app.json                        ← Expo configuration
├── firestore.indexes.json          ← Firebase CLI indexes
├── FIREBASE_SETUP_GUIDE.md         ← Detailed setup guide
└── QUICK_START.md                  ← This file
```

---

## Firestore Collections

Your database will have 10 collections:

1. **users_public** - Public profiles (visible to all users)
2. **users_private** - Private data (email, settings)
3. **friendships** - Active friend connections
4. **friend_requests** - Pending friend requests
5. **plans** - Events, activities, meetups
6. **bookings** - Hotel reservations
7. **posts** - Social posts and updates
8. **chats** - Chat conversations
9. **messages** - Individual messages
10. **partners** - Local businesses and experiences

---

## Key Features Ready to Build

The foundation is ready for:

- 🔐 User authentication
- 👥 Friend system
- 📅 Event planning
- 💬 Real-time chat
- 📍 Location-based discovery
- 🏨 Hotel check-ins
- 🎯 Vibe-based matching
- 🌟 Marriott Bonvoy points

---

## Important Commands

```bash
# Start development server
npm start

# Run on specific platform
npm run ios        # iOS Simulator (Mac only)
npm run android    # Android Emulator
npm run web        # Web browser (experimental)

# Clear cache
npx expo start --clear

# Install new dependencies (always use npx expo install)
npx expo install package-name
```

---

## Vibe Tags (12 total)

Your app includes these vibe categories:
- 🍽️ Foodie
- ⛰️ Adventure
- 🎉 Nightlife
- 🎭 Culture
- 🧘 Wellness
- 💼 Business
- 🛍️ Shopping
- 🌿 Nature
- 🏖️ Beach
- 💪 Fitness
- 🎨 Art
- 🎵 Music

---

## Brand Colors

- **Primary Purple**: `#6B4EFF` (Marriott Connect brand)
- **Marriott Burgundy**: `#8B1A3A`
- **Marriott Gold**: `#B8935C`
- **Accent Pink**: `#FF6B9D`

---

## Environment Variables

Required in `.env`:
```env
FIREBASE_API_KEY=your_key_here
FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

---

## Next Development Steps

After completing setup:

### Phase 1: Authentication
- [ ] Sign up screen
- [ ] Sign in screen
- [ ] Email verification
- [ ] Password reset

### Phase 2: Onboarding
- [ ] Welcome screen
- [ ] Profile creation (name, photo, bio)
- [ ] Vibe selection (min 3, max 5)
- [ ] Location permissions

### Phase 3: Main Navigation
- [ ] Bottom tab navigator
- [ ] Discover tab (find users & plans)
- [ ] Plans tab (your events)
- [ ] Chats tab (messages)
- [ ] Profile tab (settings)

### Phase 4: Core Features
- [ ] User discovery feed
- [ ] Plan creation
- [ ] QR code check-in
- [ ] Real-time messaging
- [ ] Friend requests

---

## Getting Help

- 📖 **Detailed Guide**: See `FIREBASE_SETUP_GUIDE.md`
- 🔒 **Security Rules**: See `src/lib/firebase/SECURITY_RULES.md`
- 📊 **Indexes**: See `src/lib/firebase/COMPOSITE_INDEXES.md`
- 📚 **Expo Docs**: https://docs.expo.dev
- 🔥 **Firebase Docs**: https://firebase.google.com/docs

---

## Troubleshooting

**App won't start?**
```bash
rm -rf node_modules
npm install
npx expo start --clear
```

**Firebase errors?**
- Check `.env` has real values (not placeholders)
- Verify Firebase services are enabled
- Ensure security rules are published

**"The query requires an index"?**
- This is expected! Click the link to create the index
- Or press "Test & Create Indexes" button in the app

---

You're all set! Start building your social travel app. 🚀
