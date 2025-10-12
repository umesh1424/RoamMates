import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { MainTabParamList, SCREEN_NAMES } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';
import { useBadge } from '../contexts/BadgeContext';

// Stack Navigators
import FeedStack from './FeedStack';
import ProfileStack from './ProfileStack';
import EventsStack from './EventsStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab bar icon component
interface TabBarIconProps {
  focused: boolean;
  icon: string;
  label: string;
}

function TabBarIcon({ focused, icon, label }: TabBarIconProps) {
  return (
    <View style={styles.tabIconContainer}>
      <Text style={[styles.tabIcon, focused && styles.tabIconActive]}>{icon}</Text>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function MainNavigator() {
  const { friendRequestsCount } = useBadge();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
      }}
    >
      <Tab.Screen
        name={SCREEN_NAMES.FEED_TAB}
        component={FeedStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon="👥" label="Discover" />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.EVENTS_TAB}
        component={EventsStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon="🎉" label="Events" />
          ),
        }}
      />
      <Tab.Screen
        name={SCREEN_NAMES.PROFILE_TAB}
        component={ProfileStack}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabBarIcon focused={focused} icon="👤" label="Profile" />
          ),
          tabBarBadge: friendRequestsCount > 0 ? friendRequestsCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.primary,
            color: COLORS.white,
            fontSize: 11,
            fontWeight: '600',
            minWidth: 18,
            height: 18,
          },
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: 70,
    paddingBottom: 8,
    paddingTop: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
    opacity: 0.6,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
