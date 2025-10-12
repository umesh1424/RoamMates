/**
 * Hackathon Demo Configuration
 *
 * Demo accounts, sequences, and configuration for hackathon presentation
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const HACKATHON_MODE_KEY = '@marriott_hackathon_mode';

/**
 * Demo accounts for hackathon presentation
 * These should be pre-created in Firebase Authentication
 */
export const HACKATHON_DEMO_ACCOUNTS = {
  sarah: {
    email: 'sarah.chen@demo.com',
    password: 'demo123',
    userId: 'user_sarah_001',
    name: 'Sarah Chen',
    role: 'Main Demo Persona',
    description: 'Solo traveler in Lisbon, looking for experiences',
  },
  mike: {
    email: 'mike.rodriguez@demo.com',
    password: 'demo123',
    userId: 'user_mike_002',
    name: 'Mike Rodriguez',
    role: 'Match Persona',
    description: 'Adventure seeker, likes tapas tours',
  },
  jenny: {
    email: 'jenny.park@demo.com',
    password: 'demo123',
    userId: 'user_jenny_003',
    name: 'Jenny Park',
    role: 'Group Member',
    description: 'Wellness enthusiast, social traveler',
  },
  alex: {
    email: 'alex.tanaka@demo.com',
    password: 'demo123',
    userId: 'user_alex_004',
    name: 'Alex Tanaka',
    role: 'Additional Match',
    description: 'Nightlife and culture lover',
  },
};

/**
 * Demo sequence for 8-minute presentation
 */
export const DEMO_SEQUENCE = [
  {
    minute: '0-1',
    section: 'Problem Statement',
    persona: 'sarah',
    screens: ['Profile', 'LonelinessStory', 'BookingComparison'],
    talking_points: [
      'Meet Sarah - solo traveler in Lisbon',
      'Show loneliness statistic',
      'Current booking apps = just a bed',
      'Missing: social connections, local experiences',
    ],
    duration: 60,
  },
  {
    minute: '1-3',
    section: 'Feature 1: Social Discovery + Booking',
    persona: 'sarah',
    screens: ['Feed', 'TravelerCards', 'MikeProfile', 'TapasTourEvent', 'Booking'],
    talking_points: [
      'Open feed - 12 travelers at same hotel',
      'Vibe-based matching (foodie, culture, nightlife)',
      "Click Mike's profile - 3 shared interests",
      'Event: Tapas Tour Tonight - 12 people going',
      'Book seat - instant confirmation',
      'QR code for check-in',
      'Points earned (gamification)',
    ],
    duration: 120,
  },
  {
    minute: '3-4',
    section: 'Feature 2: Group Coordination',
    persona: 'sarah',
    screens: ['GroupChat', 'AIsuggestions', 'DinnerInvite', 'MapView'],
    talking_points: [
      'Group chat with tour attendees',
      'AI suggests post-tour dinner spots',
      'One-tap invite to restaurant',
      'Jenny accepts - real-time notification',
      'Map integration - directions to meetup',
    ],
    duration: 60,
  },
  {
    minute: '4-5',
    section: 'Feature 3: Trust & Safety',
    persona: 'sarah',
    screens: ['VerificationBadges', 'ReportSystem', 'Reviews'],
    talking_points: [
      'All users verified through hotel booking',
      'Silver: Email + booking confirmation',
      'Gold: ID verification + photo',
      'Report button on every interaction',
      'Review system for accountability',
      '48-hour chat expiration for privacy',
    ],
    duration: 60,
  },
  {
    minute: '5-6',
    section: 'Technical Architecture',
    persona: null,
    screens: ['TechSlide'],
    talking_points: [
      'React Native + Expo for cross-platform',
      'Firebase for real-time updates',
      'Vibe-based matching algorithm',
      'Location services with Mapbox',
      'Scalable cloud infrastructure',
      'Built in 48 hours',
    ],
    duration: 60,
  },
  {
    minute: '6-7',
    section: 'Business Model',
    persona: null,
    screens: ['BusinessSlide'],
    talking_points: [
      '15% commission on hotel bookings',
      '20% commission on tours/activities',
      '$330k projected Year 1 revenue',
      '5-10 hotel pilot program',
      'Partnership with Marriott Bonvoy',
      'Gen-Z focused (70% of solo travelers)',
    ],
    duration: 60,
  },
  {
    minute: '7-8',
    section: 'Vision & Close',
    persona: 'sarah',
    screens: ['VisionSlide', 'SarahHappyEnding'],
    talking_points: [
      '"Solo travel doesn\'t mean lonely travel"',
      'Sarah made 3 new friends tonight',
      'Building the future of social travel',
      'Pilot launch: Q2 2025',
      'Questions?',
    ],
    duration: 60,
  },
];

/**
 * Pre-loaded demo data sequence
 */
export const DEMO_DATA_SEQUENCE = {
  // What should be visible on each screen
  feed_posts: [
    {
      id: 'post_1',
      author: 'Mike Rodriguez',
      text: 'Who wants to join the Tapas Tour tonight? 7 PM! 🍷',
      event: 'Tapas Tour',
      goingCount: 12,
      timestamp: '2h ago',
    },
    {
      id: 'post_2',
      author: 'Jenny Park',
      text: 'Morning yoga was amazing! Anyone up for brunch? 🧘‍♀️',
      timestamp: '4h ago',
    },
    {
      id: 'post_3',
      author: 'Carlos Martinez',
      text: 'Found the best viewpoint in Lisbon! Check out these photos 📸',
      likes: 24,
      timestamp: '6h ago',
    },
  ],

  traveler_cards: [
    {
      name: 'Mike Rodriguez',
      age: 25,
      vibes: ['foodie', 'culture', 'nightlife'],
      matchingVibes: 3,
      status: 'Going to Tapas Tour tonight',
      online: true,
    },
    {
      name: 'Jenny Park',
      age: 24,
      vibes: ['wellness', 'culture', 'foodie'],
      matchingVibes: 2,
      status: 'Yoga at sunrise 🧘‍♀️',
      online: true,
    },
    {
      name: 'Carlos Martinez',
      age: 26,
      vibes: ['adventure', 'photography', 'culture'],
      matchingVibes: 1,
      status: 'Exploring hidden spots',
      online: false,
    },
  ],

  featured_event: {
    title: 'Tapas Tour & Wine Tasting',
    time: 'Tonight at 7:00 PM',
    location: 'Alfama District',
    price: 45,
    attendees: 12,
    capacity: 16,
    vibes: ['foodie', 'culture', 'nightlife'],
    host: 'Local Food Tours (Partner)',
    description: 'Discover authentic Portuguese tapas with fellow travelers!',
  },

  group_chat_messages: [
    {
      sender: 'Mike Rodriguez',
      text: 'Hey everyone! Excited for tonight! 🍷',
      timestamp: '10m ago',
    },
    {
      sender: 'Jenny Park',
      text: 'Same! Should we grab dinner after?',
      timestamp: '8m ago',
    },
    {
      sender: 'AI Assistant',
      text: '💡 Suggestion: Highly-rated restaurants near the tour ending point:\n• Casa do Bacalhau (Portuguese)\n• Cervejaria Ramiro (Seafood)\n• Time Out Market (Food Hall)',
      timestamp: '5m ago',
      isAI: true,
    },
  ],
};

/**
 * Stats to show during demo
 */
export const DEMO_STATS = {
  loneliness_stat: '58% of solo travelers report feeling lonely during trips',
  market_size: '$180B solo travel market',
  gen_z_percentage: '70% of solo travelers are Gen-Z/Millennials',
  hotel_count_at_demo: '12 travelers at this hotel right now',
  events_today: '8 events happening today',
  year_1_revenue: '$330k projected',
  commission_hotel: '15%',
  commission_activities: '20%',
};

/**
 * Enable/disable hackathon demo mode
 */
export async function enableHackathonMode(): Promise<void> {
  try {
    await AsyncStorage.setItem(HACKATHON_MODE_KEY, 'true');
    console.log('Hackathon demo mode enabled');
  } catch (error) {
    console.error('Error enabling hackathon mode:', error);
  }
}

export async function disableHackathonMode(): Promise<void> {
  try {
    await AsyncStorage.setItem(HACKATHON_MODE_KEY, 'false');
    console.log('Hackathon demo mode disabled');
  } catch (error) {
    console.error('Error disabling hackathon mode:', error);
  }
}

export async function isHackathonModeEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(HACKATHON_MODE_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error checking hackathon mode:', error);
    return false;
  }
}

/**
 * Get demo account by persona
 */
export function getDemoAccount(persona: keyof typeof HACKATHON_DEMO_ACCOUNTS) {
  return HACKATHON_DEMO_ACCOUNTS[persona];
}

/**
 * Get all demo accounts
 */
export function getAllDemoAccounts() {
  return Object.values(HACKATHON_DEMO_ACCOUNTS);
}
