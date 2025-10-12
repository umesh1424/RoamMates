/**
 * EditProfileScreen
 *
 * Allow users to edit their profile:
 * - Name
 * - Status/bio
 * - Vibe tags
 * - Profile photo
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING, BORDER_RADIUS, VIBE_TAGS } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../contexts/ToastContext';
import Avatar from '../../components/Avatar';
import Chip from '../../components/Chip';
import Button from '../../components/Button';
import { getUserProfile, updateUserProfile } from '../../lib/firebase/users';
import type { UserPublic, VibeTagId } from '../../lib/types';

interface EditProfileScreenProps {
  navigation: any;
}

export default function EditProfileScreen({ navigation }: EditProfileScreenProps) {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedVibes, setSelectedVibes] = useState<VibeTagId[]>([]);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  // Load current profile
  useEffect(() => {
    loadProfile();
    requestPermissions();
  }, [user]);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant permission to access your photos to update your profile picture.'
      );
    }
  };

  const loadProfile = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const userProfile = await getUserProfile(user.uid);
      if (userProfile) {
        setProfile(userProfile);
        setDisplayName(userProfile.displayName);
        setBio(userProfile.bio || '');
        setSelectedVibes(userProfile.vibes as VibeTagId[]);
        setPhotoUri(userProfile.profileImageUrl);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      showError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      showError('Failed to select image');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant permission to access your camera.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      showError('Failed to take photo');
    }
  };

  const showPhotoOptions = () => {
    Alert.alert('Update Photo', 'Choose an option', [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Library', onPress: handlePickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const toggleVibe = (vibeId: VibeTagId) => {
    setSelectedVibes((prev) =>
      prev.includes(vibeId)
        ? prev.filter((v) => v !== vibeId)
        : [...prev, vibeId]
    );
  };

  const validateForm = (): boolean => {
    if (!displayName.trim()) {
      showError('Please enter your name');
      return false;
    }

    if (selectedVibes.length === 0) {
      showError('Please select at least one vibe tag');
      return false;
    }

    if (selectedVibes.length > 5) {
      showError('Please select maximum 5 vibe tags');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!user || !validateForm()) return;

    try {
      setSaving(true);

      // TODO: Upload photo to Firebase Storage if changed
      // For now, we'll just use the photoUri directly
      const profileImageUrl = photoUri !== profile?.profileImageUrl ? photoUri : undefined;

      // Update profile
      await updateUserProfile(user.uid, {
        displayName: displayName.trim(),
        bio: bio.trim() || null,
        vibes: selectedVibes,
        ...(profileImageUrl !== undefined && { profileImageUrl }),
      });

      showSuccess('Profile updated successfully!');
      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      showError(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  if (loading || !profile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} disabled={saving}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={[styles.saveButton, saving && styles.saveButtonDisabled]}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Photo */}
        <View style={styles.photoSection}>
          <Avatar
            name={displayName}
            source={photoUri ? { uri: photoUri } : undefined}
            size="xlarge"
          />
          <TouchableOpacity style={styles.changePhotoButton} onPress={showPhotoOptions}>
            <Text style={styles.changePhotoText}>Change Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Name */}
        <View style={styles.formSection}>
          <Text style={styles.label}>
            Name <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor={COLORS.textTertiary}
            value={displayName}
            onChangeText={setDisplayName}
            maxLength={50}
          />
        </View>

        {/* Status/Bio */}
        <View style={styles.formSection}>
          <Text style={styles.label}>Status</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="What's on your mind?"
            placeholderTextColor={COLORS.textTertiary}
            value={bio}
            onChangeText={setBio}
            maxLength={150}
            multiline
            numberOfLines={3}
          />
          <Text style={styles.charCount}>{bio.length}/150</Text>
        </View>

        {/* Vibe Tags */}
        <View style={styles.formSection}>
          <Text style={styles.label}>
            Interests <Text style={styles.required}>*</Text>
          </Text>
          <Text style={styles.hint}>Select 1-5 vibes that match your style</Text>
          <View style={styles.vibesGrid}>
            {VIBE_TAGS.map((vibe) => (
              <Chip
                key={vibe.id}
                label={vibe.label}
                icon={vibe.icon}
                selected={selectedVibes.includes(vibe.id as VibeTagId)}
                onPress={() => toggleVibe(vibe.id as VibeTagId)}
                size="medium"
              />
            ))}
          </View>
          <Text style={styles.vibeCount}>
            {selectedVibes.length}/5 selected
          </Text>
        </View>

        {/* Save Button (Mobile) */}
        <View style={styles.bottomButtons}>
          <Button
            title={saving ? 'Saving...' : 'Save Changes'}
            onPress={handleSave}
            disabled={saving}
            variant="primary"
            size="large"
          />
          <Button
            title="Cancel"
            onPress={handleCancel}
            disabled={saving}
            variant="outline"
            size="large"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cancelButton: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  saveButton: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  changePhotoButton: {
    marginTop: SPACING.md,
  },
  changePhotoText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
  formSection: {
    marginBottom: SPACING.xl,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  required: {
    color: COLORS.error,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  vibeCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  bottomButtons: {
    gap: SPACING.md,
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },
});
