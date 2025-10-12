import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EventsStackParamList, SCREEN_NAMES } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';

// Screens
import EventsScreen from '../screens/events/EventsScreen';
import PlanDetailsScreen from '../screens/PlanDetailsScreen';
import UserProfileScreen from '../screens/profile/UserProfileScreen';
import BookingScreen from '../screens/BookingScreen';

// Components
import AppHeader from '../components/AppHeader';
import HeaderBackButton from '../components/HeaderBackButton';

const Stack = createNativeStackNavigator<EventsStackParamList>();

export default function EventsStack() {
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
        name={SCREEN_NAMES.EVENTS}
        component={EventsScreen}
        options={{
          header: () => <AppHeader showLogo={false} title="Events" />,
        }}
      />
      <Stack.Screen
        name={SCREEN_NAMES.EVENT_DETAILS}
        component={PlanDetailsScreen}
        options={{
          title: 'Event Details',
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
          title: 'Book Event',
        }}
      />
    </Stack.Navigator>
  );
}
