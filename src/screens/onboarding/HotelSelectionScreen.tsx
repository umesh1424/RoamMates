/**
 * Hotel Selection Screen
 *
 * Final screen in onboarding flow.
 * Users select their current hotel and complete profile creation.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { OnboardingStackParamList } from '../../navigation/OnboardingNavigator';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { createUserProfile } from '../../lib/firebase/users';
import { HOTELS } from '../../lib/data/seedData';
import type { VibeTagId } from '../../lib/types';

type HotelSelectionScreenProps = {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'HotelSelection'>;
  route: RouteProp<OnboardingStackParamList, 'HotelSelection'>;
};

type Hotel = Pick<(typeof HOTELS)[number], 'id' | 'name' | 'city' | 'country' | 'emoji'>;

const HotelSelectionScreen: React.FC<HotelSelectionScreenProps> = ({ navigation, route }) => {
  const { name, photoUri, status, vibes } = route.params;
  const { user, setHasProfile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  const [addingHotel, setAddingHotel] = useState(false);
  const [customHotelName, setCustomHotelName] = useState('');
  const [customCity, setCustomCity] = useState('');
  const [customCountry, setCustomCountry] = useState('');
  const customFields = [customHotelName, customCity, customCountry].map(value => value.trim());
  const hotelToSave = addingHotel
    ? customFields.every(Boolean)
      ? {
          id: 'stay_' + customFields.map(value =>
            encodeURIComponent(value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' '))
          ).join(':'),
          name: customFields[0],
          city: customFields[1],
          country: customFields[2],
        }
      : null
    : selectedHotel;

  const filteredHotels = HOTELS.filter(
    (hotel) =>
      hotel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hotel.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hotel.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleComplete = async () => {
    if (!hotelToSave || !user) return;

    setIsCreatingProfile(true);

    try {
      // Validate required data
      if (!name || !name.trim()) {
        throw new Error('Name is required');
      }

      // Validate vibes array
      if (!Array.isArray(vibes) || vibes.length < 3) {
        throw new Error('Please select at least 3 vibes to continue');
      }

      // Split name into first and last
      const nameParts = name.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || nameParts[0];

      // Create user profile in Firestore with properly typed data
      await createUserProfile(
        user.uid,
        {
          firstName,
          lastName,
          displayName: name,
          // Convert undefined to null for Firestore
          profileImageUrl: photoUri || null,
          bio: status || null,
          vibes: vibes as VibeTagId[],
          currentHotelId: hotelToSave.id,
          currentHotelName: hotelToSave.name,
          currentHotelCity: hotelToSave.city,
        },
        {
          email: user.email || '',
          phoneNumber: null,
          dateOfBirth: null,
          gender: null,
        }
      );

      // Mark as having profile
      setHasProfile(true);

      Alert.alert(
        'Welcome to RoamMates! 🎉',
        'Your profile has been created successfully. Start connecting with travelers!',
        [{ text: 'Get Started' }]
      );

      // Navigation will be handled by App.tsx when hasProfile changes
    } catch (error: any) {
      console.error('Error creating profile:', error);
      Alert.alert(
        'Error',
        error.message || 'Failed to create your profile. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsCreatingProfile(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.heading}>Where are you staying?</Text>
            <Text style={styles.subheading}>
              Find and connect with travelers at your hotel
            </Text>
          </View>

          <TouchableOpacity onPress={() => setAddingHotel(value => !value)}>
            <Text style={styles.hotelName}>
              {addingHotel ? 'Choose a demo hotel' : 'Add my hotel'}
            </Text>
          </TouchableOpacity>

          {addingHotel ? (
            <>
              {([
                ['Hotel name', customHotelName, setCustomHotelName],
                ['City', customCity, setCustomCity],
                ['Country', customCountry, setCustomCountry],
              ] as const).map(([label, value, onChangeText]) => (
                <TextInput
                  key={label}
                  accessibilityLabel={label}
                  style={[styles.searchContainer, styles.searchInput]}
                  placeholder={label}
                  maxLength={70}
                  value={value}
                  onChangeText={onChangeText}
                  autoCapitalize="words"
                />
              ))}
            </>
          ) : (
            <>
              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <Text style={styles.searchIcon}>🔍</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search hotels..."
                  placeholderTextColor={COLORS.textTertiary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoCapitalize="words"
                />
              </View>

              {/* Hotels List */}
              <View style={styles.hotelsList}>
                {filteredHotels.length > 0 ? (
                  filteredHotels.map((hotel) => (
                    <TouchableOpacity
                      key={hotel.id}
                      style={[
                        styles.hotelCard,
                        selectedHotel?.id === hotel.id && styles.hotelCardSelected,
                      ]}
                      onPress={() => setSelectedHotel(hotel)}
                    >
                      <Text style={styles.hotelEmoji}>{hotel.emoji}</Text>
                      <View style={styles.hotelInfo}>
                        <Text style={styles.hotelName}>{hotel.name}</Text>
                        <Text style={styles.hotelLocation}>
                          {hotel.city}, {hotel.country}
                        </Text>
                      </View>
                      {selectedHotel?.id === hotel.id && (
                        <View style={styles.selectedIndicator}>
                          <Text style={styles.selectedIcon}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyIcon}>🏨</Text>
                    <Text style={styles.emptyText}>No hotels found</Text>
                    <Text style={styles.emptySubtext}>Try a different search term</Text>
                  </View>
                )}
              </View>
            </>
          )}

          {/* Info Note */}
          {!hotelToSave && (
            <View style={styles.infoBox}>
              <Text style={styles.infoIcon}>💡</Text>
              <Text style={styles.infoText}>
                Select your hotel to see other guests staying there and discover local activities!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Complete Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.completeButton,
            (!hotelToSave || isCreatingProfile) && styles.completeButtonDisabled,
          ]}
          onPress={handleComplete}
          disabled={!hotelToSave || isCreatingProfile}
        >
          {isCreatingProfile ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.completeButtonText}>Complete Profile</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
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
    paddingBottom: 100, // Space for fixed button
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: SPACING.xl,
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  hotelsList: {
    marginBottom: SPACING.xl,
  },
  hotelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  hotelCardSelected: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
    borderWidth: 3,
  },
  hotelEmoji: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  hotelInfo: {
    flex: 1,
  },
  hotelName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  hotelLocation: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  selectedIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedIcon: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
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
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    padding: SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  completeButton: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
  },
  completeButtonDisabled: {
    backgroundColor: COLORS.gray[300],
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default HotelSelectionScreen;
