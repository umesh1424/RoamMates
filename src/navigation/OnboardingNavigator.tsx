/**
 * Onboarding Navigator
 *
 * Multi-step onboarding flow for new users.
 * Guides users through profile creation with 6 steps.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { COLORS, SPACING } from '../constants/theme';

// Onboarding screens (will be created)
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import NameScreen from '../screens/onboarding/NameScreen';
import PhotoScreen from '../screens/onboarding/PhotoScreen';
import StatusScreen from '../screens/onboarding/StatusScreen';
import VibeTagsScreen from '../screens/onboarding/VibeTagsScreen';
import HotelSelectionScreen from '../screens/onboarding/HotelSelectionScreen';

// =============================================================================
// TYPES
// =============================================================================

export type OnboardingStackParamList = {
  Welcome: undefined;
  Name: undefined;
  Photo: { name: string };
  Status: { name: string; photoUri?: string };
  VibeTags: { name: string; photoUri?: string; status?: string };
  HotelSelection: {
    name: string;
    photoUri?: string;
    status?: string;
    vibes: string[];
  };
};

// =============================================================================
// STACK NAVIGATOR
// =============================================================================

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

// =============================================================================
// PROGRESS INDICATOR COMPONENT
// =============================================================================

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ currentStep, totalSteps }) => {
  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        {Array.from({ length: totalSteps }, (_, index) => (
          <View
            key={index}
            style={[
              styles.progressDot,
              index < currentStep && styles.progressDotActive,
              index === currentStep - 1 && styles.progressDotCurrent,
            ]}
          />
        ))}
      </View>
      <Text style={styles.progressText}>
        Step {currentStep} of {totalSteps}
      </Text>
    </View>
  );
};

// =============================================================================
// CUSTOM HEADER
// =============================================================================

const getStepNumber = (routeName: string): number => {
  const steps: { [key: string]: number } = {
    Welcome: 1,
    Name: 2,
    Photo: 3,
    Status: 4,
    VibeTags: 5,
    HotelSelection: 6,
  };
  return steps[routeName] || 1;
};

// =============================================================================
// ONBOARDING NAVIGATOR
// =============================================================================

export const OnboardingNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={({ route }) => ({
          header: () => {
            const stepNumber = getStepNumber(route.name);
            // Don't show progress on welcome screen
            if (route.name === 'Welcome') {
              return null;
            }
            return <ProgressIndicator currentStep={stepNumber} totalSteps={6} />;
          },
          gestureEnabled: false, // Disable back swipe
          animation: 'slide_from_right',
        })}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Name" component={NameScreen} />
        <Stack.Screen name="Photo" component={PhotoScreen} />
        <Stack.Screen name="Status" component={StatusScreen} />
        <Stack.Screen name="VibeTags" component={VibeTagsScreen} />
        <Stack.Screen name="HotelSelection" component={HotelSelectionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  progressContainer: {
    backgroundColor: COLORS.white,
    paddingTop: 60, // Account for status bar
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.gray[300],
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  progressDotCurrent: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});

export default OnboardingNavigator;
