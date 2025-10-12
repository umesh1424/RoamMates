# Firebase Anonymous Authentication - Implementation Summary

This document explains the anonymous authentication system that has been implemented for Marriott Connect.

## ✅ What Was Implemented

### 1. Authentication Service (`src/lib/firebase/auth.ts`)
A complete authentication service with:
- **Anonymous Sign-In** - Users sign in without email/password
- **Get Current User** - Access authenticated user data
- **Auth State Listener** - React to authentication changes
- **Sign Out** - Log users out
- **User Info Helpers** - Convenient access to user properties

### 2. Auth Context (`src/contexts/AuthContext.tsx`)
React Context Provider that:
- Tracks current user state across the entire app
- Provides loading state during authentication
- Tracks whether user has created their profile
- **Automatically signs in users anonymously on app launch**
- Exposes authentication methods to all components

### 3. useAuth Hook (`src/hooks/useAuth.ts`)
Custom React hook for easy access to:
- Current user
- Loading state
- Profile status
- Authentication methods (signIn, signOut)

### 4. User Service (`src/lib/firebase/users.ts`)
Complete CRUD operations for user profiles:
- **Create Profile** - Creates both public and private user documents
- **Get Profile** - Fetch user public/private data
- **Update Profile** - Modify user information
- **Check Existence** - Verify if profile exists
- **Discovery** - Find users by hotel, vibes, etc.
- **Stats Management** - Bonvoy points, counters, etc.

### 5. App-Level Auth Flow (`App.tsx`)
Smart routing logic:
- **Loading Screen** - Shows while checking authentication
- **Onboarding Screen** - Shown if user needs to create profile
- **Main App** - Shown after authentication + profile creation
- **Automatic Profile Check** - Verifies profile exists on launch

### 6. Automatic Anonymous Sign-In
Users are automatically signed in anonymously when:
- App launches for the first time
- User signs out (they're immediately signed back in)
- Authentication session expires

---

## 🔄 Authentication Flow

```
App Launch
    ↓
AuthProvider Initializes
    ↓
Listen for Auth State
    ↓
No User? → Sign In Anonymously
    ↓
User Authenticated
    ↓
Check if Profile Exists
    ↓
    ├─ Yes → Show Main App
    └─ No  → Show Onboarding (Create Profile)
         ↓
    Create Profile
         ↓
    Show Main App
```

---

## 📁 File Structure

```
src/
├── lib/
│   └── firebase/
│       ├── auth.ts           ← Authentication service
│       └── users.ts          ← User profile CRUD
├── contexts/
│   └── AuthContext.tsx       ← Authentication context provider
├── hooks/
│   └── useAuth.ts            ← Custom hook for auth access
└── App.tsx                   ← Main app with auth routing
```

---

## 🚀 How It Works

### Automatic Sign-In

The `AuthContext` automatically signs in users:

```typescript
// In AuthContext.tsx
useEffect(() => {
  // If no user is authenticated after initial check, sign in anonymously
  if (!loading && !user) {
    console.log('🔓 No user found, attempting anonymous sign-in...');
    handleSignInAnonymously();
  }
}, [loading, user]);
```

### Profile Checking

The `AppContent` component checks for profile existence:

```typescript
// In App.tsx
useEffect(() => {
  const checkProfile = async () => {
    if (user && !hasProfile) {
      const exists = await checkUserExists(user.uid);
      setHasProfile(exists);
    }
  };
  checkProfile();
}, [user, hasProfile]);
```

### Conditional Rendering

Based on auth state, the app shows different screens:

```typescript
// Loading
if (authLoading || checkingProfile) return <LoadingScreen />;

// Main App (authenticated + has profile)
if (user && hasProfile) return <MainApp />;

// Onboarding (authenticated but no profile)
if (user && !hasProfile) return <OnboardingScreen />;
```

---

## 💡 Usage Examples

### Accessing Auth State in Components

```typescript
import { useAuth } from './src/hooks/useAuth';

function MyComponent() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return <Text>Loading...</Text>;
  }

  return (
    <View>
      <Text>User ID: {user?.uid}</Text>
      <Text>Anonymous: {user?.isAnonymous ? 'Yes' : 'No'}</Text>
      <Button title="Sign Out" onPress={signOut} />
    </View>
  );
}
```

### Creating a User Profile

```typescript
import { createUserProfile } from './src/lib/firebase/users';

const handleCreateProfile = async (userId: string) => {
  await createUserProfile(
    userId,
    {
      firstName: 'John',
      lastName: 'Doe',
      displayName: 'John Doe',
      bio: 'Love to travel!',
      vibes: ['adventure', 'foodie', 'culture'],
    },
    {
      email: 'john@example.com',
      phoneNumber: '+1234567890',
    }
  );
};
```

### Getting User Profile

```typescript
import { getUserProfile } from './src/lib/firebase/users';

const profile = await getUserProfile(userId);

console.log(profile.firstName);
console.log(profile.vibes);
console.log(profile.bonvoyPoints);
```

### Updating Profile

```typescript
import { updateUserProfile } from './src/lib/firebase/users';

await updateUserProfile(userId, {
  bio: 'Updated bio!',
  vibes: ['wellness', 'beach', 'music'],
  currentHotelId: 'hotel-123',
  isOnline: true,
});
```

---

## 🔐 Security Features

### Anonymous Authentication
- Users can use the app immediately without registration
- Each user gets a unique Firebase Auth UID
- Can later be converted to permanent account (email/social login)

### Profile Separation
- **users_public** - Visible to all users (name, bio, vibes)
- **users_private** - Only visible to owner (email, phone, settings)

### Protected Fields
Certain fields cannot be modified directly by users:
- `bonvoyPoints` - Only via Cloud Functions
- `totalFriends`, `totalPlans`, `totalPosts` - Only via Cloud Functions
- `joinedAt`, `createdAt` - Set once at creation

### Firestore Security Rules
All operations are protected by security rules:
- Users can only create their own profile
- Users can only update their own data
- Private data is inaccessible to other users
- Counter fields are protected from direct modification

---

## 🧪 Testing the Implementation

### 1. Launch the App

```bash
npm start
```

### 2. Expected Behavior

**First Launch:**
1. App shows loading screen
2. Automatically signs in anonymously
3. Checks for profile
4. Shows onboarding screen (no profile exists)

**After Creating Profile:**
1. Click "Create Profile" button
2. Profile is created in Firestore
3. App navigates to Main App screen
4. Shows user info and sign out option

**After Signing Out:**
1. Click "Sign Out" button
2. User is signed out
3. Automatically signs back in anonymously
4. Checks for profile
5. Shows Main App (profile still exists)

### 3. Check Firebase Console

Go to [Firebase Console](https://console.firebase.google.com/project/marriotvoyage):

**Authentication Tab:**
- You should see an anonymous user listed
- User ID matches what's shown in the app

**Firestore Tab:**
- `users_public` collection has a document with user's ID
- `users_private` collection has a document with user's ID
- Both documents contain the correct data

---

## 🎯 What's Next?

Now that authentication is working, you can:

### Immediate Next Steps
1. ✅ Test the authentication flow
2. ✅ Create a profile and verify it in Firestore
3. ✅ Test sign out and automatic re-sign-in

### Future Enhancements

**1. Proper Onboarding Flow**
- Custom onboarding screens
- Profile photo upload
- Vibe selection UI
- Location permissions

**2. Account Linking**
```typescript
// Convert anonymous account to email account
import { linkWithEmail } from './src/lib/firebase/auth';
await linkWithEmail('user@example.com', 'password');
```

**3. Social Authentication**
- Google Sign-In
- Apple Sign-In
- Facebook Login

**4. Profile Management**
- Edit profile screen
- Settings screen
- Privacy controls

**5. User Discovery**
- Find users by location
- Filter by vibes
- Friend system

---

## 🐛 Troubleshooting

### "useAuth must be used within an AuthProvider"
**Solution:** Make sure all components using `useAuth()` are wrapped by `<AuthProvider>` in App.tsx.

### Anonymous sign-in fails
**Solution:**
1. Check that Anonymous authentication is enabled in Firebase Console
2. Go to Authentication → Sign-in method → Anonymous → Enable

### Profile creation fails
**Solution:**
1. Check Firestore security rules are published
2. Verify user is authenticated before creating profile
3. Check Firebase Console logs for specific error

### App shows loading screen indefinitely
**Solution:**
1. Check `.env` file has correct Firebase credentials
2. Verify Firebase is initialized properly
3. Check console for authentication errors

---

## 📊 Data Structure

### users_public Document
```typescript
{
  firstName: "John",
  lastName: "Doe",
  displayName: "John Doe",
  profileImageUrl: "https://...",
  bio: "Love to travel!",
  vibes: ["adventure", "foodie"],
  hometown: "San Francisco",
  bonvoyPoints: 0,
  totalFriends: 0,
  totalPlans: 0,
  totalPosts: 0,
  isOnline: true,
  verified: false,
  joinedAt: Timestamp,
  lastActiveAt: Timestamp
}
```

### users_private Document
```typescript
{
  email: "john@example.com",
  phoneNumber: "+1234567890",
  notificationSettings: {
    friendRequests: true,
    planInvites: true,
    messages: true,
    nearbyEvents: true,
    pushEnabled: true,
    emailEnabled: true
  },
  privacySettings: {
    showLocation: true,
    showHotel: true,
    allowFriendRequests: true,
    profileVisibility: "public"
  },
  blockedUserIds: [],
  deviceTokens: [],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

---

## ✨ Summary

You now have:
- ✅ Automatic anonymous authentication
- ✅ Profile creation and management
- ✅ Auth state management with React Context
- ✅ Smart routing based on auth status
- ✅ Complete user CRUD operations
- ✅ Security rules in place
- ✅ Type-safe TypeScript interfaces

The authentication foundation is complete! You can now build features on top of this solid base. 🚀
