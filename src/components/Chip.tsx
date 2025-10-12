import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { COLORS } from '../constants/theme';

export type ChipVariant = 'default' | 'primary' | 'success' | 'warning' | 'error';
export type ChipSize = 'small' | 'medium' | 'large';

interface ChipProps {
  label: string;
  onPress?: () => void;
  onRemove?: () => void;
  selected?: boolean;
  variant?: ChipVariant;
  size?: ChipSize;
  leftIcon?: React.ReactNode;
  icon?: string; // For emoji/text icons
  disabled?: boolean;
  style?: ViewStyle;
}

export default function Chip({
  label,
  onPress,
  onRemove,
  selected = false,
  variant = 'default',
  size = 'medium',
  leftIcon,
  icon,
  disabled = false,
  style,
}: ChipProps) {
  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[
        styles.chip,
        styles[`chip_${variant}`],
        styles[`chip_${size}`],
        selected && styles.chipSelected,
        selected && styles[`chipSelected_${variant}`],
        disabled && styles.chipDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || !onPress}
      activeOpacity={0.7}
    >
      {(leftIcon || icon) && (
        <View style={styles.leftIcon}>
          {leftIcon || <Text>{icon}</Text>}
        </View>
      )}

      <Text
        style={[
          styles.label,
          styles[`label_${variant}`],
          styles[`label_${size}`],
          selected && styles.labelSelected,
          selected && styles[`labelSelected_${variant}`],
        ]}
      >
        {label}
      </Text>

      {onRemove && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.removeIcon}>×</Text>
        </TouchableOpacity>
      )}
    </Container>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  // Variants
  chip_default: {
    backgroundColor: COLORS.backgroundSecondary,
  },
  chip_primary: {
    backgroundColor: COLORS.primary + '20', // 20% opacity
  },
  chip_success: {
    backgroundColor: COLORS.success + '20',
  },
  chip_warning: {
    backgroundColor: COLORS.warning + '20',
  },
  chip_error: {
    backgroundColor: COLORS.error + '20',
  },

  // Selected state
  chipSelected: {
    borderWidth: 2,
  },
  chipSelected_default: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipSelected_primary: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipSelected_success: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  chipSelected_warning: {
    backgroundColor: COLORS.warning,
    borderColor: COLORS.warning,
  },
  chipSelected_error: {
    backgroundColor: COLORS.error,
    borderColor: COLORS.error,
  },

  // Sizes
  chip_small: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chip_medium: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chip_large: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  // Disabled
  chipDisabled: {
    opacity: 0.5,
  },

  // Label
  label: {
    fontWeight: '500',
  },
  label_default: {
    color: COLORS.textPrimary,
  },
  label_primary: {
    color: COLORS.primary,
  },
  label_success: {
    color: COLORS.success,
  },
  label_warning: {
    color: COLORS.warning,
  },
  label_error: {
    color: COLORS.error,
  },
  label_small: {
    fontSize: 12,
  },
  label_medium: {
    fontSize: 14,
  },
  label_large: {
    fontSize: 16,
  },

  // Selected label
  labelSelected: {},
  labelSelected_default: {
    color: COLORS.white,
  },
  labelSelected_primary: {
    color: COLORS.white,
  },
  labelSelected_success: {
    color: COLORS.white,
  },
  labelSelected_warning: {
    color: COLORS.white,
  },
  labelSelected_error: {
    color: COLORS.white,
  },

  // Icon
  leftIcon: {
    marginRight: 6,
  },

  // Remove button
  removeButton: {
    marginLeft: 6,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
  },
});
