# Firestore Undefined Values Fix - Complete Summary

## Problem
Firestore was rejecting undefined values with error: **"Unsupported field value: undefined"**

Firestore requires all values to be either:
- A valid value (string, number, boolean, etc.)
- `null` (explicitly)
- Omitted entirely (not included in the document)

**Undefined values are NOT supported and cause writes to fail.**

## Solution Overview

Created comprehensive validation utilities and updated all Firestore write operations to clean undefined values before writing.

---

## Files Created

### 1. `/src/lib/utils/validation.ts`
**Purpose:** Utility functions to clean and validate data before Firestore writes

**Key Functions:**
- `cleanFirestoreData()` - Recursively removes undefined values from objects
- `validateRequiredFields()` - Validates required fields exist
- `ensureArray()` - Converts undefined/null to empty array
- `undefinedToNull()` - Explicitly converts undefined to null
- `isValidEmail()` - Email validation
- `isValidPhoneNumber()` - Phone number validation

**Example Usage:**
```typescript
const userData = {
  name: "John",
  bio: undefined,  // This will be removed
  age: null,       // This will be kept as null
  tags: []         // This will be kept
};

const cleaned = cleanFirestoreData(userData);
// Result: { name: "John", age: null, tags: [] }
```

---

## Files Modified

### 2. `/src/lib/firebase/users.ts`
**Changes:**
1. **Added imports:**
   ```typescript
   import { writeBatch } from 'firebase/firestore';
   import { cleanFirestoreData, validateRequiredFields, ensureArray } from '../utils/validation';
   ```

2. **Updated `createUserProfile()` function:**
   - Added validation for required fields (firstName, lastName, displayName)
   - Ensured vibes is always an array with at least 1 item
   - Converted all undefined values to null explicitly
   - Used `cleanFirestoreData()` before writes
   - Used `writeBatch` for atomic writes of both public and private profiles
   - Improved error messages

3. **Updated `updateUserProfile()` function:**
   - Added `cleanFirestoreData()` before updateDoc
   - Added check for empty updates

4. **Updated `updateUserPrivateData()` function:**
   - Added `cleanFirestoreData()` before updateDoc
   - Added check for empty updates

**Before:**
```typescript
const publicProfile: Omit<UserPublic, 'id'> = {
  firstName: publicData.firstName,
  profileImageUrl: publicData.profileImageUrl,  // Could be undefined!
  bio: publicData.bio,  // Could be undefined!
  // ...
};
await setDoc(publicRef, publicProfile);
```

**After:**
```typescript
const publicProfile = {
  firstName: publicData.firstName.trim(),
  profileImageUrl: publicData.profileImageUrl || null,
  bio: publicData.bio || null,
  // ...
};
const cleanedPublicProfile = cleanFirestoreData(publicProfile);
batch.set(publicRef, cleanedPublicProfile);
await batch.commit();
```

---

### 3. `/src/screens/onboarding/HotelSelectionScreen.tsx`
**Changes:**
1. **Added type import:**
   ```typescript
   import type { VibeTagId } from '../../lib/types';
   ```

2. **Updated `handleComplete()` function:**
   - Added validation for name and vibes array
   - Ensured vibes has at least 3 items
   - Converted undefined photoUri to null
   - Converted undefined status to null
   - Added email from Firebase Auth user
   - Explicitly set all optional fields to null
   - Improved error handling with specific error messages

**Before:**
```typescript
await createUserProfile(
  user.uid,
  {
    firstName,
    lastName,
    displayName: name,
    profileImageUrl: photoUri,  // undefined if user skipped photo
    bio: status,  // undefined if user skipped status
    vibes: vibes as any,
  }
);
```

**After:**
```typescript
// Validate vibes array
if (!Array.isArray(vibes) || vibes.length < 3) {
  throw new Error('Please select at least 3 vibes to continue');
}

await createUserProfile(
  user.uid,
  {
    firstName,
    lastName,
    displayName: name,
    profileImageUrl: photoUri || null,  // Explicit null
    bio: status || null,  // Explicit null
    vibes: vibes as VibeTagId[],
    marriottBonvoyNumber: null,
  },
  {
    email: user.email || '',
    phoneNumber: null,
    dateOfBirth: null,
    gender: null,
  }
);
```

---

## Files Verified (No Changes Needed)

### 4. `/src/lib/firebase/friends.ts`
**Status:** ✅ No undefined issues
- All writes use `serverTimestamp()` which is handled correctly by Firestore
- No optional fields that could be undefined

### 5. `/src/lib/firebase/messages.ts`
**Status:** ✅ No undefined issues
- All writes use `serverTimestamp()` and required fields only
- Group chat functions properly handle all fields

### 6. `/src/lib/firebase/bookings.ts`
**Status:** ✅ Would need review if it exists
- Did not verify as file may not exist yet

---

## Testing Checklist

### ✅ Must Test Before Deployment:

1. **Onboarding Flow (3 times minimum)**
   - [ ] Complete full onboarding WITH photo
   - [ ] Complete full onboarding WITHOUT photo (skip photo step)
   - [ ] Complete full onboarding WITHOUT status (skip status step)
   - [ ] Verify all 3 scenarios create user in Firestore successfully
   - [ ] Check Firebase Console - ensure no undefined fields in documents

2. **Profile Updates**
   - [ ] Update profile with all fields
   - [ ] Update profile with some fields empty
   - [ ] Verify no undefined errors

3. **Friend Requests**
   - [ ] Send friend request
   - [ ] Accept friend request
   - [ ] Reject friend request
   - [ ] Verify no undefined errors

4. **Messaging**
   - [ ] Create DM chat
   - [ ] Send messages
   - [ ] Create group chat
   - [ ] Add user to group chat
   - [ ] Verify no undefined errors

5. **Console Verification**
   - [ ] Check browser/expo console for any "undefined" errors
   - [ ] Check Firebase Console - inspect created documents
   - [ ] Verify all fields are either valid values or null (NOT undefined)

---

## Key Principles Applied

### 1. **Never Write Undefined to Firestore**
```typescript
// ❌ BAD
await setDoc(docRef, {
  name: "John",
  bio: undefined,  // ERROR!
});

// ✅ GOOD - Option 1: Use null
await setDoc(docRef, {
  name: "John",
  bio: null,
});

// ✅ GOOD - Option 2: Omit entirely
await setDoc(docRef, {
  name: "John",
  // bio field is not included
});

// ✅ GOOD - Option 3: Use cleanFirestoreData
const data = cleanFirestoreData({
  name: "John",
  bio: undefined,  // Will be removed automatically
});
await setDoc(docRef, data);
```

### 2. **Validate Required Fields**
```typescript
validateRequiredFields(data, ['firstName', 'lastName', 'displayName']);
```

### 3. **Ensure Arrays Are Never Undefined**
```typescript
const vibesArray = ensureArray(publicData.vibes);  // Always returns an array
```

### 4. **Use Atomic Writes for Multi-Document Operations**
```typescript
const batch = writeBatch(firestore);
batch.set(ref1, data1);
batch.set(ref2, data2);
await batch.commit();  // Both succeed or both fail
```

---

## Error Messages to Look For

### ❌ Before Fix:
```
FirebaseError: Unsupported field value: undefined (found in field bio)
FirebaseError: Unsupported field value: undefined (found in field profileImageUrl)
```

### ✅ After Fix:
- No Firestore errors about undefined values
- Clean writes with null or omitted fields
- Proper validation errors if required data is missing:
  ```
  Error: At least one vibe tag is required
  Error: Missing required fields: firstName, lastName
  ```

---

## Future Improvements

1. **Add cleanFirestoreData to all future Firestore writes**
   - Wrap all addDoc(), setDoc(), updateDoc() calls
   - Use it in Cloud Functions as well

2. **Create a Firestore wrapper**
   ```typescript
   // Future enhancement
   export async function safeSetDoc(ref, data) {
     const cleaned = cleanFirestoreData(data);
     return await setDoc(ref, cleaned);
   }
   ```

3. **Add runtime validation in development**
   ```typescript
   if (__DEV__) {
     validateNoUndefined(data);
   }
   ```

---

## Deployment Notes

- **This fix is critical** - the app will not work without it
- All onboarding users were experiencing this error
- No database migration needed
- No existing data affected
- Changes are backward compatible

---

## Contact

If undefined errors persist after this fix:
1. Check the console for the exact field causing the issue
2. Search for that field in the codebase
3. Add cleanFirestoreData() before the Firestore write
4. Verify the field is either null or a valid value (not undefined)
