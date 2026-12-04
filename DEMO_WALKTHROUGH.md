# RoamMates - Demo Walkthrough Guide

Step-by-step visual guide for the hackathon demo presentation.

---

## 60-second portfolio demo

Use two fresh app installs or two devices pointed at the same development Firebase project. Enable Anonymous Authentication and configure Firestore using the [Firebase setup guide](FIREBASE_SETUP_GUIDE.md). Prepare one upcoming hotel-hosted event for the fictional Tagus Lantern Hotel in Lisbon (hotel ID: hotel_lisbon).

| Time | Show on screen | What to say |
| --- | --- | --- |
| 0:00–0:15 | Alex and Sam select Tagus Lantern Hotel and share at least three interests. Show the hotel screen on one device while the other completes onboarding. | “RoamMates helps solo travelers meet people staying at the same hotel.” |
| 0:15–0:30 | Open Alex’s Feed and show Sam’s match card. | “The feed surfaces guests with overlapping interests.” |
| 0:30–0:45 | Open Events, choose Hotel-hosted, open the Lisbon event, and tap RSVP. Reopen the event and confirm that Cancel RSVP appears. | “Guests can find activities and RSVP to make a plan.” |
| 0:45–1:00 | Tap Message on Sam’s card. Send “Meet in the lobby?” from Alex, then show Sam receive it and reply. | “Once they’ve found someone to meet, guests can work out the details in chat.” |

Before recording, save both profiles, refresh the Feed, verify the RSVP survives reopening, and exchange messages in both directions. Use fictional traveler names and keep Firebase configuration and console screens out of the recording.

---

## Pre-Demo Setup (Do This First!)

### 1. Load Demo Data
```bash
# In Developer Settings Screen:
1. Open app
2. Navigate to Settings → Developer Options
3. Toggle "Enable Demo Mode" ON
4. Tap "Seed All Demo Data"
5. Wait for confirmation (10-15 seconds)
6. Verify data loaded:
   - Tap "View Data Summary"
   - Should show:
     ✓ 15 users
     ✓ 5 hotels
     ✓ 100+ events
     ✓ 20+ friendships
     ✓ 10+ chats
```

### 2. Quick Login as Sarah
```bash
# Option A: Using Quick Login Panel
1. Tap floating ⚡ button (bottom right)
2. Tap "Quick Login"
3. Select "Sarah Chen"
4. Wait for auto-login
5. Confirm you're on Sarah's profile

# Option B: Manual Login
1. Logout if already logged in
2. Enter: sarah.chen@demo.com
3. Enter: demo123
4. Tap "Sign In"
```

### 3. Verify Demo is Ready
Navigate through these screens to pre-load data:

✅ **Profile Tab** - Sarah's profile visible
✅ **Feed Tab** - Posts showing, Mike's tapas post at top
✅ **Events Tab** - Tapas Tour event visible
✅ **Messages Tab** - Group chat with messages
✅ **Settings Tab** - Demo mode enabled

**Important**: Navigating once pre-loads all data for smooth demo!

---

## Screen-by-Screen Walkthrough

### Screen 1: Sarah's Profile (Opening - 0:10 to 1:00)

**Location**: Profile Tab

**What You'll See**:
```
┌─────────────────────────────┐
│  👩‍🦰 Sarah Chen             │
│  📍 Tagus Lantern Hotel         │
│  ✨ Gold Verified           │
│                             │
│  Age: 23                    │
│  From: San Francisco, USA   │
│                             │
│  Vibes: 🍽️ 🎨 🌃          │
│  Foodie | Culture | Nightlife│
│                             │
│  Bio: Solo traveler...      │
│  Status: First time in      │
│  Lisbon! 🇵🇹               │
│                             │
│  Friends: 5 • Posts: 2      │
└─────────────────────────────┘
```

**What to Say**:
> "This is Sarah. She's 23, traveling solo in Lisbon for the first time."

**What to Do**:
1. Show her profile photo (emoji 👩‍🦰)
2. Point to "Solo traveler" in bio
3. Gesture to "First time in Lisbon" status
4. Build empathy with judges

**Timing**: 15 seconds

---

### Screen 2: The Problem (Booking.com Comparison)

**Location**: Still on Profile Tab (or show comparison visual)

**What You'll See**:
```
┌─────────────────────────────┐
│  Booking.com / Airbnb       │
│                             │
│  ✅ Hotel room booked       │
│  ✅ Amenities listed        │
│  ✅ Reviews shown           │
│                             │
│  ❌ No social features      │
│  ❌ No community            │
│  ❌ No events              │
│  ❌ No connections          │
│                             │
│  = Just a bed. No adventure.│
└─────────────────────────────┘
```

**What to Say**:
> "Current booking apps? They just give you a bed. No community. No experiences. No connections."

**Timing**: 15 seconds

---

### Screen 3: The Feed (Feature 1 Start - 1:00)

**Location**: Tap Feed Tab

**What You'll See**:
```
┌─────────────────────────────┐
│  🏨 12 travelers nearby     │
│  ─────────────────────      │
│  👨 Mike Rodriguez  2h ago  │
│  Who wants to join the      │
│  Tapas Tour tonight? 7 PM!  │
│  🍷                         │
│  👥 12 going                │
│  💬 5 comments              │
│  ─────────────────────      │
│  👩 Jenny Park      4h ago  │
│  Morning yoga was amazing!  │
│  Anyone up for brunch? 🧘‍♀️ │
│  ❤️ 8   💬 3               │
│  ─────────────────────      │
│  👨 Carlos Martinez 6h ago  │
│  Found the best viewpoint!  │
│  📸                         │
│  ❤️ 24  💬 7               │
└─────────────────────────────┘
```

**What to Say**:
> "Sarah opens RoamMates. Immediately, she sees 12 other travelers staying at her hotel RIGHT NOW. Mike posted 2 hours ago: 'Who wants to join the Tapas Tour tonight?' Already 12 people going."

**What to Do**:
1. Tap Feed tab
2. Point to "12 travelers nearby" header
3. Scroll down slightly to show multiple posts
4. Tap on Mike's post about Tapas Tour

**Timing**: 20 seconds

---

### Screen 4: Mike's Profile (Matching - 1:20)

**Location**: Tap on Mike Rodriguez profile

**What You'll See**:
```
┌─────────────────────────────┐
│  ← Back                     │
│  👨 Mike Rodriguez          │
│  📍 Cobalt Courtyard Hotel      │
│  ⭐ Silver Verified         │
│                             │
│  Age: 25                    │
│  From: Miami, USA           │
│                             │
│  ✨ 3 Matching Vibes        │
│  🍽️ Foodie                 │
│  🎨 Culture                 │
│  🌃 Nightlife               │
│                             │
│  Also interested in:        │
│  🏖️ Beach • 🏃 Fitness     │
│                             │
│  Bio: Beach lover and       │
│  adventure seeker...        │
│                             │
│  Status: Surfing every      │
│  day 🏄                     │
│                             │
│  🟢 Online now              │
│  [Add Friend] [Message]     │
└─────────────────────────────┘
```

**What to Say**:
> "She clicks on Mike. Here's the magic - our vibe-based matching algorithm. 3 shared interests: Foodie, Culture, Nightlife. These aren't random tags. This is how we ensure Sarah meets people she'll actually want to hang out with."

**What to Do**:
1. Point to "3 Matching Vibes" with emphasis
2. Highlight each shared vibe
3. Show verification badge
4. Show "Online now" status
5. Scroll down to see bio

**Timing**: 25 seconds

---

### Screen 5: Tapas Tour Event (Booking - 1:45)

**Location**: Back button → Feed → Tap on Tapas Tour event

**What You'll See**:
```
┌─────────────────────────────┐
│  ← Back                     │
│  🍷 Tapas Tour & Wine       │
│  Tasting                    │
│                             │
│  📅 Tonight at 7:00 PM      │
│  📍 Alfama District         │
│  💰 €45 per person          │
│  👥 12 / 16 spots filled    │
│                             │
│  Hosted by:                 │
│  Local Food Tours (Partner) │
│  ⭐⭐⭐⭐⭐ (124 reviews)     │
│                             │
│  Vibes:                     │
│  🍽️ Foodie • 🎨 Culture    │
│  🌃 Nightlife               │
│                             │
│  Description:               │
│  Discover authentic         │
│  Portuguese tapas with      │
│  fellow travelers!          │
│                             │
│  What's Included:           │
│  • 6 tapas tastings         │
│  • 3 wine pairings          │
│  • Local guide              │
│  • Small group (max 16)     │
│                             │
│  ✨ 12 from your hotel      │
│  are going!                 │
│                             │
│  [Book Now - €45]           │
└─────────────────────────────┘
```

**What to Say**:
> "Tapas Tour and Wine Tasting, tonight at 7 PM, Alfama District. $45. 12 out of 16 spots filled. This is partner content - we work with local tour companies to offer authentic experiences. One tap. She's in."

**What to Do**:
1. Scroll through event details
2. Point to "12 / 16 spots filled"
3. Show "12 from your hotel" callout
4. Tap "Book Now" button confidently
5. Wait for confirmation animation

**Timing**: 45 seconds

---

### Screen 6: Booking Confirmation (The Magic Moment - 2:30)

**Location**: Booking confirmation modal

**What You'll See**:
```
┌─────────────────────────────┐
│  ✅ Booking Confirmed!      │
│                             │
│  🎟️                         │
│  ┌─────────────────────┐   │
│  │ [QR CODE]           │   │
│  │                     │   │
│  │                     │   │
│  └─────────────────────┘   │
│                             │
│  Tapas Tour & Wine Tasting  │
│  Tonight at 7:00 PM         │
│                             │
│  Show this QR code at       │
│  check-in                   │
│                             │
│  ✨ You earned 50 points!   │
│                             │
│  Added to group chat with   │
│  12 other attendees         │
│                             │
│  [View Group Chat]          │
│  [Add to Calendar]          │
│  [Share with Friends]       │
└─────────────────────────────┘
```

**What to Say**:
> "Boom. Booking confirmed. QR code for check-in. 50 points earned. But more importantly... she's instantly added to the group chat with all 12 attendees."

**What to Do**:
1. Let confirmation animation play
2. Point to QR code
3. Point to "50 points earned"
4. Emphasize "Added to group chat"
5. Tap "View Group Chat"

**Timing**: 30 seconds

---

### Screen 7: Group Chat (Feature 2 - 3:00)

**Location**: Messages Tab → Tapas Tour Group

**What You'll See**:
```
┌─────────────────────────────┐
│  ← Tapas Tour Group (13)    │
│  🟢 6 online                │
│  ─────────────────────      │
│                             │
│  Mike Rodriguez    10m ago  │
│  Hey everyone! Excited for  │
│  tonight! 🍷                │
│                             │
│  Jenny Park         8m ago  │
│  Same! Should we grab       │
│  dinner after?              │
│                             │
│  💡 AI Assistant    5m ago  │
│  Suggestion: Highly-rated   │
│  restaurants near the tour  │
│  ending point:              │
│                             │
│  • Casa do Bacalhau         │
│    (Portuguese) ⭐⭐⭐⭐⭐  │
│  • Cervejaria Ramiro        │
│    (Seafood) ⭐⭐⭐⭐⭐     │
│  • Time Out Market          │
│    (Food Hall) ⭐⭐⭐⭐     │
│                             │
│  [Tap to see details]       │
│                             │
│  You             Just now   │
│  │ Type a message...        │
└─────────────────────────────┘
```

**What to Say**:
> "Mike's already chatting: 'Hey everyone! Excited for tonight!' Jenny replied: 'Should we grab dinner after?' Our AI assistant sees the conversation and jumps in with suggestions: 'Highly-rated restaurants near the tour ending point.' It's not creepy AI. It's helpful AI."

**What to Do**:
1. Show group chat with messages
2. Point to Mike's message
3. Point to Jenny's question
4. Scroll to AI suggestion
5. Tap on restaurant suggestion

**Timing**: 45 seconds

---

### Screen 8: Restaurant Invite (One-Tap Coordination - 3:20)

**Location**: Restaurant detail view

**What You'll See**:
```
┌─────────────────────────────┐
│  ← Back to Chat             │
│  Casa do Bacalhau           │
│  Traditional Portuguese     │
│  ⭐⭐⭐⭐⭐ (847 reviews)     │
│                             │
│  📍 5 min walk from tour    │
│  💰 €€ • Portuguese         │
│  🕗 Open until 11 PM        │
│                             │
│  Popular dishes:            │
│  • Bacalhau à Brás          │
│  • Grilled Octopus          │
│  • Cozido à Portuguesa      │
│                             │
│  ───────────────────────    │
│                             │
│  [Invite Group to Dinner]   │
│  [View on Map]              │
│  [Save for Later]           │
└─────────────────────────────┘
```

**What to Say**:
> "Sarah taps on Casa do Bacalhau. One tap to send the invitation to the group."

**What to Do**:
1. Show restaurant details
2. Point to "5 min walk from tour"
3. Tap "Invite Group to Dinner"
4. Show notification "Jenny accepted"

**Timing**: 15 seconds

---

### Screen 9: Notification + Map (3:35)

**Location**: Notification banner → Map view

**What You'll See**:
```
┌─────────────────────────────┐
│  🎉 Jenny is joining you    │
│  for dinner!                │
│  ───────────────────────    │
│                             │
│  [Map View]                 │
│  ┌─────────────────────┐   │
│  │   📍Hotel Hotel  │   │
│  │        │            │   │
│  │        │ 🚶 15 min  │   │
│  │        ↓            │   │
│  │   🍷 Tour Start     │   │
│  │        │            │   │
│  │        │ 🚶 5 min   │   │
│  │        ↓            │   │
│  │   🍽️ Restaurant     │   │
│  └─────────────────────┘   │
│                             │
│  Total walking: 20 min      │
│  Perfect route for          │
│  evening plans!             │
│                             │
│  [Get Directions]           │
│  [Share Location]           │
└─────────────────────────────┘
```

**What to Say**:
> "Jenny accepts immediately. Notification pops up: 'Jenny is joining you for dinner!' Map integration shows exactly where to meet, how to get there, even estimated walking time from the hotel."

**What to Do**:
1. Show notification banner
2. Tap "View on Map"
3. Point to route visualization
4. Show hotel → tour → restaurant flow

**Timing**: 15 seconds

---

### Screen 10: Safety Features (4:00)

**Location**: Navigate to Profile → Verification

**What You'll See**:
```
┌─────────────────────────────┐
│  Trust & Safety             │
│  ───────────────────────    │
│                             │
│  ⭐ SILVER VERIFICATION     │
│  ✅ Email verified          │
│  ✅ Hotel booking confirmed │
│  ✅ Active reservation      │
│                             │
│  ✨ GOLD VERIFICATION       │
│  All Silver requirements +   │
│  ✅ Government ID verified  │
│  ✅ Live photo check        │
│  ✅ Enhanced trust          │
│                             │
│  ───────────────────────    │
│                             │
│  🛡️ Safety Features         │
│  • Report any interaction   │
│  • Block users instantly    │
│  • Review all travelers     │
│  • 48-hour chat expiration  │
│  • Hotel-backed trust    │
│                             │
│  [Report a Problem]         │
│  [Safety Guidelines]        │
└─────────────────────────────┘
```

**What to Say**:
> "Now, I know what you're thinking. Safety. Trust. We take this VERY seriously. Two-tier verification. Silver: Email verification plus confirmed hotel booking. You can't join unless you're actually staying at the hotel. Gold: Government ID verification plus live photo check. These are real people with real accountability."

**What to Do**:
1. Show verification badges
2. Point to Silver requirements
3. Point to Gold requirements
4. Show safety features list
5. Emphasize "Hotel-backed trust"

**Timing**: 50 seconds

---

### Screen 11: Tech Slide (5:00)

**Location**: Switch to laptop presentation

**What You'll Show**:
```
┌──────────────────────────────────────┐
│  TECHNICAL ARCHITECTURE              │
│                                      │
│  Frontend                            │
│  • React Native + Expo               │
│  • Cross-platform (iOS, Android)     │
│  • TypeScript for type safety        │
│  • Reanimated for smooth UX          │
│                                      │
│  Backend                             │
│  • Firebase Firestore (database)     │
│  • Firebase Auth (security)          │
│  • Real-time updates                 │
│  • Scalable cloud infrastructure     │
│                                      │
│  Integrations                        │
│  • Mapbox (maps & location)          │
│  • Hotel API (bookings)           │
│  • Stripe Identity (verification)    │
│                                      │
│  Matching Algorithm                  │
│  • Collaborative filtering           │
│  • Shared vibe weighting             │
│  • Location proximity                │
│  • Age/gender preferences            │
│                                      │
│  Built in 48 hours 🚀                │
└──────────────────────────────────────┘
```

**What to Say**:
> "Built in 48 hours. React Native with Expo for cross-platform. Firebase for real-time database. The vibe-matching algorithm uses collaborative filtering - same technique Netflix uses for recommendations. Cloud infrastructure means we can scale from 10 hotels to 10,000."

**Timing**: 60 seconds

---

### Screen 12: Business Slide (6:00)

**Location**: Next slide on laptop

**What You'll Show**:
```
┌──────────────────────────────────────┐
│  BUSINESS MODEL                      │
│                                      │
│  Revenue Streams                     │
│  ┌──────────────────────────┐       │
│  │  Hotel Bookings          │       │
│  │  15% Commission          │       │
│  │  $2.4M potential ARR     │       │
│  └──────────────────────────┘       │
│  ┌──────────────────────────┐       │
│  │  Tours & Activities      │       │
│  │  20% Commission          │       │
│  │  $1.8M potential ARR     │       │
│  └──────────────────────────┘       │
│                                      │
│  Year 1 Projection                   │
│  • $330k revenue                     │
│  • 5-10 hotel pilot                  │
│  • 5,000 active users                │
│                                      │
│  Market Opportunity                  │
│  • $180B solo travel market          │
│  • 70% Gen-Z/Millennials             │
│                                      │
│  Strategic Partnership               │
│  • $10B millennial investment        │
│  • Pilot: Q2 2025                    │
└──────────────────────────────────────┘
```

**What to Say**:

**Timing**: 60 seconds

---

### Screen 13: The Vision (7:00)

**Location**: Switch back to phone, show Sarah's updated profile

**What You'll See**:
```
┌─────────────────────────────┐
│  👩‍🦰 Sarah Chen             │
│  📍 Tagus Lantern Hotel         │
│  ✨ Gold Verified           │
│                             │
│  Friends: 8 (+3 new!)       │
│  Posts: 5                   │
│  Events Attended: 1         │
│                             │
│  Recent Activity:           │
│  ✓ Attended Tapas Tour      │
│  ✓ Made 3 new friends       │
│  ✓ Booked tomorrow's yoga   │
│  ✓ Planned Saturday surfing │
│                             │
│  Status: Best trip ever!    │
│  🌟🌟🌟                     │
│                             │
│  Next Plans:                │
│  🧘‍♀️ Yoga with Jenny (7 AM)│
│  🏄 Surfing with Mike (Sat) │
│  ☕ Coffee with Carlos (Sun)│
└─────────────────────────────┘
```

**What to Say**:
> "Let's go back to Sarah. It's 11 PM. She just got back from the Tapas Tour and dinner. She has 3 new friends. Plans for yoga tomorrow with Jenny. Surfing lessons with Mike on Saturday. She's not scrolling Instagram anymore. She's LIVING it."

**Timing**: 25 seconds

---

### Screen 14: The Close (7:25)

**Location**: Face judges, put phone down

**What You'll Say**:
> "Solo travel doesn't have to mean lonely travel. We're building the future of social travel. Where every trip is an opportunity to make real connections. Where hotels aren't just places to sleep - they're launching pads for adventure. Pilot launch: Q2 2025. 5-10 Hotel properties. Partnership discussions already underway. RoamMates. From solo to social, instantly. Questions?"

**What to Do**:
1. Put phone down confidently
2. Make strong eye contact
3. Open body language
4. Smile
5. Hold position
6. Don't fidget
7. Wait for questions

**Timing**: 35 seconds

---

## Navigation Map

Quick reference for moving between screens:

```
Start: PROFILE
  │
  ├─> FEED (bottom tab)
  │    ├─> Tap Mike's Post
  │    │    └─> MIKE'S PROFILE
  │    │         └─> Back
  │    │
  │    └─> Tap Tapas Tour Event
  │         └─> EVENT DETAILS
  │              └─> Tap "Book Now"
  │                   └─> BOOKING CONFIRMATION
  │                        └─> Tap "View Group Chat"
  │
  ├─> MESSAGES (bottom tab)
  │    └─> TAPAS TOUR GROUP CHAT
  │         └─> Tap AI Suggestion
  │              └─> RESTAURANT DETAILS
  │                   └─> Tap "Invite Group"
  │                        └─> NOTIFICATION
  │                             └─> Tap "View Map"
  │                                  └─> MAP VIEW
  │
  ├─> PROFILE (bottom tab)
  │    └─> Tap Verification Badge
  │         └─> SAFETY FEATURES
  │
  └─> LAPTOP
       ├─> TECH SLIDE
       └─> BUSINESS SLIDE
            └─> PHONE
                 └─> Sarah's Updated PROFILE
```

---

## Common Mistakes to Avoid

❌ **Don't:**
- Rush through screens
- Tap multiple times if loading
- Skip the QR code moment
- Forget to show AI suggestion
- Miss the "3 matching vibes"
- Gloss over verification
- Undersell the vision

✅ **Do:**
- Let animations play
- Pause for effect after key moments
- Point to specific elements
- Make eye contact during transitions
- Smile when showing success
- Emphasize real-time features
- End with confident energy

---

## Backup Screenshots

If app fails, have these screenshots ready:

1. Sarah's Profile
2. Feed with Mike's post
3. Mike's profile (3 matching vibes)
4. Tapas Tour event
5. Booking confirmation with QR
6. Group chat with AI suggestion
7. Map view
8. Safety features

Use phone's photo gallery or printed handouts.

---

## Timing Checkpoints

Use these checkpoints to stay on track:

- **1:00** - Should be at Feed
- **2:00** - Should be booking event
- **3:00** - Should be in group chat
- **4:00** - Should be showing safety
- **5:00** - Should be on tech slide
- **6:00** - Should be on business slide
- **7:00** - Should be closing

If ahead: Add more detail
If behind: Skip Feature 2 (AI coordination)

---

**You've got this! Practice until muscle memory takes over. 🎯**
