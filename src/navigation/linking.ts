/**
 * Deep Linking Configuration
 *
 * Configures deep links for the app, allowing users to navigate directly
 * to specific screens via URLs like:
 * - roammates://feed
 * - roammates://plan/123
 * - roammates://profile/user-id
 */

import { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { RootStackParamList, SCREEN_NAMES } from '../lib/types/navigation';

const prefix = Linking.createURL('/');

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix, 'roammates://'],
  config: {
    screens: {
      [SCREEN_NAMES.ONBOARDING]: 'onboarding',
      [SCREEN_NAMES.MAIN_TABS]: {
        path: '',
        screens: {
          [SCREEN_NAMES.FEED_TAB]: {
            path: 'feed',
            screens: {
              [SCREEN_NAMES.FEED]: '',
              [SCREEN_NAMES.PLAN_DETAILS]: {
                path: 'plan/:planId',
                parse: {
                  planId: (planId: string) => planId,
                },
              },
              [SCREEN_NAMES.USER_PROFILE]: {
                path: 'user/:userId',
                parse: {
                  userId: (userId: string) => userId,
                },
              },
              [SCREEN_NAMES.BOOKING]: {
                path: 'booking/:planId',
                parse: {
                  planId: (planId: string) => planId,
                },
              },
              [SCREEN_NAMES.CHAT]: {
                path: 'chat/:planId',
                parse: {
                  planId: (planId: string) => planId,
                  planTitle: (planTitle: string) => planTitle || 'Chat',
                },
              },
            },
          },
          [SCREEN_NAMES.PROFILE_TAB]: {
            path: 'profile',
            screens: {
              [SCREEN_NAMES.PROFILE]: '',
              [SCREEN_NAMES.EDIT_PROFILE]: 'edit',
              [SCREEN_NAMES.FRIENDS_LIST]: 'friends',
              [SCREEN_NAMES.FRIEND_REQUESTS]: 'requests',
              [SCREEN_NAMES.ADD_FRIENDS]: 'add-friends',
              [SCREEN_NAMES.SETTINGS]: 'settings',
              [SCREEN_NAMES.MY_BOOKINGS]: 'bookings',
            },
          },
        },
      },
    },
  },
};

// Helper function to get the initial URL for deep linking
export const getInitialURL = async (): Promise<string | null> => {
  const url = await Linking.getInitialURL();
  return url;
};

// Helper function to handle incoming deep links
export const subscribe = (listener: (url: string) => void) => {
  const subscription = Linking.addEventListener('url', ({ url }) => {
    listener(url);
  });

  return () => {
    subscription.remove();
  };
};
