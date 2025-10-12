# Marriott Voyage - Testing Checklist

Comprehensive testing guide for all user flows, edge cases, and demo scenarios.

**Last Updated**: 2025-10-12

---

## Quick Test (Demo Readiness - 15 Minutes)

**CRITICAL PATH** - Test this before every demo:

- [ ] App launches without crashes
- [ ] Login as Sarah works (sarah.chen@demo.com / demo123)
- [ ] Profile screen loads Sarah's data
- [ ] Feed tab shows posts
- [ ] Can navigate to Mike's profile
- [ ] Can view Tapas Tour event
- [ ] Can tap "Book Now" (don't complete)
- [ ] Messages tab loads group chat
- [ ] AI suggestion is visible in chat
- [ ] Can logout and login again

**If all above pass** → App is demo-ready ✅

---

## 1. Authentication & Onboarding

### 1.1 Sign Up / First Launch

- [ ] App opens to welcome screen
- [ ] "Get Started" button works
- [ ] Can enter email address
- [ ] Email validation works (rejects invalid emails)
- [ ] Can enter password
- [ ] Password validation works (min 8 characters)
- [ ] "Create Account" button works
- [ ] Account creates in Firebase Auth
- [ ] User redirected to onboarding

### 1.2 Onboarding Wizard

**Step 1: Basic Info**
- [ ] Name input works
- [ ] Age selector works
- [ ] Age validation (18+)
- [ ] Gender selector works
- [ ] "Next" button enabled after all fields filled
- [ ] Can go back from Step 2

**Step 2: Hotel Check-In**
- [ ] Hotel search works
- [ ] Can select a hotel from list
- [ ] Selected hotel displays correctly
- [ ] "Next" button enabled after selection
- [ ] Can go back to Step 1

**Step 3: Vibe Selection**
- [ ] All 12 vibe tags display
- [ ] Can select vibes (tap to toggle)
- [ ] Selected vibes highlight
- [ ] Can select multiple vibes
- [ ] Can deselect vibes
- [ ] Minimum 3 vibes required
- [ ] "Next" enabled after 3+ selected
- [ ] Can go back to Step 2

**Step 4: Profile Completion**
- [ ] Hometown input works
- [ ] Bio textarea works (multi-line)
- [ ] Character counter displays (max 150)
- [ ] Status message input works
- [ ] Profile image picker works (if implemented)
- [ ] "Complete Profile" button works
- [ ] Data saves to Firestore
- [ ] User redirected to main app

### 1.3 Login (Existing User)

- [ ] Email input works
- [ ] Password input works
- [ ] "Sign In" button works
- [ ] Valid credentials log in
- [ ] Invalid credentials show error
- [ ] Error message is user-friendly
- [ ] "Forgot Password" link works (if implemented)
- [ ] Successful login goes to main app

### 1.4 Quick Login (Dev Mode)

- [ ] Floating ⚡ button appears in dev mode
- [ ] Tap opens menu
- [ ] "Quick Login" option works
- [ ] Quick Login panel displays
- [ ] All 4 demo accounts shown
- [ ] Can tap Sarah → logs in as Sarah
- [ ] Can tap Mike → logs in as Mike
- [ ] Can tap Jenny → logs in as Jenny
- [ ] Can tap Alex → logs in as Alex
- [ ] Current user displays at bottom
- [ ] "Logout" button works

### 1.5 Session Management

- [ ] Login persists after app close
- [ ] Login persists after phone restart
- [ ] Logout works completely
- [ ] After logout, goes to login screen
- [ ] Can't access protected screens when logged out

---

## 2. Feed & Discovery

### 2.1 Feed Loading

- [ ] Feed tab accessible from bottom nav
- [ ] Feed loads posts on first visit
- [ ] Loading indicator shows while loading
- [ ] Posts display after loading
- [ ] "12 travelers nearby" header shows
- [ ] Empty state shows if no posts (clear data to test)

### 2.2 Post Display

- [ ] Post author name displays
- [ ] Post timestamp displays (relative time)
- [ ] Post text content displays
- [ ] Post images display (if applicable)
- [ ] Event posts show event details
- [ ] "I'm Going" posts highlight event
- [ ] Like count displays
- [ ] Comment count displays
- [ ] Verified badges show on verified users

### 2.3 Post Interactions

- [ ] Can tap post to view details
- [ ] Can tap author to view profile
- [ ] Like button works
- [ ] Like count increments
- [ ] Can unlike (tap again)
- [ ] Like count decrements
- [ ] Comment button opens comments
- [ ] Can write comment
- [ ] Can submit comment
- [ ] Comment appears in list

### 2.4 Vibe Matching

- [ ] "For You" tab shows vibe-matched users
- [ ] Matching vibe count displays (e.g., "3 matching vibes")
- [ ] Matched vibes highlight
- [ ] Can filter by specific vibes
- [ ] Filter updates results in real-time

### 2.5 Pull to Refresh

- [ ] Can pull down to refresh
- [ ] Refresh indicator shows
- [ ] Feed reloads
- [ ] New posts appear (if any)
- [ ] Indicator dismisses after load

### 2.6 Infinite Scroll

- [ ] Scrolling to bottom loads more posts
- [ ] "Loading more..." footer shows
- [ ] More posts append to list
- [ ] No duplicate posts
- [ ] Reaches end eventually (shows "No more posts")

### 2.7 Search & Filter

- [ ] Search bar works
- [ ] Can type search query
- [ ] Results filter as you type
- [ ] Can search by name
- [ ] Can search by vibe
- [ ] Clear search button works
- [ ] Returns to full feed after clear

---

## 3. Friends System

### 3.1 Friend Discovery

- [ ] "Find Friends" screen accessible
- [ ] Displays suggested friends
- [ ] Shows vibe match count
- [ ] Shows mutual friends (if any)
- [ ] Shows verification badges
- [ ] Can view suggested friend's profile

### 3.2 Search Users

- [ ] Search bar works
- [ ] Can type user name
- [ ] Results update as you type
- [ ] Shows profile preview in results
- [ ] Can tap result to view profile
- [ ] No results state shows when appropriate

### 3.3 Send Friend Request

- [ ] "Add Friend" button visible on non-friend profiles
- [ ] Tap sends friend request
- [ ] Button changes to "Request Sent"
- [ ] Request appears in recipient's friend requests
- [ ] Can cancel sent request
- [ ] Button reverts to "Add Friend" after cancel

### 3.4 Receive Friend Request

- [ ] Friend request notification appears
- [ ] Friend requests screen shows pending requests
- [ ] Request shows sender info
- [ ] "Accept" button works
- [ ] "Decline" button works
- [ ] Accepted request creates friendship
- [ ] Both users become friends
- [ ] Declined request disappears

### 3.5 Friends List

- [ ] "Friends" tab shows all friends
- [ ] Friend count displays correctly
- [ ] Can search friends list
- [ ] Can tap friend to view profile
- [ ] Online status shows (green dot)
- [ ] Last active time shows for offline friends
- [ ] Empty state shows when no friends

### 3.6 Remove Friend

- [ ] "Remove Friend" button on friend profiles
- [ ] Tap shows confirmation dialog
- [ ] Confirm removes friendship
- [ ] Friend disappears from friends list
- [ ] Removed from both users' friend lists
- [ ] Cancel keeps friendship
- [ ] Can re-add after removing

### 3.7 Real-Time Updates

- [ ] Friend comes online → status updates
- [ ] Friend goes offline → status updates
- [ ] New friend request → notification appears
- [ ] Friend accepts request → becomes friend instantly
- [ ] All updates happen without refresh

---

## 4. Events & Booking

### 4.1 Events List

- [ ] Events tab loads event list
- [ ] Events display correctly
- [ ] Event title shows
- [ ] Event image shows
- [ ] Event time shows
- [ ] Event price shows
- [ ] Attendee count shows (e.g., "12 going")
- [ ] Capacity indicator shows (e.g., "12/16")
- [ ] Event type badge shows (Marriott vs Partner)
- [ ] Vibe tags display

### 4.2 Event Filters

- [ ] Filter button opens filter modal
- [ ] Can filter by category
- [ ] Can filter by price range
- [ ] Can filter by date
- [ ] Can filter by time
- [ ] Can filter by type (Marriott/Partner)
- [ ] Apply filters updates list
- [ ] Clear filters resets to all events
- [ ] Filter count badge shows active filters

### 4.3 Event Details

- [ ] Tap event opens details screen
- [ ] All event info displays:
  - [ ] Title
  - [ ] Description
  - [ ] Host name
  - [ ] Date and time
  - [ ] Location
  - [ ] Price
  - [ ] Capacity (e.g., "12 / 16 spots filled")
  - [ ] Vibes
  - [ ] What's included
- [ ] Map shows event location (if implemented)
- [ ] Host rating shows
- [ ] Reviews display (if any)
- [ ] "Who's Going" list shows attendees
- [ ] Can tap attendee to view profile

### 4.4 Event Booking

- [ ] "Book Now" button visible
- [ ] Button disabled if full capacity
- [ ] Tap opens booking modal
- [ ] Modal shows:
  - [ ] Event summary
  - [ ] Price breakdown
  - [ ] Seat/spot selector (if applicable)
  - [ ] Total price
  - [ ] Payment method (or "Charge to Room")
- [ ] Can select number of spots (if applicable)
- [ ] Price updates based on selection
- [ ] Terms and conditions checkbox
- [ ] "Confirm Booking" button
- [ ] "Cancel" closes modal

### 4.5 Booking Confirmation

- [ ] Booking processes
- [ ] Confirmation screen shows:
  - [ ] Success checkmark animation
  - [ ] "Booking Confirmed!" message
  - [ ] QR code for check-in
  - [ ] Booking details
  - [ ] Points earned (if gamification enabled)
  - [ ] "Added to group chat" message
- [ ] "View Group Chat" button works
- [ ] "Add to Calendar" button works (if implemented)
- [ ] "Share" button works (if implemented)

### 4.6 My Bookings

- [ ] "My Bookings" screen shows all bookings
- [ ] Upcoming bookings display first
- [ ] Past bookings display after
- [ ] Each booking shows:
  - [ ] Event name
  - [ ] Date and time
  - [ ] QR code
  - [ ] Status (confirmed, checked-in, completed)
- [ ] Can tap booking for details
- [ ] "Cancel Booking" button works
- [ ] Cancel shows confirmation dialog
- [ ] Confirm cancellation removes booking
- [ ] Refund info displays (if applicable)

### 4.7 "I'm Going" Post

- [ ] Booking creates "I'm Going" post
- [ ] Post appears in feed
- [ ] Post links to event
- [ ] Friends can see post
- [ ] Can comment on post
- [ ] Can like post

### 4.8 Map View

- [ ] "Map View" toggle works
- [ ] Map displays with event pins
- [ ] Pins show event location
- [ ] Tap pin shows event preview
- [ ] Tap preview opens event details
- [ ] User location shows (if permission granted)
- [ ] Distance to events displays

---

## 5. Messaging

### 5.1 Chat List

- [ ] Messages tab loads chat list
- [ ] All conversations display
- [ ] Most recent message shows
- [ ] Timestamp shows
- [ ] Unread badge shows on unread chats
- [ ] Unread count accurate
- [ ] Online status shows for 1-on-1 chats
- [ ] Group chat shows participant count
- [ ] Empty state shows when no chats

### 5.2 Create New Chat

- [ ] "New Message" button works
- [ ] Opens user selector
- [ ] Can search users
- [ ] Can select user
- [ ] Can select multiple users (group chat)
- [ ] "Create Chat" button works
- [ ] Chat creates and opens
- [ ] Can send first message

### 5.3 Send Messages

- [ ] Can type in message input
- [ ] "Send" button appears when text entered
- [ ] Tap send → message sends
- [ ] Message appears in chat
- [ ] Message timestamp shows
- [ ] Sender name shows (in group chats)
- [ ] Can send empty line (just hit enter)
- [ ] Message input clears after send

### 5.4 Receive Messages

- [ ] New messages appear in real-time
- [ ] No need to refresh
- [ ] Message notification appears (in-app)
- [ ] Unread badge updates
- [ ] Chat list reorders (new message to top)
- [ ] Scroll to bottom on new message

### 5.5 Group Chat (Event RSVP)

- [ ] Booking creates group chat
- [ ] All attendees added to chat
- [ ] Group name shows event name
- [ ] Participant count shows
- [ ] Can view participants list
- [ ] All members can send messages
- [ ] Messages show sender name
- [ ] Can tap sender to view profile

### 5.6 AI Suggestions (If Implemented)

- [ ] AI assistant appears in group chat
- [ ] Suggestions relevant to conversation
- [ ] Restaurant suggestions show
- [ ] Can tap suggestion for details
- [ ] Suggestions include:
  - [ ] Restaurant name
  - [ ] Rating
  - [ ] Distance
  - [ ] Price range
- [ ] "Send to group" button works

### 5.7 Read Receipts

- [ ] Message shows "Sent" status
- [ ] Message shows "Delivered" status
- [ ] Message shows "Read" status
- [ ] Read status updates in real-time
- [ ] Shows who read (in group chats)

### 5.8 Chat Expiration

- [ ] Chats expire 48 hours after event
- [ ] Expired chat shows notice
- [ ] Can view old messages
- [ ] Can't send new messages in expired chat
- [ ] Expired chats move to "Archived"

### 5.9 Delete Chat

- [ ] Swipe to delete (iOS)
- [ ] Long press → Delete (Android)
- [ ] Delete confirmation shows
- [ ] Confirm deletes chat
- [ ] Chat removed from list
- [ ] Cancel keeps chat

---

## 6. Profile & Settings

### 6.1 View Own Profile

- [ ] Profile tab loads own profile
- [ ] All info displays:
  - [ ] Profile photo
  - [ ] Name
  - [ ] Age
  - [ ] Verification badge
  - [ ] Hometown
  - [ ] Current hotel
  - [ ] Vibes
  - [ ] Bio
  - [ ] Status message
  - [ ] Friend count
  - [ ] Post count
  - [ ] Events attended count
- [ ] "Edit Profile" button visible

### 6.2 Edit Profile

- [ ] "Edit Profile" opens edit screen
- [ ] All fields pre-filled with current data
- [ ] Can edit name
- [ ] Can edit age
- [ ] Can edit hometown
- [ ] Can change profile photo
- [ ] Can edit bio
- [ ] Can edit status message
- [ ] Can change vibes
- [ ] "Save" button works
- [ ] Changes save to Firestore
- [ ] Profile updates immediately
- [ ] "Cancel" discards changes

### 6.3 View Other's Profile

- [ ] Tap user → opens their profile
- [ ] All public info displays
- [ ] Shows vibe match count
- [ ] Shows mutual friends count
- [ ] "Add Friend" button (if not friends)
- [ ] "Message" button (if friends)
- [ ] "Remove Friend" button (if friends)
- [ ] Shows their recent posts
- [ ] Shows their upcoming events

### 6.4 Bonvoy Card (Points & Rewards)

- [ ] "Bonvoy Card" displays on profile
- [ ] Shows current points balance
- [ ] Shows tier status (Silver/Gold)
- [ ] Shows next reward milestone
- [ ] Points update after booking
- [ ] Points update after check-in
- [ ] "Redeem Points" button works (if implemented)

### 6.5 Verification

- [ ] Verification status displays
- [ ] "Verify Account" button for unverified users
- [ ] Opens verification flow
- [ ] Silver verification flow works:
  - [ ] Email confirmation
  - [ ] Hotel booking verification
- [ ] Gold verification flow works:
  - [ ] ID upload
  - [ ] Photo verification
  - [ ] Processing message shows
- [ ] Verification badge appears after approval
- [ ] Badge color matches tier (Silver/Gold)

### 6.6 Settings

- [ ] Settings screen accessible
- [ ] All sections display:
  - [ ] Account Settings
  - [ ] Privacy Settings
  - [ ] Notification Settings
  - [ ] App Preferences
  - [ ] Safety & Support
  - [ ] About
  - [ ] Developer Options (if dev mode)

**Account Settings:**
- [ ] Email displays (not editable)
- [ ] "Change Password" works
- [ ] "Delete Account" shows confirmation
- [ ] Account deletion works

**Privacy Settings:**
- [ ] "Profile Visibility" toggle works
- [ ] "Show Online Status" toggle works
- [ ] "Allow Friend Requests" toggle works
- [ ] Settings save immediately

**Notification Settings:**
- [ ] "Push Notifications" toggle works
- [ ] "Friend Requests" toggle works
- [ ] "Messages" toggle works
- [ ] "Events" toggle works
- [ ] "Marketing" toggle works

**App Preferences:**
- [ ] "Theme" selector works (Light/Dark/Auto)
- [ ] Theme applies immediately
- [ ] "Language" selector works (if implemented)
- [ ] "Distance Units" selector works (Miles/Km)

**Safety & Support:**
- [ ] "Safety Guidelines" opens info
- [ ] "Report a Problem" opens form
- [ ] "Contact Support" opens email/chat
- [ ] "Terms of Service" opens document
- [ ] "Privacy Policy" opens document

**Developer Options (Dev Mode Only):**
- [ ] "Demo Mode" toggle works
- [ ] "Seed Demo Data" button works
- [ ] "View Data Summary" works
- [ ] "Clear All Data" works (with confirmation)
- [ ] Demo persona selector works

### 6.7 Logout

- [ ] "Logout" button in settings
- [ ] Tap shows confirmation
- [ ] Confirm logs out
- [ ] Returns to login screen
- [ ] Session cleared
- [ ] Can log back in

---

## 7. Safety & Moderation

### 7.1 Report User

- [ ] "Report" button on user profiles
- [ ] Tap opens report modal
- [ ] Report categories display:
  - [ ] Spam
  - [ ] Harassment
  - [ ] Inappropriate content
  - [ ] Fake profile
  - [ ] Other
- [ ] Can select category
- [ ] Can enter additional details
- [ ] "Submit Report" works
- [ ] Confirmation message shows
- [ ] "Cancel" closes modal

### 7.2 Report Content

- [ ] "Report" option on posts
- [ ] Tap opens report modal
- [ ] Can select reason
- [ ] Can add details
- [ ] Submit works
- [ ] Content flagged for review

### 7.3 Block User

- [ ] "Block User" on profile menu
- [ ] Confirmation dialog shows
- [ ] Explains what blocking does
- [ ] Confirm blocks user
- [ ] Blocked user:
  - [ ] Removed from friends
  - [ ] Can't send messages
  - [ ] Can't see posts
  - [ ] Can't send friend requests
  - [ ] Hidden from discovery
- [ ] "Manage Blocked Users" in settings works

### 7.4 Unblock User

- [ ] "Blocked Users" list in settings
- [ ] Shows all blocked users
- [ ] "Unblock" button on each
- [ ] Tap unblocks user
- [ ] User reappears in discovery
- [ ] Can interact again

### 7.5 Review System

- [ ] Can leave review after event
- [ ] Review form shows:
  - [ ] Star rating (1-5)
  - [ ] Written review
  - [ ] Categories (fun, organized, etc.)
- [ ] Submit posts review
- [ ] Review appears on event
- [ ] Review appears on host profile
- [ ] Can edit own review
- [ ] Can delete own review

---

## 8. Edge Cases & Error Handling

### 8.1 Network Errors

- [ ] No internet → error message shows
- [ ] Error message is user-friendly
- [ ] "Retry" button works
- [ ] Cached data displays when offline
- [ ] App doesn't crash when offline
- [ ] Reconnect → data syncs

### 8.2 Loading States

- [ ] All screens show loading indicators
- [ ] Loading indicators dismiss after load
- [ ] Skeleton screens show (if implemented)
- [ ] No blank screens during load
- [ ] Timeout after 30 seconds → error

### 8.3 Empty States

- [ ] No friends → "No friends yet" message
- [ ] No messages → "No messages" message
- [ ] No bookings → "No bookings yet" message
- [ ] No posts → "No posts yet" message
- [ ] All empty states have CTA buttons
- [ ] CTAs navigate to correct screens

### 8.4 Form Validation

- [ ] Email validation works
- [ ] Password strength indicator works
- [ ] Required fields marked
- [ ] Submit disabled if invalid
- [ ] Error messages show inline
- [ ] Error messages clear when fixed

### 8.5 Long Text Handling

- [ ] Very long names truncate
- [ ] Very long bios show "Read more"
- [ ] Expand works
- [ ] Long messages wrap correctly
- [ ] No horizontal scrolling
- [ ] Special characters display correctly

### 8.6 Special Characters

- [ ] Emojis display correctly in names
- [ ] Emojis display in messages
- [ ] Emojis display in bios
- [ ] Unicode characters work
- [ ] Right-to-left languages work (if supported)

### 8.7 Rapid Tapping

- [ ] Double-tap button → only one action
- [ ] Rapid scroll → no crashes
- [ ] Rapid navigation → no errors
- [ ] Debouncing works on buttons

### 8.8 App Backgrounding

- [ ] App backgrounds correctly
- [ ] Returns to same screen when resumed
- [ ] Data still loaded
- [ ] No crashes on resume
- [ ] Updates fetch when resumed

### 8.9 Memory Pressure

- [ ] Large images don't crash app
- [ ] Many images load correctly
- [ ] Image caching works
- [ ] Memory warnings handled
- [ ] App doesn't get killed

### 8.10 Deleted/Missing Data

- [ ] Deleted user → shows placeholder
- [ ] Deleted event → shows "Event removed"
- [ ] Deleted message → shows "Message deleted"
- [ ] Missing image → shows placeholder
- [ ] No crashes on missing data

---

## 9. Platform-Specific Testing

### 9.1 iOS Testing

**Devices:**
- [ ] iPhone SE (small screen)
- [ ] iPhone 14 (standard)
- [ ] iPhone 14 Pro Max (large)
- [ ] iPad (tablet layout)

**iOS Features:**
- [ ] Safe area insets work
- [ ] Notch doesn't overlap content
- [ ] Swipe gestures work
- [ ] Pull to refresh works
- [ ] Haptic feedback works
- [ ] System share sheet works
- [ ] Native alerts work

### 9.2 Android Testing

**Devices:**
- [ ] Small phone (5")
- [ ] Standard phone (6")
- [ ] Large phone (6.5"+)
- [ ] Tablet

**Android Features:**
- [ ] Back button works
- [ ] Status bar spacing correct
- [ ] Navigation bar spacing correct
- [ ] Android share intent works
- [ ] System alerts work
- [ ] Material design components render

### 9.3 Cross-Platform Consistency

- [ ] Colors match on both platforms
- [ ] Fonts render similarly
- [ ] Spacing consistent
- [ ] Buttons look similar
- [ ] Navigation feels native
- [ ] Gestures work on both

---

## 10. Performance Testing

### 10.1 App Launch

- [ ] Cold launch < 3 seconds
- [ ] Warm launch < 1 second
- [ ] Splash screen shows
- [ ] No white flash
- [ ] Smooth transition to app

### 10.2 Screen Transitions

- [ ] Navigation smooth (60fps)
- [ ] No jank during transitions
- [ ] Back navigation smooth
- [ ] Modal animations smooth
- [ ] Tab switching instant

### 10.3 List Scrolling

- [ ] Feed scrolls smoothly
- [ ] No dropped frames
- [ ] Images load as you scroll
- [ ] Infinite scroll doesn't lag
- [ ] No memory leaks on long scrolls

### 10.4 Image Loading

- [ ] Images load progressively
- [ ] Placeholders show while loading
- [ ] No layout shift when image loads
- [ ] Failed images show error state
- [ ] Image caching works

### 10.5 Large Data Sets

- [ ] 100+ posts → feed still smooth
- [ ] 50+ friends → friends list smooth
- [ ] 100+ events → events list smooth
- [ ] Large chat history → scrolls smoothly
- [ ] No performance degradation

### 10.6 Battery Usage

- [ ] Background usage minimal
- [ ] Location services efficient
- [ ] Network calls batched
- [ ] No excessive polling
- [ ] App doesn't drain battery

---

## 11. Demo-Specific Tests

### 11.1 Demo Data

- [ ] Seed data function works
- [ ] 15 users created
- [ ] 5 hotels created
- [ ] 100+ events created
- [ ] 20+ friendships created
- [ ] 10+ chats created
- [ ] Data looks realistic

### 11.2 Demo Flow (8-Minute Presentation)

**Minute 0-1: Problem**
- [ ] Sarah's profile loads
- [ ] Profile shows all info correctly
- [ ] Status message displays

**Minute 1-3: Feature 1**
- [ ] Feed loads with posts
- [ ] Mike's Tapas Tour post visible
- [ ] Tap Mike → profile loads
- [ ] 3 matching vibes highlighted
- [ ] Back to feed
- [ ] Tap Tapas Tour event
- [ ] Event details load
- [ ] "12 going" shows
- [ ] Tap "Book Now"
- [ ] Confirmation shows with QR

**Minute 3-4: Feature 2**
- [ ] Navigate to Messages
- [ ] Tapas Tour group chat visible
- [ ] Messages loaded
- [ ] AI suggestion displays
- [ ] Restaurant details show
- [ ] Map view loads

**Minute 4-5: Feature 3**
- [ ] Navigate to verification
- [ ] Badges display correctly
- [ ] Safety features accessible
- [ ] Report button works

**Minute 7-8: Vision**
- [ ] Sarah's profile shows updates
- [ ] Friend count increased
- [ ] Upcoming events show

### 11.3 Quick Login

- [ ] ⚡ button visible in dev mode
- [ ] Quick login panel opens
- [ ] Sarah login works
- [ ] Mike login works
- [ ] Switch between accounts works
- [ ] Logout works

### 11.4 Demo Mode Settings

- [ ] Demo mode toggle works
- [ ] Seed data button works
- [ ] Data summary shows correctly
- [ ] Clear data works (with confirmation)
- [ ] Persona selector works

---

## 12. Bug Priority System

### P0: Critical - Blocks Demo
**Fix immediately** - Demo cannot proceed

Examples:
- App crashes on launch
- Can't login
- Can't navigate between screens
- Core feature completely broken

### P1: High - Visible in Demo
**Fix today** - Will be seen during presentation

Examples:
- UI elements misaligned
- Text cut off
- Images not loading
- Animations janky
- Error messages unclear

### P2: Medium - Edge Cases
**Fix if time permits** - Might be noticed

Examples:
- Rare error conditions
- Minor visual bugs
- Performance issues under load
- Missing error handling

### P3: Low - Nice to Have
**Document for v2** - Not critical

Examples:
- Feature enhancements
- Minor UX improvements
- Additional validations
- Polish items

---

## 13. Test Results Template

Use this template to document your testing:

```markdown
## Test Session: [Date/Time]

**Tester**: [Name]
**Device**: [iPhone 14 Pro / Pixel 7]
**OS Version**: [iOS 17 / Android 13]
**App Build**: [Version]

### Tests Passed: [X/Y]

✅ Authentication & Onboarding (10/10)
✅ Feed & Discovery (8/10)
⚠️ Friends System (9/10)
❌ Events & Booking (7/10)
✅ Messaging (10/10)

### Bugs Found:

**Bug #1: Event booking crashes on confirm**
- Priority: P0
- Steps to reproduce:
  1. Open Tapas Tour event
  2. Tap "Book Now"
  3. Tap "Confirm Booking"
  4. App crashes
- Expected: Booking confirmation shows
- Actual: App crashes
- Screenshot: [Attach]

**Bug #2: Long names cut off in chat**
- Priority: P2
- Steps to reproduce:
  1. User with name > 20 characters
  2. Send message in group chat
  3. Name truncated incorrectly
- Expected: Name truncates with "..."
- Actual: Name cuts mid-character
- Screenshot: [Attach]

### Performance Notes:
- Feed scroll smooth (60fps)
- Image loading could be faster
- App launch: 2.1s (good)

### Next Steps:
- [ ] Fix P0 booking crash
- [ ] Retest booking flow
- [ ] Document P2 bugs
```

---

## 14. Pre-Demo Final Check

**Do this 1 hour before demo:**

- [ ] Clear all data
- [ ] Seed demo data fresh
- [ ] Login as Sarah
- [ ] Navigate through demo flow once
- [ ] Time it (should be < 7:30)
- [ ] Check battery (should be 100%)
- [ ] Check network connection
- [ ] Close all other apps
- [ ] Enable Do Not Disturb
- [ ] Disable auto-lock
- [ ] Set brightness to 100%

**All green?** → Ready to demo! 🚀

---

## 15. Quick Bug Report Form

Use this for rapid bug logging during testing:

```
BUG #: ___
PRIORITY: P0 / P1 / P2 / P3
SCREEN: _______________
ISSUE: _______________
REPRO: _______________
EXPECTED: _____________
ACTUAL: _______________
FIX: __________________
STATUS: Open / In Progress / Fixed / Won't Fix
```

---

## Testing Resources

- [Demo Script](./DEMO_SCRIPT.md) - What to test for demo
- [Demo Walkthrough](./DEMO_WALKTHROUGH.md) - Screen-by-screen flow
- [App Progress](./APP_PROGRESS.md) - Feature inventory

---

**Remember**: Perfect is the enemy of good. Focus on P0 and P1 bugs. P2 and P3 can wait for post-demo. 🎯
