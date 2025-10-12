/**
 * Vibe Tags Screen
 *
 * Fifth screen in onboarding flow.
 * Users select their interests/vibes (min 3, max 5).
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { COLORS, SPACING, BORDER_RADIUS, VIBE_TAGS } from '../../constants/theme';
import type { VibeTagId } from '../../lib/types';

type VibeTagsScreenProps = {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'VibeTags'>;
  route: RouteProp<OnboardingStackParamList, 'VibeTags'>;
};

const MIN_VIBES = 3;
const MAX_VIBES = 5;

const VibeTagsScreen: React.FC<VibeTagsScreenProps> = ({ navigation, route }) => {
  const { name, photoUri, status } = route.params;
  const [selectedVibes, setSelectedVibes] = useState<VibeTagId[]>([]);

  const toggleVibe = (vibeId: VibeTagId) => {
    if (selectedVibes.includes(vibeId)) {
      // Remove vibe
      setSelectedVibes(selectedVibes.filter((id) => id !== vibeId));
    } else {
      // Add vibe if not at max
      if (selectedVibes.length < MAX_VIBES) {
        setSelectedVibes([...selectedVibes, vibeId]);
      }
    }
  };

  const handleNext = () => {
    if (selectedVibes.length >= MIN_VIBES) {
      navigation.navigate('HotelSelection', {
        name,
        photoUri,
        status,
        vibes: selectedVibes,
      });
    }
  };

  const isVibeSelected = (vibeId: VibeTagId) => selectedVibes.includes(vibeId);
  const canSelectMore = selectedVibes.length < MAX_VIBES;
  const canProceed = selectedVibes.length >= MIN_VIBES;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Choose your vibes</Text>
          <Text style={styles.subheading}>
            Select at least {MIN_VIBES} interests that describe you
          </Text>
          <Text style={styles.counter}>
            {selectedVibes.length} of {MAX_VIBES} selected
          </Text>
        </View>

        {/* Vibe Tags Grid */}
        <View style={styles.vibesGrid}>
          {VIBE_TAGS.map((vibe) => {
            const isSelected = isVibeSelected(vibe.id);
            const canSelect = canSelectMore || isSelected;

            return (
              <TouchableOpacity
                key={vibe.id}
                style={[
                  styles.vibeChip,
                  isSelected && styles.vibeChipSelected,
                  !canSelect && styles.vibeChipDisabled,
                ]}
                onPress={() => toggleVibe(vibe.id)}
                disabled={!canSelect}
              >
                <Text style={styles.vibeIcon}>{vibe.icon}</Text>
                <Text
                  style={[
                    styles.vibeLabel,
                    isSelected && styles.vibeLabelSelected,
                  ]}
                >
                  {vibe.label}
                </Text>
                {isSelected && (
                  <View style={[styles.checkmark, { backgroundColor: vibe.color }]}>
                    <Text style={styles.checkmarkIcon}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Info Note */}
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>✨</Text>
          <Text style={styles.infoText}>
            Your vibes help us connect you with like-minded travelers and recommend activities you'll love!
          </Text>
        </View>
      </View>

      {/* Next Button */}
      <TouchableOpacity
        style={[styles.nextButton, !canProceed && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={!canProceed}
      >
        <Text style={styles.nextButtonText}>
          {canProceed
            ? 'Next'
            : `Select ${MIN_VIBES - selectedVibes.length} more`}
        </Text>
      </TouchableOpacity>
    </ScrollView>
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
    marginBottom: SPACING.sm,
  },
  counter: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  vibeChip: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: '45%',
    position: 'relative',
  },
  vibeChipSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
    borderWidth: 3,
  },
  vibeChipDisabled: {
    opacity: 0.4,
  },
  vibeIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  vibeLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  vibeLabelSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  checkmark: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  checkmarkIcon: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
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
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.xl,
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

export default VibeTagsScreen;
