import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FeedStackParamList, SCREEN_NAMES } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

// Screens
import FeedScreen from '../screens/FeedScreen';
import PlanDetailsScreen from '../screens/PlanDetailsScreen';
import UserProfileScreen from '../screens/profile/UserProfileScreen';
import BookingScreen from '../screens/BookingScreen';
import ChatScreen from '../screens/messages/ChatScreen';
import GroupInfoScreen from '../screens/messages/GroupInfoScreen';

// Components
import AppHeader from '../components/AppHeader';
import HeaderBackButton from '../components/HeaderBackButton';

const Stack = createNativeStackNavigator<FeedStackParamList>();

export default function FeedStack() {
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
        name={SCREEN_NAMES.FEED}
        component={FeedScreen}
        options={{
          header: () => <AppHeader showLogo={true} />,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.PLAN_DETAILS}
        component={PlanDetailsScreen}
        options={{
          title: 'Plan Details',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.USER_PROFILE}
        component={UserProfileScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.BOOKING}
        component={BookingScreen}
        options={{
          title: 'Book Activity',
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.CHAT}
        component={ChatScreen}
        options={({ route }) => ({
          title: route.params.planTitle || 'Chat',
        })}
      />
      <Stack.Screen
        name="GroupInfo"
        component={GroupInfoScreen}
        options={{ title: 'Group info' }}
      />
    </Stack.Navigator>
  );
}
