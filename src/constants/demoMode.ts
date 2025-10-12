/**
 * Demo Mode Configuration
 *
 * Controls demo mode behavior and features
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export const DEMO_MODE_KEY = '@marriott_connect_demo_mode';
export const DEMO_DATA_SEEDED_KEY = '@marriott_connect_demo_seeded';

/**
 * Demo mode configuration
 */
export interface DemoConfig {
  enabled: boolean;
  skipAnimations: boolean;
  autoFillForms: boolean;
  showDebugInfo: boolean;
  defaultPersona: 'sarah' | 'mike' | 'jenny' | 'alex';
}

/**
 * Default demo configuration
 */
export const DEFAULT_DEMO_CONFIG: DemoConfig = {
  enabled: false,
  skipAnimations: false,
  autoFillForms: true,
  showDebugInfo: false,
  defaultPersona: 'sarah',
};

/**
 * Check if demo mode is enabled
 */
export async function isDemoModeEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(DEMO_MODE_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error checking demo mode:', error);
    return false;
  }
}

/**
 * Enable demo mode
 */
export async function enableDemoMode(): Promise<void> {
  try {
    await AsyncStorage.setItem(DEMO_MODE_KEY, 'true');
    console.log('Demo mode enabled');
  } catch (error) {
    console.error('Error enabling demo mode:', error);
  }
}

/**
 * Disable demo mode
 */
export async function disableDemoMode(): Promise<void> {
  try {
    await AsyncStorage.setItem(DEMO_MODE_KEY, 'false');
    console.log('Demo mode disabled');
  } catch (error) {
    console.error('Error disabling demo mode:', error);
  }
}

/**
 * Check if demo data has been seeded
 */
export async function isDemoDataSeeded(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(DEMO_DATA_SEEDED_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error checking demo data seeded:', error);
    return false;
  }
}

/**
 * Mark demo data as seeded
 */
export async function markDemoDataSeeded(): Promise<void> {
  try {
    await AsyncStorage.setItem(DEMO_DATA_SEEDED_KEY, 'true');
    console.log('Demo data marked as seeded');
  } catch (error) {
    console.error('Error marking demo data seeded:', error);
  }
}

/**
 * Clear demo data seeded flag
 */
export async function clearDemoDataFlag(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DEMO_DATA_SEEDED_KEY);
    console.log('Demo data flag cleared');
  } catch (error) {
    console.error('Error clearing demo data flag:', error);
  }
}

/**
 * Get demo configuration
 */
export async function getDemoConfig(): Promise<DemoConfig> {
  try {
    const value = await AsyncStorage.getItem('@demo_config');
    return value ? JSON.parse(value) : DEFAULT_DEMO_CONFIG;
  } catch (error) {
    console.error('Error getting demo config:', error);
    return DEFAULT_DEMO_CONFIG;
  }
}

/**
 * Save demo configuration
 */
export async function saveDemoConfig(config: DemoConfig): Promise<void> {
  try {
    await AsyncStorage.setItem('@demo_config', JSON.stringify(config));
    console.log('Demo config saved');
  } catch (error) {
    console.error('Error saving demo config:', error);
  }
}

/**
 * Demo form auto-fill data
 */
export const DEMO_FORM_DATA = {
  // Onboarding
  displayName: 'Sarah Chen',
  age: 23,
  gender: 'female',
  hometown: 'San Francisco, USA',
  vibes: ['foodie', 'culture', 'nightlife'],
  bio: 'Solo traveler exploring Europe! Love finding hidden food gems and making new friends.',
  statusMessage: 'First time in Lisbon! 🇵🇹',

  // Create Post
  postText: 'Excited to explore Lisbon today! Anyone want to join for lunch? 🍽️',

  // Create Event
  eventTitle: 'Group Dinner at Local Restaurant',
  eventDescription: 'Let\'s try authentic Portuguese cuisine together!',
  eventLocation: 'Alfama District',

  // Message
  messageText: 'Hey! Want to meet up later?',
};

/**
 * Demo user credentials
 */
export const DEMO_CREDENTIALS = {
  sarah: {
    email: 'sarah.chen@demo.com',
    password: 'demo123',
    userId: 'user_sarah_001',
  },
  mike: {
    email: 'mike.rodriguez@demo.com',
    password: 'demo123',
    userId: 'user_mike_002',
  },
  jenny: {
    email: 'jenny.park@demo.com',
    password: 'demo123',
    userId: 'user_jenny_003',
  },
  alex: {
    email: 'alex.tanaka@demo.com',
    password: 'demo123',
    userId: 'user_alex_004',
  },
};

/**
 * Get demo credentials for current persona
 */
export async function getDemoCredentials() {
  const config = await getDemoConfig();
  return DEMO_CREDENTIALS[config.defaultPersona];
}
