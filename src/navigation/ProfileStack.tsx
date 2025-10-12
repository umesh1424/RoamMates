import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileStackParamList, SCREEN_NAMES } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

// Screens
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import FriendsListScreen from '../screens/FriendsListScreen';
import FriendRequestsScreen from '../screens/FriendRequestsScreen';
import AddFriendsScreen from '../screens/AddFriendsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import VerificationScreen from '../screens/VerificationScreen';
import BlockedUsersScreen from '../screens/BlockedUsersScreen';
import PrivacyScreen from '../screens/PrivacyScreen';
import SafetyTipsScreen from '../screens/SafetyTipsScreen';
import ReportHistoryScreen from '../screens/ReportHistoryScreen';
import BonvoyHistoryScreen from '../screens/BonvoyHistoryScreen';
import MyBookingsScreen from '../screens/MyBookingsScreen';
import DeveloperSettingsScreen from '../screens/DeveloperSettingsScreen';

// Components
import AppHeader from '../components/AppHeader';
import HeaderBackButton from '../components/HeaderBackButton';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.white,
        },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        headerShadowVisible: true,
        headerLeft: () => <HeaderBackButton />,
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Screen
        name={SCREEN_NAMES.PROFILE}
        component={ProfileScreen}
        options={{
          header: () => <AppHeader title="Profile" showLogo={false} />,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.EDIT_PROFILE}
        component={EditProfileScreen}
        options={{
          title: 'Edit Profile',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.FRIENDS_LIST}
        component={FriendsListScreen}
        options={{
          title: 'Friends',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.FRIEND_REQUESTS}
        component={FriendRequestsScreen}
        options={{
          title: 'Friend Requests',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.ADD_FRIENDS}
        component={AddFriendsScreen}
        options={{
          title: 'Add Friends',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.SETTINGS}
        component={SettingsScreen}
        options={{
          title: 'Settings',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.VERIFICATION}
        component={VerificationScreen}
        options={{
          title: 'Verification',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.BLOCKED_USERS}
        component={BlockedUsersScreen}
        options={{
          title: 'Blocked Users',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.PRIVACY}
        component={PrivacyScreen}
        options={{
          title: 'Data & Privacy',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.SAFETY_TIPS}
        component={SafetyTipsScreen}
        options={{
          title: 'Safety Tips',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.REPORT_HISTORY}
        component={ReportHistoryScreen}
        options={{
          title: 'Report History',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.BONVOY_HISTORY}
        component={BonvoyHistoryScreen}
        options={{
          title: 'Bonvoy History',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.MY_BOOKINGS}
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.DEVELOPER_SETTINGS}
        component={DeveloperSettingsScreen}
        options={{
          title: 'Developer Settings',
        }}
      />
    </Stack.Navigator>
  );
}
