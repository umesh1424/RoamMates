import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { COLORS, VIBE_TAGS } from '../../constants/theme';
import Button from '../Button';
import Chip from '../Chip';
import { EventFilters } from '../../lib/firebase/events';

interface EventFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: EventFilters) => void;
  currentFilters?: EventFilters;
  locationEnabled?: boolean;
}

export default function EventFilterModal({
  visible,
  onClose,
  onApply,
  currentFilters,
  locationEnabled = false,
}: EventFilterModalProps) {
  // Filter states
  const [selectedVibes, setSelectedVibes] = useState<string[]>(
    currentFilters?.vibes || []
  );
  const [priceMin, setPriceMin] = useState(currentFilters?.priceRange?.min || 0);
  const [priceMax, setPriceMax] = useState(currentFilters?.priceRange?.max || 200);
  const [distance, setDistance] = useState(currentFilters?.distance || 10);
  const [spotsAvailable, setSpotsAvailable] = useState(
    currentFilters?.spotsAvailable || false
  );
  const [dateFilter, setDateFilter] = useState<'any' | 'today' | 'this_week' | 'this_month'>(
    'any'
  );

  // Reset filters when modal opens with current filters
  useEffect(() => {
    if (visible && currentFilters) {
      setSelectedVibes(currentFilters.vibes || []);
      setPriceMin(currentFilters.priceRange?.min || 0);
      setPriceMax(currentFilters.priceRange?.max || 200);
      setDistance(currentFilters.distance || 10);
      setSpotsAvailable(currentFilters.spotsAvailable || false);
    }
  }, [visible, currentFilters]);

  // Toggle vibe selection
  const toggleVibe = (vibeId: string) => {
    setSelectedVibes((prev) =>
      prev.includes(vibeId) ? prev.filter((v) => v !== vibeId) : [...prev, vibeId]
    );
  };

  // Handle date filter selection
  const getDateRange = (filter: string): { start: Date; end: Date } | undefined => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (filter) {
      case 'today':
        const todayEnd = new Date(start);
        todayEnd.setDate(todayEnd.getDate() + 1);
        return { start, end: todayEnd };

      case 'this_week':
        const weekEnd = new Date(start);
        weekEnd.setDate(weekEnd.getDate() + 7);
        return { start, end: weekEnd };

      case 'this_month':
        const monthEnd = new Date(start);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        return { start, end: monthEnd };

      case 'any':
      default:
        return undefined;
    }
  };

  // Apply filters
  const handleApply = () => {
    const filters: EventFilters = {};

    if (selectedVibes.length > 0) {
      filters.vibes = selectedVibes;
    }

    if (priceMin > 0 || priceMax < 200) {
      filters.priceRange = { min: priceMin, max: priceMax };
    }

    if (locationEnabled && distance < 50) {
      filters.distance = distance;
    }

    if (spotsAvailable) {
      filters.spotsAvailable = true;
    }

    const dateRange = getDateRange(dateFilter);
    if (dateRange) {
      filters.dateRange = dateRange;
    }

    onApply(filters);
    onClose();
  };

  // Clear all filters
  const handleClearAll = () => {
    setSelectedVibes([]);
    setPriceMin(0);
    setPriceMax(200);
    setDistance(10);
    setSpotsAvailable(false);
    setDateFilter('any');
  };

  // Check if any filters are active
  const hasActiveFilters =
    selectedVibes.length > 0 ||
    priceMin > 0 ||
    priceMax < 200 ||
    (locationEnabled && distance < 50) ||
    spotsAvailable ||
    dateFilter !== 'any';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Scrollable Content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
          >
            {/* Date Filter */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Date</Text>
              <View style={styles.dateOptions}>
                {['any', 'today', 'this_week', 'this_month'].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.dateOption,
                      dateFilter === option && styles.dateOptionActive,
                    ]}
                    onPress={() => setDateFilter(option as any)}
                  >
                    <Text
                      style={[
                        styles.dateOptionText,
                        dateFilter === option && styles.dateOptionTextActive,
                      ]}
                    >
                      {option === 'any' && 'Any Time'}
                      {option === 'today' && 'Today'}
                      {option === 'this_week' && 'This Week'}
                      {option === 'this_month' && 'This Month'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Vibe Tags */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Vibes</Text>
              <View style={styles.vibesGrid}>
                {VIBE_TAGS.map((vibe) => (
                  <TouchableOpacity
                    key={vibe.id}
                    style={[
                      styles.vibeChip,
                      selectedVibes.includes(vibe.id) && styles.vibeChipActive,
                    ]}
                    onPress={() => toggleVibe(vibe.id)}
                  >
                    <Text style={styles.vibeIcon}>{vibe.icon}</Text>
                    <Text style={styles.vibeLabel}>{vibe.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Price Range */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Price Range</Text>
                <Text style={styles.rangeValue}>
                  ${priceMin} - {priceMax >= 200 ? '$200+' : `$${priceMax}`}
                </Text>
              </View>

              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>Min: ${priceMin}</Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={200}
                  step={10}
                  value={priceMin}
                  onValueChange={setPriceMin}
                  minimumTrackTintColor={COLORS.primary}
                  maximumTrackTintColor={COLORS.border}
                  thumbTintColor={COLORS.primary}
                />
              </View>

              <View style={styles.sliderContainer}>
                <Text style={styles.sliderLabel}>Max: ${priceMax}</Text>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={200}
                  step={10}
                  value={priceMax}
                  onValueChange={setPriceMax}
                  minimumTrackTintColor={COLORS.primary}
                  maximumTrackTintColor={COLORS.border}
                  thumbTintColor={COLORS.primary}
                />
              </View>
            </View>

            {/* Distance Filter (only if location enabled) */}
            {locationEnabled && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Distance</Text>
                  <Text style={styles.rangeValue}>
                    {distance >= 50 ? 'Any distance' : `Within ${distance} mi`}
                  </Text>
                </View>

                <Slider
                  style={styles.slider}
                  minimumValue={1}
                  maximumValue={50}
                  step={1}
                  value={distance}
                  onValueChange={setDistance}
                  minimumTrackTintColor={COLORS.primary}
                  maximumTrackTintColor={COLORS.border}
                  thumbTintColor={COLORS.primary}
                />
              </View>
            )}

            {/* Availability Toggle */}
            <View style={styles.section}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleInfo}>
                  <Text style={styles.sectionTitle}>Spots Available</Text>
                  <Text style={styles.toggleDescription}>
                    Only show events with available spots
                  </Text>
                </View>
                <Switch
                  value={spotsAvailable}
                  onValueChange={setSpotsAvailable}
                  trackColor={{ false: COLORS.border, true: COLORS.primary }}
                  thumbColor={COLORS.white}
                />
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <Button
              title="Clear All"
              onPress={handleClearAll}
              variant="outline"
              size="medium"
              disabled={!hasActiveFilters}
              style={styles.footerButton}
            />
            <Button
              title="Apply Filters"
              onPress={handleApply}
              variant="primary"
              size="medium"
              style={styles.footerButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    fontSize: 24,
    color: COLORS.textSecondary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rangeValue: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.primary,
  },
  dateOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateOption: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  dateOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  dateOptionTextActive: {
    color: COLORS.white,
  },
  vibesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vibeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  vibeChipActive: {
    backgroundColor: COLORS.primary + '15',
    borderColor: COLORS.primary,
  },
  vibeIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  vibeLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  sliderContainer: {
    marginBottom: 12,
  },
  sliderLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 16,
  },
  toggleDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerButton: {
    flex: 1,
  },
});
