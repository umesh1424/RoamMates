# Firestore Composite Indexes

This document contains all the composite indexes required for Marriott Connect. These indexes optimize complex queries that filter and sort on multiple fields.

## Why Composite Indexes?

Firestore requires composite indexes for queries that:
- Combine multiple equality filters
- Combine equality filters with inequality filters
- Combine equality filters with sorting
- Use array-contains with other filters

## How to Create Indexes

### Option 1: Automatic (Recommended for Development)
1. Run your app and execute queries
2. Firestore will show an error with a direct link to create the index
3. Click the link to auto-generate the index in Firebase Console

### Option 2: Manual Creation
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Firestore Database** → **Indexes** tab
4. Click **Create Index**
5. Enter the collection name and fields as specified below

### Option 3: Firebase CLI (Best for Production)
Use the `firestore.indexes.json` file provided at the end of this document.

---

## Required Composite Indexes

### 1. Plans Collection

#### Find public plans by location and date
```
Collection: plans
Fields:
  - isPublic (Ascending)
  - status (Ascending)
  - dateTime (Ascending)
Query Scope: Collection
```

#### Find plans by vibes and date
```
Collection: plans
Fields:
  - vibes (Array-contains)
  - status (Ascending)
  - dateTime (Ascending)
Query Scope: Collection
```

#### Find public plans by vibes and date
```
Collection: plans
Fields:
  - isPublic (Ascending)
  - vibes (Array-contains)
  - status (Ascending)
  - dateTime (Ascending)
Query Scope: Collection
```

#### Find plans by creator and status
```
Collection: plans
Fields:
  - creatorId (Ascending)
  - status (Ascending)
  - dateTime (Descending)
Query Scope: Collection
```

#### Find upcoming plans by participant
```
Collection: plans
Fields:
  - participantIds (Array-contains)
  - status (Ascending)
  - dateTime (Ascending)
Query Scope: Collection
```

#### Find plans at specific hotel by date
```
Collection: plans
Fields:
  - location.hotelId (Ascending)
  - status (Ascending)
  - dateTime (Ascending)
Query Scope: Collection
```

---

### 2. Users Public Collection

#### Find online users by hotel
```
Collection: users_public
Fields:
  - currentHotelId (Ascending)
  - isOnline (Ascending)
  - lastActiveAt (Descending)
Query Scope: Collection
```

#### Find users by vibes and online status
```
Collection: users_public
Fields:
  - vibes (Array-contains)
  - isOnline (Ascending)
  - lastActiveAt (Descending)
Query Scope: Collection
```

#### Find verified users at hotel
```
Collection: users_public
Fields:
  - currentHotelId (Ascending)
  - verified (Ascending)
  - lastActiveAt (Descending)
Query Scope: Collection
```

---

### 3. Posts Collection

#### Find public posts by author
```
Collection: posts
Fields:
  - authorId (Ascending)
  - visibility (Ascending)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

#### Find posts by vibes and visibility
```
Collection: posts
Fields:
  - vibes (Array-contains)
  - visibility (Ascending)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

#### Find posts by plan
```
Collection: posts
Fields:
  - planId (Ascending)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

---

### 4. Messages Collection

#### Get messages in chat ordered by time
```
Collection: messages
Fields:
  - chatId (Ascending)
  - createdAt (Ascending)
Query Scope: Collection
```

#### Get unread messages in chat
```
Collection: messages
Fields:
  - chatId (Ascending)
  - status (Ascending)
  - createdAt (Ascending)
Query Scope: Collection
```

#### Get messages by sender in chat
```
Collection: messages
Fields:
  - chatId (Ascending)
  - senderId (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

---

### 5. Chats Collection

#### Find chats by participant and last message time
```
Collection: chats
Fields:
  - participantIds (Array-contains)
  - updatedAt (Descending)
Query Scope: Collection
```

#### Find group chats by type
```
Collection: chats
Fields:
  - participantIds (Array-contains)
  - type (Ascending)
  - updatedAt (Descending)
Query Scope: Collection
```

#### Find plan-related chats
```
Collection: chats
Fields:
  - planId (Ascending)
  - updatedAt (Descending)
Query Scope: Collection
```

---

### 6. Friendships Collection

#### Find friendships by user (both positions)
```
Collection: friendships
Fields:
  - userIds (Array-contains)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

#### Find active friendships by user1
```
Collection: friendships
Fields:
  - user1Id (Ascending)
  - status (Ascending)
  - lastInteractionAt (Descending)
Query Scope: Collection
```

#### Find active friendships by user2
```
Collection: friendships
Fields:
  - user2Id (Ascending)
  - status (Ascending)
  - lastInteractionAt (Descending)
Query Scope: Collection
```

---

### 7. Friend Requests Collection

#### Find pending requests sent to user
```
Collection: friend_requests
Fields:
  - toUserId (Ascending)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

#### Find pending requests sent by user
```
Collection: friend_requests
Fields:
  - fromUserId (Ascending)
  - status (Ascending)
  - createdAt (Descending)
Query Scope: Collection
```

---

### 8. Bookings Collection

#### Find bookings by user and status
```
Collection: bookings
Fields:
  - userId (Ascending)
  - status (Ascending)
  - checkInDate (Ascending)
Query Scope: Collection
```

#### Find verified bookings by user
```
Collection: bookings
Fields:
  - userId (Ascending)
  - verified (Ascending)
  - checkInDate (Descending)
Query Scope: Collection
```

#### Find bookings by hotel and date range
```
Collection: bookings
Fields:
  - hotelId (Ascending)
  - status (Ascending)
  - checkInDate (Ascending)
Query Scope: Collection
```

---

### 9. Partners Collection

#### Find partners by vibes and active status
```
Collection: partners
Fields:
  - vibes (Array-contains)
  - isActive (Ascending)
  - rating (Descending)
Query Scope: Collection
```

#### Find partners by category
```
Collection: partners
Fields:
  - category (Ascending)
  - isActive (Ascending)
  - rating (Descending)
Query Scope: Collection
```

#### Find partners associated with hotel
```
Collection: partners
Fields:
  - hotelIds (Array-contains)
  - isActive (Ascending)
  - rating (Descending)
Query Scope: Collection
```

---

## Firebase CLI Configuration

Save this as `firestore.indexes.json` in your project root and deploy with `firebase deploy --only firestore:indexes`:

```json
{
  "indexes": [
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "isPublic", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "vibes", "arrayConfig": "CONTAINS" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "isPublic", "order": "ASCENDING" },
        { "fieldPath": "vibes", "arrayConfig": "CONTAINS" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "creatorId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "participantIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "plans",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "location.hotelId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "dateTime", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "users_public",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "currentHotelId", "order": "ASCENDING" },
        { "fieldPath": "isOnline", "order": "ASCENDING" },
        { "fieldPath": "lastActiveAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "users_public",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "vibes", "arrayConfig": "CONTAINS" },
        { "fieldPath": "isOnline", "order": "ASCENDING" },
        { "fieldPath": "lastActiveAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "users_public",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "currentHotelId", "order": "ASCENDING" },
        { "fieldPath": "verified", "order": "ASCENDING" },
        { "fieldPath": "lastActiveAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "posts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "authorId", "order": "ASCENDING" },
        { "fieldPath": "visibility", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "posts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "vibes", "arrayConfig": "CONTAINS" },
        { "fieldPath": "visibility", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "posts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "planId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "chatId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "chatId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "messages",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "chatId", "order": "ASCENDING" },
        { "fieldPath": "senderId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "chats",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "participantIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "chats",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "participantIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "type", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "chats",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "planId", "order": "ASCENDING" },
        { "fieldPath": "updatedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "friendships",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "friendships",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "user1Id", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "lastInteractionAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "friendships",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "user2Id", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "lastInteractionAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "friend_requests",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "toUserId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "friend_requests",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "fromUserId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "bookings",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "checkInDate", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "bookings",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "userId", "order": "ASCENDING" },
        { "fieldPath": "verified", "order": "ASCENDING" },
        { "fieldPath": "checkInDate", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "bookings",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "hotelId", "order": "ASCENDING" },
        { "fieldPath": "status", "order": "ASCENDING" },
        { "fieldPath": "checkInDate", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "vibes", "arrayConfig": "CONTAINS" },
        { "fieldPath": "isActive", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "category", "order": "ASCENDING" },
        { "fieldPath": "isActive", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "partners",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "hotelIds", "arrayConfig": "CONTAINS" },
        { "fieldPath": "isActive", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": []
}
```

---

## Performance Tips

1. **Index Exemptions**: Single-field indexes are automatically created by Firestore, so you don't need to manually create them.

2. **Query Optimization**: Design queries to use existing indexes when possible. Adding filters can sometimes require new indexes.

3. **Monitor Usage**: Check **Firestore → Usage** tab in Firebase Console to see which indexes are being used most frequently.

4. **Index Limits**: Firestore has a limit of 200 composite indexes per database. Be strategic about which queries you optimize.

5. **Development vs Production**: In development, let Firestore suggest indexes automatically. In production, pre-create all indexes using the CLI.

---

## Monitoring Index Performance

Track index usage and performance:
1. Go to Firebase Console → Firestore → Indexes
2. View "Single field" and "Composite" tabs
3. Check index status (Building, Enabled, Error)
4. Monitor query performance in the Usage tab

---

## Common Index Issues

### Error: "The query requires an index"
**Solution**: Click the link in the error message or manually create the index as specified above.

### Error: "Index building failed"
**Solution**:
- Check field names match exactly (case-sensitive)
- Ensure the collection exists
- Verify you have enough quota

### Slow Queries
**Solution**:
- Add appropriate indexes
- Reduce the number of filters
- Paginate large result sets
- Consider denormalizing data

---

## Next Steps

1. ✅ Create indexes using one of the three methods above
2. ✅ Test your queries in the Firebase Console
3. ✅ Monitor index performance and usage
4. ✅ Update indexes as your queries evolve
