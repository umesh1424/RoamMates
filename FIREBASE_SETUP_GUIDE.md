# Firebase Setup Guide - Automatic Index Creation

This guide walks you through Option A: Automatic composite index creation for your Marriott Connect app.

## Step 1: Get Your Firebase Credentials

1. Go to the [Firebase Console](https://console.firebase.google.com)
2. Create a new project or select your existing "Marriott Connect" project
3. Click the ⚙️ (gear icon) → **Project Settings**
4. Scroll down to **Your apps** section
5. Click **Add app** → Select **Web** (</> icon)
6. Register your app with nickname "Marriott Connect Web"
7. Copy the configuration values

## Step 2: Configure Environment Variables

Open your `.env` file and fill in the Firebase credentials:

```env
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=marriott-connect-xxxxx.firebaseapp.com
FIREBASE_PROJECT_ID=marriott-connect-xxxxx
FIREBASE_STORAGE_BUCKET=marriott-connect-xxxxx.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abcdef...
```

**Important**: Replace all the placeholder values with your actual Firebase credentials.

## Step 3: Enable Required Firebase Services

In your Firebase Console:

### 3.1 Enable Authentication
1. Go to **Build** → **Authentication**
2. Click **Get Started**
3. Enable **Email/Password** sign-in method
4. (Optional) Enable other methods: Google, Apple, Facebook

### 3.2 Enable Cloud Firestore
1. Go to **Build** → **Firestore Database**
2. Click **Create Database**
3. Choose **Start in production mode** (we'll add security rules later)
4. Select a location closest to your users
5. Click **Enable**

### 3.3 Enable Cloud Storage
1. Go to **Build** → **Storage**
2. Click **Get Started**
3. Choose **Start in production mode**
4. Click **Done**

### 3.4 Apply Security Rules
1. Go to **Firestore Database** → **Rules** tab
2. Copy the rules from `/src/lib/firebase/SECURITY_RULES.md`
3. Paste into the Firebase Console
4. Click **Publish**

## Step 4: Run Your App

Now start your Expo development server:

```bash
npm start
```

Then choose your platform:
- Press `i` for iOS Simulator (Mac only)
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on your phone

## Step 5: Trigger Automatic Index Creation

Once your app is running:

1. **Press the "Test & Create Indexes" button** in your app
2. **Check your terminal/console** - you'll see output like:

```
🔍 Testing Firestore queries to trigger index creation...

⏳ Testing: Public Upcoming Plans...
🔗 Public Upcoming Plans - INDEX REQUIRED!
📋 The query requires an index. You can create it here: https://console.firebase.google.com/...

🌐 Click here to create the index:
   https://console.firebase.google.com/v1/r/project/marriott-connect/firestore/indexes?create_composite=...
```

3. **Click each link** that appears in your console
4. Firebase Console will open with the index **pre-configured**
5. Simply click **Create Index** button
6. Repeat for all index links

## Step 6: Wait for Indexes to Build

- Most indexes build in 1-5 minutes
- Large collections may take longer
- You can monitor build status in Firebase Console → **Firestore Database** → **Indexes** tab

## Step 7: Verify Setup

Once all indexes show "Enabled" status:

1. Press the "Test & Create Indexes" button again
2. All queries should now execute successfully
3. You should see: `🎉 All indexes are created! Your Firestore is ready to go!`

---

## Understanding the Process

### What Happens When You Test Queries?

1. Your app attempts to run complex Firestore queries
2. Firestore detects missing composite indexes
3. Firebase generates a **direct link** to create each index
4. The link includes all configuration (collection, fields, order)
5. You just click "Create" - no manual configuration needed!

### Why This Method is Recommended for Development

✅ **No manual configuration** - Firebase auto-populates everything
✅ **No mistakes** - Exact field names and orders are pre-filled
✅ **Fast** - Create indexes in 2 clicks
✅ **Educational** - See which queries need which indexes

### Queries That Will Trigger Indexes

The test utility will try 24+ different queries:

**Plans**: 6 different query patterns
- Public upcoming plans
- Plans by vibes
- Plans by creator, participant, hotel

**Users**: 3 query patterns
- Online users at hotel
- Users by vibes
- Verified users

**Posts**: 3 query patterns
- Posts by author, vibes, plan

**Messages & Chats**: 5 query patterns
- Messages in chat (ordered)
- Chat lists for users

**Friendships**: 3 query patterns
- Active friendships
- Friend requests (sent/received)

**Bookings**: 2 query patterns
- User bookings by status
- Verified bookings

**Partners**: 3 query patterns
- Partners by vibes, category, hotel

---

## Troubleshooting

### Error: "Firebase configuration is incomplete"

**Solution**: Make sure all required variables in `.env` are filled in with real values (not placeholders).

### Error: "FirebaseError: Missing or insufficient permissions"

**Solution**:
1. Check that you've published the Firestore security rules
2. Make sure Authentication is enabled
3. Verify you're signed in (for protected queries)

### No Index Links Appearing

**Possible causes**:
1. Collections don't exist yet → Indexes will be created on first query attempt
2. Indexes already exist → Check Firebase Console → Indexes tab
3. Query doesn't require an index → Single-field queries don't need composite indexes

### "The query requires an index. You can create it here:" but no link

**Solution**: Look for the URL in the full error message. Copy and paste it into your browser.

---

## Next Steps After Index Creation

Once all indexes are created:

✅ Your Firebase backend is fully configured
✅ All security rules are in place
✅ All composite indexes are optimized
✅ You're ready to start building features!

**Next development tasks**:
1. Implement authentication flow (sign up / sign in)
2. Create onboarding screens (profile setup, vibes selection)
3. Build main navigation structure
4. Implement discovery features (find users, plans, events)

---

## Alternative: Firebase CLI Method

If you prefer to create all indexes at once via CLI:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init firestore

# Deploy indexes
firebase deploy --only firestore:indexes
```

This uses the `firestore.indexes.json` file in your project root.

---

## Summary

**Option A (Automatic)** is perfect for:
- ✅ Development and testing
- ✅ Learning which queries need indexes
- ✅ Quick setup without CLI tools
- ✅ Seeing immediate feedback

**Benefits**:
- Zero configuration errors
- Visual confirmation of what you're creating
- Immediate testing after each index

You're now set up to automatically create all necessary Firestore indexes! 🎉
