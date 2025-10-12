# Marriott Voyage - Testing Procedures

Standard procedures and best practices for testing the app.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Quick Test (15 Minutes)](#quick-test-15-minutes)
- [Full Test (2 Hours)](#full-test-2-hours)
- [Demo-Specific Test (30 Minutes)](#demo-specific-test-30-minutes)
- [Performance Testing](#performance-testing)
- [Regression Testing](#regression-testing)
- [Bug Reporting](#bug-reporting)
- [Test Environment Setup](#test-environment-setup)

---

## Getting Started

### Prerequisites

Before testing, ensure you have:

- [ ] App running on device or simulator
- [ ] Demo data seeded
- [ ] Test accounts ready
- [ ] Testing checklist printed or open
- [ ] Bug tracker ready for logging
- [ ] Screen recording tool ready (optional)

### Test Account Credentials

| Account | Email | Password | Purpose |
|---------|-------|----------|---------|
| Sarah | sarah.chen@demo.com | demo123 | Main test user |
| Mike | mike.rodriguez@demo.com | demo123 | Friend interactions |
| Jenny | jenny.park@demo.com | demo123 | Group testing |
| Alex | alex.tanaka@demo.com | demo123 | Additional testing |

---

## Quick Test (15 Minutes)

**Purpose**: Verify app is demo-ready

**Run this**: Before every demo, after any bug fix

### Steps

1. **Launch App** (1 min)
   - [ ] App launches without crash
   - [ ] Splash screen displays
   - [ ] Loads to login screen

2. **Login** (1 min)
   - [ ] Quick login as Sarah works
   - [ ] OR manual login works
   - [ ] Navigates to main app

3. **Profile Tab** (2 min)
   - [ ] Sarah's profile loads
   - [ ] All data displays correctly
   - [ ] Profile photo shows
   - [ ] Vibes display
   - [ ] Verification badge shows

4. **Feed Tab** (3 min)
   - [ ] Feed loads with posts
   - [ ] Mike's Tapas Tour post visible
   - [ ] Can tap to view Mike's profile
   - [ ] 3 matching vibes highlighted
   - [ ] Can navigate back

5. **Events Tab** (3 min)
   - [ ] Events list loads
   - [ ] Tapas Tour event visible
   - [ ] Tap to view details
   - [ ] All event info displays
   - [ ] "Book Now" button visible
   - [ ] Can tap (don't complete booking)

6. **Messages Tab** (3 min)
   - [ ] Chat list loads
   - [ ] Group chat visible
   - [ ] Tap to open chat
   - [ ] Messages display
   - [ ] AI suggestion visible
   - [ ] Can type message (don't send)

7. **Settings Tab** (2 min)
   - [ ] Settings screen loads
   - [ ] Developer Options visible (dev mode)
   - [ ] Demo mode toggle works
   - [ ] Can navigate back

**Result**: If all pass → ✅ Ready for demo!

---

## Full Test (2 Hours)

**Purpose**: Comprehensive testing of all features

**Run this**: After major changes, before important demos

### Hour 1: Core Features

**Authentication (15 min)**
- [ ] Test sign up flow
- [ ] Test login flow
- [ ] Test quick login
- [ ] Test logout
- [ ] Test session persistence

**Onboarding (15 min)**
- [ ] Test all onboarding steps
- [ ] Test validation on each step
- [ ] Test back navigation
- [ ] Test completion and profile creation

**Profile & Settings (15 min)**
- [ ] Test viewing own profile
- [ ] Test editing profile
- [ ] Test all settings toggles
- [ ] Test account settings
- [ ] Test privacy settings

**Feed & Discovery (15 min)**
- [ ] Test feed loading
- [ ] Test post interactions (like, comment)
- [ ] Test user profiles
- [ ] Test vibe matching
- [ ] Test search and filter

### Hour 2: Social & Events

**Friends System (20 min)**
- [ ] Test sending friend request
- [ ] Test accepting request
- [ ] Test declining request
- [ ] Test removing friend
- [ ] Test friends list
- [ ] Test real-time updates

**Events & Booking (20 min)**
- [ ] Test events list
- [ ] Test event filters
- [ ] Test event details
- [ ] Test booking flow
- [ ] Test confirmation
- [ ] Test "My Bookings"

**Messaging (15 min)**
- [ ] Test chat list
- [ ] Test creating new chat
- [ ] Test sending messages
- [ ] Test receiving messages
- [ ] Test group chat
- [ ] Test AI suggestions (if applicable)

**Safety Features (5 min)**
- [ ] Test reporting user
- [ ] Test blocking user
- [ ] Test unblocking user
- [ ] Test review system

**Result**: Document all bugs found, prioritize, and fix.

---

## Demo-Specific Test (30 Minutes)

**Purpose**: Test the exact demo flow

**Run this**: 1 hour before demo, night before demo

### Preparation (5 min)

1. **Clear All Data**
   - Settings → Developer Options → Clear All Data
   - Confirm deletion

2. **Seed Demo Data**
   - Settings → Developer Options → Seed All Demo Data
   - Wait for confirmation
   - Verify data summary shows correct counts

3. **Login as Sarah**
   - Use quick login or manual login
   - Verify Sarah's profile loads

### Demo Flow Test (20 min)

**Minute 0-1: Problem** (2 min test)
- [ ] Sarah's profile displays correctly
- [ ] Can show all profile info
- [ ] Vibes visible
- [ ] Status message shows

**Minute 1-3: Feature 1** (5 min test)
- [ ] Navigate to Feed tab
- [ ] Feed loads with posts
- [ ] Mike's post about Tapas Tour is visible
- [ ] Tap on Mike's profile
- [ ] 3 matching vibes highlighted correctly
- [ ] Navigate back
- [ ] Tap on Tapas Tour event
- [ ] Event details load completely
- [ ] Can tap "Book Now"
- [ ] Booking modal opens
- [ ] Can tap "Confirm Booking"
- [ ] Confirmation screen shows
- [ ] QR code displays
- [ ] Points awarded message shows
- [ ] "Added to group chat" message shows

**Minute 3-4: Feature 2** (4 min test)
- [ ] Navigate to Messages tab
- [ ] Tapas Tour group chat visible
- [ ] Tap to open chat
- [ ] Messages load
- [ ] Mike's message visible
- [ ] Jenny's message visible
- [ ] AI suggestion displays
- [ ] Can tap on restaurant suggestion
- [ ] Restaurant details show
- [ ] Map view accessible

**Minute 4-5: Feature 3** (3 min test)
- [ ] Navigate to Profile tab
- [ ] Can access verification info
- [ ] Verification badges display
- [ ] Safety features accessible
- [ ] Report button works

**Minute 7-8: Vision** (2 min test)
- [ ] Sarah's profile shows updated info
- [ ] Friend count increased
- [ ] Upcoming events show
- [ ] Recent activity displays

### Timing Test (4 min)

- [ ] Start timer
- [ ] Run through demo flow at presentation pace
- [ ] Stop timer
- [ ] **Target**: Complete in under 7:30

**Result**: If timing is good and all steps work → ✅ Demo ready!

---

## Performance Testing

**Purpose**: Ensure app runs smoothly under load

### App Launch Test

1. **Cold Launch**
   - Force quit app completely
   - Clear app from memory
   - Launch app
   - Time from tap to usable screen
   - **Target**: < 3 seconds

2. **Warm Launch**
   - App in background
   - Return to app
   - Time to screen
   - **Target**: < 1 second

### Scroll Performance

1. **Feed Scroll**
   - Scroll through 100+ posts
   - Check for dropped frames
   - Check for lag
   - **Target**: Smooth 60fps

2. **List Scroll**
   - Scroll through events list
   - Scroll through friends list
   - Check smoothness
   - **Target**: No jank

### Image Loading

1. **Progressive Loading**
   - Load screen with many images
   - Check if placeholders show
   - Check if images load progressively
   - **Target**: No blank spaces

2. **Caching**
   - Scroll down and back up
   - Check if images re-download
   - **Target**: Images cached, instant display

### Memory Test

1. **Long Session**
   - Use app for 30 minutes
   - Navigate through all screens multiple times
   - Check for slowdown
   - **Target**: No performance degradation

2. **Heavy Usage**
   - Load large feed
   - Open many profiles
   - Send many messages
   - Check memory usage
   - **Target**: < 200MB RAM usage

---

## Regression Testing

**Purpose**: Ensure bug fixes don't break other features

**Run this**: After fixing any P0 or P1 bug

### Steps

1. **Verify Fix**
   - [ ] Reproduce original bug
   - [ ] Confirm bug is fixed
   - [ ] Test edge cases around fix

2. **Test Related Features**
   - [ ] Test features in same screen
   - [ ] Test features using same code
   - [ ] Test navigation to/from feature

3. **Test Demo Flow**
   - [ ] Run Quick Test (15 min)
   - [ ] Verify demo flow still works end-to-end

4. **Document**
   - [ ] Update bug tracker (mark as Fixed)
   - [ ] Note any side effects discovered
   - [ ] Update test checklist if needed

---

## Bug Reporting

### How to Report a Bug

1. **Reproduce Consistently**
   - Can you make it happen again?
   - What are the exact steps?
   - Does it happen every time?

2. **Gather Information**
   - What screen/feature?
   - What did you do?
   - What did you expect?
   - What actually happened?
   - Device and OS version?
   - Screenshot or video?

3. **Log in Bug Tracker**
   - Open BUG_TRACKER.md
   - Add new entry in appropriate priority section
   - Fill out all fields
   - Assign priority (P0/P1/P2/P3)

4. **Notify Team**
   - P0 bugs: Notify immediately
   - P1 bugs: Notify same day
   - P2/P3 bugs: Can wait

### Bug Report Template

```markdown
**Bug #[ID]: [One-line description]**
- **Priority**: P0/P1/P2/P3
- **Status**: Open
- **Reported**: [Date]
- **Reporter**: [Your name]
- **Device**: [Device model, OS version]
- **Screen**: [Screen name]
- **Description**: [Detailed description]
- **Steps to Reproduce**:
  1. [Step 1]
  2. [Step 2]
  3. [Step 3]
- **Expected**: [What should happen]
- **Actual**: [What actually happens]
- **Screenshot**: [Attach or link]
- **Additional Notes**: [Any other relevant info]
```

### Good Bug Report Example

```markdown
**Bug #P1-001: Event booking confirmation doesn't show QR code**
- **Priority**: P1 (Visible in demo)
- **Status**: Open
- **Reported**: 2025-10-12 14:30
- **Reporter**: Anish
- **Device**: iPhone 14 Pro, iOS 17.1
- **Screen**: Booking Confirmation
- **Description**: After completing event booking, the confirmation screen shows but the QR code section is blank.
- **Steps to Reproduce**:
  1. Login as Sarah
  2. Navigate to Events tab
  3. Select "Tapas Tour & Wine Tasting"
  4. Tap "Book Now"
  5. Tap "Confirm Booking"
  6. View confirmation screen
- **Expected**: QR code displays in the QR code section for event check-in
- **Actual**: QR code section is empty/blank
- **Screenshot**: [screenshot_booking_confirmation.png]
- **Additional Notes**: Points awarded and group chat sections work correctly. Only QR code is missing.
```

---

## Test Environment Setup

### Seeding Demo Data

```typescript
// In Developer Settings or programmatically:
import { seedAll } from '@/lib/firebase/seedData';

// Seed all demo data
await seedAll();

// Verify data was seeded
import { getDemoDataSummary } from '@/lib/firebase/seedData';
const summary = await getDemoDataSummary();
console.log(summary);
// Expected output:
// {
//   totalUsers: 15,
//   totalHotels: 5,
//   totalEvents: 100+,
//   totalFriendships: 20+,
//   totalChats: 10+
// }
```

### Clearing Data

```typescript
// Clear all data to start fresh
import { clearAllData } from '@/lib/firebase/seedData';
await clearAllData();
```

### Quick Login Setup

```typescript
// Access quick login panel
// Tap ⚡ button in bottom right
// Select "Quick Login"
// Choose persona (Sarah, Mike, Jenny, Alex)

// Or login programmatically:
import { getDemoAccount } from '@/constants/hackathonDemo';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';

const account = getDemoAccount('sarah');
await signInWithEmailAndPassword(auth, account.email, account.password);
```

---

## Testing Best Practices

### Do's

✅ **Do** test on actual devices when possible
✅ **Do** test the demo flow frequently
✅ **Do** document every bug you find
✅ **Do** prioritize bugs correctly
✅ **Do** re-test after fixing bugs
✅ **Do** test edge cases
✅ **Do** test with real user behavior
✅ **Do** take screenshots of bugs
✅ **Do** test on different network speeds
✅ **Do** test with fresh data

### Don'ts

❌ **Don't** test only happy paths
❌ **Don't** assume features work without testing
❌ **Don't** ignore minor bugs
❌ **Don't** test with stale data
❌ **Don't** skip regression testing
❌ **Don't** test only on simulator
❌ **Don't** forget to test error states
❌ **Don't** test without seed data
❌ **Don't** rush through testing
❌ **Don't** test alone (get second opinion)

---

## Testing Checklist Quick Reference

### Before Testing
- [ ] App running
- [ ] Demo data seeded
- [ ] Test accounts ready
- [ ] Bug tracker open
- [ ] Checklist ready

### During Testing
- [ ] Follow test plan
- [ ] Document bugs immediately
- [ ] Take screenshots
- [ ] Note unexpected behavior
- [ ] Test variations

### After Testing
- [ ] Update bug tracker
- [ ] Prioritize bugs
- [ ] Share results with team
- [ ] Plan fixes
- [ ] Schedule re-test

---

## Testing Schedule

### Day Before Demo

**Morning** (9 AM - 12 PM)
- [ ] Full Test (2 hours)
- [ ] Document all bugs
- [ ] Prioritize bugs

**Afternoon** (1 PM - 5 PM)
- [ ] Fix P0 bugs
- [ ] Fix P1 bugs
- [ ] Regression test after each fix

**Evening** (6 PM - 8 PM)
- [ ] Full Test again
- [ ] Demo-Specific Test
- [ ] Verify no P0/P1 bugs remain

### Demo Day

**Morning** (2 hours before)
- [ ] Quick Test (15 min)
- [ ] Demo-Specific Test (30 min)
- [ ] Fix any critical issues found

**Final Check** (1 hour before)
- [ ] Clear data
- [ ] Seed data fresh
- [ ] Quick Test
- [ ] Time demo flow
- [ ] Confirm all green

---

## Resources

- [Testing Checklist](./TESTING_CHECKLIST.md) - Complete test suite
- [Bug Tracker](./BUG_TRACKER.md) - Bug logging
- [Demo Script](./DEMO_SCRIPT.md) - What to test for demo
- [Hackathon Prep](./HACKATHON_PREP.md) - Pre-demo checklist

---

**Remember**: Test early, test often, test thoroughly. A well-tested demo is a confident demo! 🎯
