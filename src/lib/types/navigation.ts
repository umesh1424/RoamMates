/**
 * Navigation Type Definitions
 *
 * Provides type-safe navigation props for all screens in the app
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabNavigationProp, BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, CompositeScreenProps } from '@react-navigation/native';

// =============================================================================
// SCREEN NAMES (Constants)
// =============================================================================

export const SCREEN_NAMES = {
  // Main Tab Navigator
  MAIN_TABS: 'MainTabs',
  FEED_TAB: 'FeedTab',
  EVENTS_TAB: 'EventsTab',
  PROFILE_TAB: 'ProfileTab',

  // Feed Stack
  FEED: 'Feed',
  PLAN_DETAILS: 'PlanDetails',
  USER_PROFILE: 'UserProfile',
  BOOKING: 'Booking',
  CHAT: 'Chat',

  // Events Stack
  EVENTS: 'Events',
  EVENT_DETAILS: 'EventDetails',

  // Profile Stack
  PROFILE: 'Profile',
  EDIT_PROFILE: 'EditProfile',
  FRIENDS_LIST: 'FriendsList',
  FRIEND_REQUESTS: 'FriendRequests',
  ADD_FRIENDS: 'AddFriends',
  SETTINGS: 'Settings',
  VERIFICATION: 'Verification',
  BLOCKED_USERS: 'BlockedUsers',
  PRIVACY: 'Privacy',
  SAFETY_TIPS: 'SafetyTips',
  REPORT_HISTORY: 'ReportHistory',
  BONVOY_HISTORY: 'BonvoyHistory',
  MY_BOOKINGS: 'MyBookings',
  DEVELOPER_SETTINGS: 'DeveloperSettings',

  // Onboarding (already exists)
  ONBOARDING: 'Onboarding',
} as const;

// =============================================================================
// FEED STACK PARAMS
// =============================================================================

export type FeedStackParamList = {
  [SCREEN_NAMES.FEED]: undefined;
  [SCREEN_NAMES.PLAN_DETAILS]: {
    planId: string;
  };
  [SCREEN_NAMES.USER_PROFILE]: {
    userId: string;
  };
  [SCREEN_NAMES.BOOKING]: {
    planId: string;
    activityId?: string;
  };
  [SCREEN_NAMES.CHAT]: {
    chatId?: string;
    otherUserId?: string;
    otherUserName?: string;
    planId?: string;
    planTitle?: string;
  };
};

// =============================================================================
// EVENTS STACK PARAMS
// =============================================================================

export type EventsStackParamList = {
  [SCREEN_NAMES.EVENTS]: undefined;
  [SCREEN_NAMES.EVENT_DETAILS]: {
    eventId: string;
  };
  [SCREEN_NAMES.USER_PROFILE]: {
    userId: string;
  };
  [SCREEN_NAMES.BOOKING]: {
    planId: string;
    activityId?: string;
  };
};

// =============================================================================
// PROFILE STACK PARAMS
// =============================================================================

export type ProfileStackParamList = {
  [SCREEN_NAMES.PROFILE]: undefined;
  [SCREEN_NAMES.EDIT_PROFILE]: undefined;
  [SCREEN_NAMES.FRIENDS_LIST]: undefined;
  [SCREEN_NAMES.FRIEND_REQUESTS]: undefined;
  [SCREEN_NAMES.ADD_FRIENDS]: undefined;
  [SCREEN_NAMES.SETTINGS]: undefined;
  [SCREEN_NAMES.VERIFICATION]: undefined;
  [SCREEN_NAMES.BLOCKED_USERS]: undefined;
  [SCREEN_NAMES.PRIVACY]: undefined;
  [SCREEN_NAMES.SAFETY_TIPS]: undefined;
  [SCREEN_NAMES.REPORT_HISTORY]: undefined;
  [SCREEN_NAMES.BONVOY_HISTORY]: undefined;
  [SCREEN_NAMES.MY_BOOKINGS]: undefined;
  [SCREEN_NAMES.DEVELOPER_SETTINGS]: undefined;
};

// =============================================================================
// MAIN TAB PARAMS
// =============================================================================

export type MainTabParamList = {
  [SCREEN_NAMES.FEED_TAB]: NavigatorScreenParams<FeedStackParamList>;
  [SCREEN_NAMES.EVENTS_TAB]: NavigatorScreenParams<EventsStackParamList>;
  [SCREEN_NAMES.PROFILE_TAB]: NavigatorScreenParams<ProfileStackParamList>;
};

// =============================================================================
// ROOT STACK PARAMS
// =============================================================================

export type RootStackParamList = {
  [SCREEN_NAMES.ONBOARDING]: undefined;
  [SCREEN_NAMES.MAIN_TABS]: NavigatorScreenParams<MainTabParamList>;
};

// =============================================================================
// NAVIGATION PROPS
// =============================================================================

// Feed Stack Navigation
export type FeedStackNavigationProp = NativeStackNavigationProp<FeedStackParamList>;

export type FeedScreenNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<FeedStackParamList, typeof SCREEN_NAMES.FEED>,
  BottomTabNavigationProp<MainTabParamList>
>;

export type PlanDetailsScreenNavigationProp = NativeStackNavigationProp<
  FeedStackParamList,
  typeof SCREEN_NAMES.PLAN_DETAILS
>;

export type UserProfileScreenNavigationProp = NativeStackNavigationProp<
  FeedStackParamList,
  typeof SCREEN_NAMES.USER_PROFILE
>;

export type BookingScreenNavigationProp = NativeStackNavigationProp<
  FeedStackParamList,
  typeof SCREEN_NAMES.BOOKING
>;

export type ChatScreenNavigationProp = NativeStackNavigationProp<
  FeedStackParamList,
  typeof SCREEN_NAMES.CHAT
>;

// Profile Stack Navigation
export type ProfileStackNavigationProp = NativeStackNavigationProp<ProfileStackParamList>;

export type ProfileScreenNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<ProfileStackParamList, typeof SCREEN_NAMES.PROFILE>,
  BottomTabNavigationProp<MainTabParamList>
>;

export type EditProfileScreenNavigationProp = NativeStackNavigationProp<
  ProfileStackParamList,
  typeof SCREEN_NAMES.EDIT_PROFILE
>;

export type FriendsListScreenNavigationProp = NativeStackNavigationProp<
  ProfileStackParamList,
  typeof SCREEN_NAMES.FRIENDS_LIST
>;

export type SettingsScreenNavigationProp = NativeStackNavigationProp<
  ProfileStackParamList,
  typeof SCREEN_NAMES.SETTINGS
>;

// Main Tab Navigation
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;

// =============================================================================
// SCREEN PROPS
// =============================================================================

// Feed Stack Screen Props
export type FeedScreenProps = CompositeScreenProps<
  NativeStackScreenProps<FeedStackParamList, typeof SCREEN_NAMES.FEED>,
  BottomTabScreenProps<MainTabParamList>
>;

export type PlanDetailsScreenProps = NativeStackScreenProps<
  FeedStackParamList,
  typeof SCREEN_NAMES.PLAN_DETAILS
>;

export type UserProfileScreenProps = NativeStackScreenProps<
  FeedStackParamList,
  typeof SCREEN_NAMES.USER_PROFILE
>;

export type BookingScreenProps = NativeStackScreenProps<
  FeedStackParamList,
  typeof SCREEN_NAMES.BOOKING
>;

export type ChatScreenProps = NativeStackScreenProps<
  FeedStackParamList,
  typeof SCREEN_NAMES.CHAT
>;

// Profile Stack Screen Props
export type ProfileScreenProps = CompositeScreenProps<
  NativeStackScreenProps<ProfileStackParamList, typeof SCREEN_NAMES.PROFILE>,
  BottomTabScreenProps<MainTabParamList>
>;

export type EditProfileScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.EDIT_PROFILE
>;

export type FriendsListScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.FRIENDS_LIST
>;

export type FriendRequestsScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.FRIEND_REQUESTS
>;

export type AddFriendsScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.ADD_FRIENDS
>;

export type SettingsScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.SETTINGS
>;

export type BonvoyHistoryScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.BONVOY_HISTORY
>;

export type MyBookingsScreenProps = NativeStackScreenProps<
  ProfileStackParamList,
  typeof SCREEN_NAMES.MY_BOOKINGS
>;

// Main Tab Screen Props
export type MainTabScreenProps = BottomTabScreenProps<MainTabParamList>;

// =============================================================================
// DECLARE GLOBAL TYPES (for useNavigation hook)
// =============================================================================

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
