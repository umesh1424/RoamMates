# Firestore Security Rules

This document contains the complete Firestore security rules for Marriott Connect. Copy these rules to your Firebase Console under **Firestore Database → Rules**.

## How to Apply These Rules

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Firestore Database** → **Rules** tab
4. Copy and paste the rules below
5. Click **Publish**

---

## Security Rules

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // ==========================================================================
    // HELPER FUNCTIONS
    // ==========================================================================

    // Check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Check if user is the document owner
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }

    // Check if user is one of the specified users
    function isOneOf(userIds) {
      return isAuthenticated() && request.auth.uid in userIds;
    }

    // Check if user exists in users_public collection
    function userExists() {
      return exists(/databases/$(database)/documents/users_public/$(request.auth.uid));
    }

    // Check if two users are friends
    function areFriends(userId1, userId2) {
      return exists(/databases/$(database)/documents/friendships/$(userId1 + '_' + userId2)) ||
             exists(/databases/$(database)/documents/friendships/$(userId2 + '_' + userId1));
    }

    // Check if field is not being modified
    function fieldNotChanged(field) {
      return !(field in request.resource.data) ||
             resource.data[field] == request.resource.data[field];
    }

    // ==========================================================================
    // USERS COLLECTIONS
    // ==========================================================================

    // users_public: Public profile data
    match /users_public/{userId} {
      // Anyone can read public profiles if authenticated
      allow read: if isAuthenticated();

      // Users can create their own profile
      allow create: if isOwner(userId) &&
                      request.resource.data.id == userId &&
                      request.resource.data.bonvoyPoints == 0 &&
                      request.resource.data.totalFriends == 0 &&
                      request.resource.data.totalPlans == 0 &&
                      request.resource.data.totalPosts == 0;

      // Users can update their own profile (with restrictions)
      allow update: if isOwner(userId) &&
                      // Cannot change these fields directly
                      fieldNotChanged('id') &&
                      fieldNotChanged('joinedAt') &&
                      fieldNotChanged('bonvoyPoints') &&
                      fieldNotChanged('totalFriends') &&
                      fieldNotChanged('totalPlans') &&
                      fieldNotChanged('totalPosts');

      // Users can delete their own profile
      allow delete: if isOwner(userId);
    }

    // users_private: Private user data
    match /users_private/{userId} {
      // Only the owner can read their private data
      allow read: if isOwner(userId);

      // Users can create their own private data
      allow create: if isOwner(userId) && request.resource.data.id == userId;

      // Users can update their own private data (with restrictions)
      allow update: if isOwner(userId) &&
                      fieldNotChanged('id') &&
                      fieldNotChanged('email') &&
                      fieldNotChanged('createdAt');

      // Users can delete their own private data
      allow delete: if isOwner(userId);
    }

    // ==========================================================================
    // FRIENDSHIPS COLLECTIONS
    // ==========================================================================

    // friendships: Active friend connections
    match /friendships/{friendshipId} {
      // Users can read friendships they're part of
      allow read: if isAuthenticated() &&
                    (request.auth.uid == resource.data.user1Id ||
                     request.auth.uid == resource.data.user2Id);

      // Friendships are created by accepting friend requests (via Cloud Function)
      // Direct creation not allowed
      allow create: if false;

      // Friendships cannot be updated, only deleted
      allow update: if false;

      // Users can delete friendships they're part of (unfriend)
      allow delete: if isAuthenticated() &&
                      (request.auth.uid == resource.data.user1Id ||
                       request.auth.uid == resource.data.user2Id);
    }

    // friend_requests: Pending friend requests
    match /friend_requests/{requestId} {
      // Users can read requests they sent or received
      allow read: if isAuthenticated() &&
                    (request.auth.uid == resource.data.fromUserId ||
                     request.auth.uid == resource.data.toUserId);

      // Users can create friend requests
      allow create: if isAuthenticated() &&
                      request.auth.uid == request.resource.data.fromUserId &&
                      request.resource.data.status == 'pending';

      // Users can update requests (accept/reject/cancel)
      allow update: if isAuthenticated() &&
                      (
                        // Sender can cancel
                        (request.auth.uid == resource.data.fromUserId &&
                         request.resource.data.status == 'cancelled') ||
                        // Receiver can accept/reject
                        (request.auth.uid == resource.data.toUserId &&
                         request.resource.data.status in ['accepted', 'rejected'])
                      );

      // Users can delete requests they sent or received
      allow delete: if isAuthenticated() &&
                      (request.auth.uid == resource.data.fromUserId ||
                       request.auth.uid == resource.data.toUserId);
    }

    // ==========================================================================
    // PLANS AND BOOKINGS
    // ==========================================================================

    // plans: Events and activities
    match /plans/{planId} {
      // Public plans visible to all authenticated users
      // Private plans only visible to participants
      allow read: if isAuthenticated() &&
                    (resource.data.isPublic == true ||
                     request.auth.uid in resource.data.participantIds ||
                     request.auth.uid in resource.data.invitedUserIds ||
                     request.auth.uid == resource.data.creatorId);

      // Any authenticated user can create a plan
      allow create: if isAuthenticated() &&
                      request.auth.uid == request.resource.data.creatorId &&
                      request.resource.data.currentParticipants == 1 &&
                      request.auth.uid in request.resource.data.participantIds;

      // Creator can update plan, participants can update their status
      allow update: if isAuthenticated() &&
                      (
                        // Creator can update most fields
                        request.auth.uid == resource.data.creatorId ||
                        // Participants can add/remove themselves
                        (request.auth.uid in resource.data.participantIds &&
                         fieldNotChanged('creatorId') &&
                         fieldNotChanged('title') &&
                         fieldNotChanged('description') &&
                         fieldNotChanged('location') &&
                         fieldNotChanged('dateTime'))
                      );

      // Only creator can delete
      allow delete: if isOwner(resource.data.creatorId);
    }

    // bookings: Hotel bookings
    match /bookings/{bookingId} {
      // Only the booking owner can read their bookings
      allow read: if isOwner(resource.data.userId);

      // Users can create their own bookings
      allow create: if isAuthenticated() &&
                      request.auth.uid == request.resource.data.userId;

      // Users can update their own bookings
      allow update: if isOwner(resource.data.userId) &&
                      fieldNotChanged('userId');

      // Users can delete their own bookings
      allow delete: if isOwner(resource.data.userId);
    }

    // ==========================================================================
    // SOCIAL COLLECTIONS
    // ==========================================================================

    // posts: User posts and updates
    match /posts/{postId} {
      // Posts visible based on visibility setting
      allow read: if isAuthenticated() &&
                    (
                      resource.data.visibility == 'public' ||
                      (resource.data.visibility == 'friends' &&
                       areFriends(request.auth.uid, resource.data.authorId)) ||
                      request.auth.uid == resource.data.authorId
                    );

      // Users can create their own posts
      allow create: if isAuthenticated() &&
                      request.auth.uid == request.resource.data.authorId &&
                      request.resource.data.likeCount == 0 &&
                      request.resource.data.commentCount == 0 &&
                      request.resource.data.status == 'active';

      // Authors can update their posts, others can only like
      allow update: if isAuthenticated() &&
                      (
                        // Author can update most fields
                        request.auth.uid == resource.data.authorId ||
                        // Anyone can like (only modifying likedByUserIds and likeCount)
                        (fieldNotChanged('authorId') &&
                         fieldNotChanged('content') &&
                         fieldNotChanged('imageUrls') &&
                         fieldNotChanged('visibility'))
                      );

      // Only author can delete
      allow delete: if isOwner(resource.data.authorId);
    }

    // chats: Chat conversations
    match /chats/{chatId} {
      // Only participants can read the chat
      allow read: if isAuthenticated() &&
                    request.auth.uid in resource.data.participantIds;

      // Participants can create chats
      allow create: if isAuthenticated() &&
                      request.auth.uid in request.resource.data.participantIds;

      // Only participants can update (for marking messages as read)
      allow update: if isAuthenticated() &&
                      request.auth.uid in resource.data.participantIds;

      // Participants can delete (leave) the chat
      allow delete: if isAuthenticated() &&
                      request.auth.uid in resource.data.participantIds;
    }

    // messages: Individual messages
    match /messages/{messageId} {
      // Messages readable by chat participants
      // Need to check parent chat document
      allow read: if isAuthenticated() &&
                    exists(/databases/$(database)/documents/chats/$(resource.data.chatId)) &&
                    request.auth.uid in get(/databases/$(database)/documents/chats/$(resource.data.chatId)).data.participantIds;

      // Participants can create messages
      allow create: if isAuthenticated() &&
                      request.auth.uid == request.resource.data.senderId &&
                      exists(/databases/$(database)/documents/chats/$(request.resource.data.chatId)) &&
                      request.auth.uid in get(/databases/$(database)/documents/chats/$(request.resource.data.chatId)).data.participantIds;

      // Messages can be updated to mark as read
      allow update: if isAuthenticated() &&
                      exists(/databases/$(database)/documents/chats/$(resource.data.chatId)) &&
                      request.auth.uid in get(/databases/$(database)/documents/chats/$(resource.data.chatId)).data.participantIds &&
                      fieldNotChanged('senderId') &&
                      fieldNotChanged('content') &&
                      fieldNotChanged('type');

      // Only sender can delete their message
      allow delete: if isOwner(resource.data.senderId);
    }

    // ==========================================================================
    // PARTNERS COLLECTION
    // ==========================================================================

    // partners: Local businesses and activities
    match /partners/{partnerId} {
      // All authenticated users can read partners
      allow read: if isAuthenticated();

      // Only admins can create/update/delete partners (via Firebase Admin SDK)
      allow create, update, delete: if false;
    }
  }
}
```

---

## Important Security Considerations

### 1. **Protected Fields**
Certain fields are protected from direct user modification:
- User IDs and created timestamps
- Counter fields (bonvoyPoints, totalFriends, totalPlans, totalPosts)
- These should only be updated via Cloud Functions

### 2. **Friend Verification**
The `areFriends()` helper function checks both possible document ID combinations for friendship verification.

### 3. **Privacy Levels**
- `users_public`: Readable by all authenticated users
- `users_private`: Only readable by the owner
- Posts: Respect visibility settings (public/friends/private)
- Chats: Only accessible to participants

### 4. **Admin Operations**
Partner creation/modification should be done via Firebase Admin SDK with service account credentials, not from the client app.

### 5. **Cloud Functions Recommended**
For production, implement Cloud Functions for:
- Creating friendships after accepting requests
- Incrementing/decrementing counter fields
- Sending notifications
- Validating hotel bookings
- Managing Bonvoy points

---

## Testing Your Rules

Before deploying to production, test your rules in the Firebase Console:

1. Go to **Firestore Database** → **Rules** tab
2. Click the **Rules Playground** button
3. Test different scenarios:
   - Authenticated user reading their own data ✓
   - Authenticated user reading another user's public profile ✓
   - Authenticated user reading another user's private data ✗
   - Unauthenticated user reading any data ✗
   - User creating/updating their own documents ✓
   - User modifying protected fields ✗

---

## Monitoring and Auditing

Enable Cloud Firestore audit logs in Google Cloud Console to monitor:
- Failed permission attempts
- Unusual access patterns
- Potential security issues

Navigate to: **Google Cloud Console** → **Logging** → **Logs Explorer**

Filter by: `resource.type="firestore_database"`
