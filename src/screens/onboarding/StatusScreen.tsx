/**
 * Status Screen
 *
 * Fourth screen in onboarding flow.
 * Allows users to set a short status message (optional).
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

type StatusScreenProps = {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'Status'>;
  route: RouteProp<OnboardingStackParamList, 'Status'>;
};

const STATUS_MAX_LENGTH = 100;

const suggestedStatuses = [
  'Exploring new places! 🌍',
  'Always up for an adventure ⛰️',
  'Foodie on a mission 🍽️',
  'Beach lover 🏖️',
  'Coffee enthusiast ☕',
  'Making memories ✨',
];

const StatusScreen: React.FC<StatusScreenProps> = ({ navigation, route }) => {
  const { name, photoUri } = route.params;
  const [status, setStatus] = useState('');

  const handleNext = () => {
    navigation.navigate('VibeTags', {
      name,
      photoUri,
      status: status.trim() || undefined,
    });
  };

  const handleSkip = () => {
    navigation.navigate('VibeTags', {
      name,
      photoUri,
      status: undefined,
    });
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setStatus(suggestion);
  };

  const remainingChars = STATUS_MAX_LENGTH - status.length;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.heading}>Set your status</Text>
            <Text style={styles.subheading}>
              Share what you're up to or what you're looking for
            </Text>
          </View>

          {/* Status Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Exploring Barcelona! 🌴"
              placeholderTextColor={COLORS.textTertiary}
              value={status}
              onChangeText={setStatus}
              maxLength={STATUS_MAX_LENGTH}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <Text
              style={[
                styles.charCount,
                remainingChars < 20 && styles.charCountWarning,
                remainingChars === 0 && styles.charCountMax,
              ]}
            >
              {remainingChars} characters remaining
            </Text>
          </View>

          {/* Suggestions */}
          <View style={styles.suggestionsContainer}>
            <Text style={styles.suggestionsTitle}>Suggestions:</Text>
            <View style={styles.suggestionsList}>
              {suggestedStatuses.map((suggestion, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionChip}
                  onPress={() => handleSelectSuggestion(suggestion)}
                >
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Info Note */}
          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>💬</Text>
            <Text style={styles.infoText}>
              Your status helps others know what you're interested in and can be a great conversation starter!
            </Text>
          </View>
        </View>

        {/* Bottom Buttons */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity
            style={[styles.button, styles.nextButton]}
            onPress={handleNext}
          >
            <Text style={styles.nextButtonText}>
              {status.trim() ? 'Next' : 'Skip'}
            </Text>
          </TouchableOpacity>

          {status.trim() && (
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipButtonText}>Skip this step</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// =============================================================================
// STYLES
// =============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: SPACING['2xl'],
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  subheading: {
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  inputContainer: {
    marginBottom: SPACING.xl,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
    minHeight: 100,
    maxHeight: 150,
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: SPACING.xs,
    textAlign: 'right',
  },
  charCountWarning: {
    color: COLORS.warning,
  },
  charCountMax: {
    color: COLORS.error,
  },
  suggestionsContainer: {
    marginBottom: SPACING.xl,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  suggestionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  suggestionChip: {
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  suggestionText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  bottomButtons: {
    marginTop: SPACING.xl,
  },
  button: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  nextButton: {
    backgroundColor: COLORS.primary,
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
  skipButton: {
    backgroundColor: 'transparent',
    marginTop: SPACING.md,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});

export default StatusScreen;
