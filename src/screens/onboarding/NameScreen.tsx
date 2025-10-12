/**
 * Name Screen
 *
 * Second screen in onboarding flow.
 * Collects user's first and last name with validation.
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
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../constants/theme';

type NameScreenProps = {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'Name'>;
};

const NameScreen: React.FC<NameScreenProps> = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [errors, setErrors] = useState({ firstName: '', lastName: '' });

  const validateName = (name: string, field: 'firstName' | 'lastName'): string => {
    if (name.trim().length === 0) {
      return 'This field is required';
    }
    if (name.trim().length < 2) {
      return 'Must be at least 2 characters';
    }
    if (name.trim().length > 50) {
      return 'Must be less than 50 characters';
    }
    if (!/^[a-zA-Z\s'-]+$/.test(name)) {
      return 'Only letters, spaces, hyphens, and apostrophes allowed';
    }
    return '';
  };

  const handleNext = () => {
    // Validate both fields
    const firstNameError = validateName(firstName, 'firstName');
    const lastNameError = validateName(lastName, 'lastName');

    setErrors({
      firstName: firstNameError,
      lastName: lastNameError,
    });

    // If no errors, proceed
    if (!firstNameError && !lastNameError) {
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      navigation.navigate('Photo', { name: fullName });
    }
  };

  const isValid = () => {
    return (
      firstName.trim().length >= 2 &&
      firstName.trim().length <= 50 &&
      lastName.trim().length >= 2 &&
      lastName.trim().length <= 50 &&
      /^[a-zA-Z\s'-]+$/.test(firstName) &&
      /^[a-zA-Z\s'-]+$/.test(lastName)
    );
  };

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
            <Text style={styles.heading}>What's your name?</Text>
            <Text style={styles.subheading}>This is how others will see you</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* First Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>First Name</Text>
              <TextInput
                style={[styles.input, errors.firstName ? styles.inputError : null]}
                placeholder="John"
                placeholderTextColor={COLORS.textTertiary}
                value={firstName}
                onChangeText={(text) => {
                  setFirstName(text);
                  if (errors.firstName) {
                    setErrors({ ...errors, firstName: '' });
                  }
                }}
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={50}
              />
              {errors.firstName ? (
                <Text style={styles.errorText}>{errors.firstName}</Text>
              ) : null}
            </View>

            {/* Last Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput
                style={[styles.input, errors.lastName ? styles.inputError : null]}
                placeholder="Doe"
                placeholderTextColor={COLORS.textTertiary}
                value={lastName}
                onChangeText={(text) => {
                  setLastName(text);
                  if (errors.lastName) {
                    setErrors({ ...errors, lastName: '' });
                  }
                }}
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={50}
              />
              {errors.lastName ? (
                <Text style={styles.errorText}>{errors.lastName}</Text>
              ) : null}
            </View>
          </View>

          {/* Info Note */}
          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>ℹ️</Text>
            <Text style={styles.infoText}>
              Your name will be visible to other travelers on Marriott Connect
            </Text>
          </View>
        </View>

        {/* Next Button */}
        <TouchableOpacity
          style={[styles.nextButton, !isValid() && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!isValid()}
        >
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>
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
    marginBottom: SPACING['3xl'],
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
  },
  form: {
    marginBottom: SPACING.xl,
  },
  inputGroup: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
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
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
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
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  nextButtonDisabled: {
    backgroundColor: COLORS.gray[300],
  },
  nextButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default NameScreen;
