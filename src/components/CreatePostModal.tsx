/**
 * CreatePostModal Component
 *
 * Modal for creating new social posts.
 * Features:
 * - Text input with 280 character limit
 * - Optional link to event/plan
 * - Vibe tag selector
 * - Live preview
 * - Post button
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, VIBE_TAGS } from '../constants/theme';
import type { VibeTagId } from '../lib/types';
import Chip from './Chip';
import Button from './Button';

interface Plan {
  id: string;
  title: string;
  startTime: any;
}

interface CreatePostModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (content: string, vibes: VibeTagId[], planId?: string) => Promise<void>;
  availablePlans?: Plan[]; // Optional: user's upcoming plans they can link
}

export default function CreatePostModal({
  visible,
  onClose,
  onSubmit,
  availablePlans = [],
}: CreatePostModalProps) {
  const [content, setContent] = useState('');
  const [selectedVibes, setSelectedVibes] = useState<VibeTagId[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const CHARACTER_LIMIT = 280;
  const remainingChars = CHARACTER_LIMIT - content.length;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!visible) {
      // Reset after animation completes
      setTimeout(() => {
        setContent('');
        setSelectedVibes([]);
        setSelectedPlanId(undefined);
        setError(null);
      }, 300);
    }
  }, [visible]);

  // Toggle vibe selection
  const toggleVibe = (vibeId: VibeTagId) => {
    setSelectedVibes((prev) =>
      prev.includes(vibeId)
        ? prev.filter((v) => v !== vibeId)
        : [...prev, vibeId]
    );
  };

  // Handle post submission
  const handleSubmit = async () => {
    // Validation
    if (content.trim().length === 0) {
      setError('Please enter some content for your post');
      return;
    }

    if (content.length > CHARACTER_LIMIT) {
      setError(`Post must be ${CHARACTER_LIMIT} characters or less`);
      return;
    }

    if (selectedVibes.length === 0) {
      setError('Please select at least one vibe tag');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await onSubmit(content, selectedVibes, selectedPlanId);

      // Success - close modal
      onClose();
    } catch (err: any) {
      console.error('Error creating post:', err);
      setError(err.message || 'Failed to create post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
                <Text style={styles.cancelButton}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.title}>Create Post</Text>
              <View style={{ width: 60 }} />
            </View>

            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Text Input */}
              <View style={styles.section}>
                <Text style={styles.label}>What's on your mind?</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Share what you're up to..."
                  placeholderTextColor={COLORS.textTertiary}
                  multiline
                  maxLength={CHARACTER_LIMIT}
                  value={content}
                  onChangeText={setContent}
                  autoFocus
                />
                <Text
                  style={[
                    styles.charCount,
                    remainingChars < 20 && styles.charCountWarning,
                    remainingChars < 0 && styles.charCountError,
                  ]}
                >
                  {remainingChars} characters remaining
                </Text>
              </View>

              {/* Link to Event (Optional) */}
              {availablePlans.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.label}>Link to Event (Optional)</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.plansList}
                  >
                    <TouchableOpacity
                      style={[
                        styles.planChip,
                        !selectedPlanId && styles.planChipSelected,
                      ]}
                      onPress={() => setSelectedPlanId(undefined)}
                    >
                      <Text
                        style={[
                          styles.planChipText,
                          !selectedPlanId && styles.planChipTextSelected,
                        ]}
                      >
                        None
                      </Text>
                    </TouchableOpacity>

                    {availablePlans.map((plan) => (
                      <TouchableOpacity
                        key={plan.id}
                        style={[
                          styles.planChip,
                          selectedPlanId === plan.id && styles.planChipSelected,
                        ]}
                        onPress={() => setSelectedPlanId(plan.id)}
                      >
                        <Text
                          style={[
                            styles.planChipText,
                            selectedPlanId === plan.id && styles.planChipTextSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {plan.title}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Vibe Tags */}
              <View style={styles.section}>
                <Text style={styles.label}>
                  Select Vibes <Text style={styles.required}>*</Text>
                </Text>
                <View style={styles.vibesGrid}>
                  {VIBE_TAGS.map((vibe) => (
                    <Chip
                      key={vibe.id}
                      label={vibe.label}
                      icon={vibe.icon}
                      selected={selectedVibes.includes(vibe.id as VibeTagId)}
                      onPress={() => toggleVibe(vibe.id as VibeTagId)}
                      size="small"
                    />
                  ))}
                </View>
              </View>

              {/* Preview */}
              {content.trim().length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.label}>Preview</Text>
                  <View style={styles.preview}>
                    <Text style={styles.previewText}>{content}</Text>
                    {selectedVibes.length > 0 && (
                      <View style={styles.previewVibes}>
                        {selectedVibes.map((vibeId) => {
                          const vibe = VIBE_TAGS.find((v) => v.id === vibeId);
                          return vibe ? (
                            <View key={vibeId} style={styles.previewVibe}>
                              <Text style={styles.previewVibeIcon}>{vibe.icon}</Text>
                            </View>
                          ) : null;
                        })}
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Error Message */}
              {error && (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              <Button
                title={isSubmitting ? 'Posting...' : 'Post'}
                onPress={handleSubmit}
                disabled={
                  isSubmitting ||
                  content.trim().length === 0 ||
                  selectedVibes.length === 0 ||
                  remainingChars < 0
                }
                variant="primary"
                size="large"
                style={styles.postButton}
              />
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cancelButton: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    padding: SPACING.lg,
  },
  section: {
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
  textInput: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.textPrimary,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  charCountWarning: {
    color: COLORS.warning,
  },
  charCountError: {
    color: COLORS.error,
  },
  plansList: {
    flexDirection: 'row',
    marginTop: SPACING.xs,
  },
  planChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    marginRight: SPACING.sm,
    maxWidth: 200,
  },
  planChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  planChipText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  planChipTextSelected: {
    color: COLORS.white,
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  preview: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  previewText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  previewVibes: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  previewVibe: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewVibeIcon: {
    fontSize: 14,
  },
  errorContainer: {
    backgroundColor: COLORS.error + '15',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.error,
    textAlign: 'center',
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  postButton: {
    width: '100%',
  },
});
