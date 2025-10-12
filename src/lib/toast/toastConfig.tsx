/**
 * Custom Toast Configurations
 *
 * Styled toast notifications with animations:
 * - Success, error, info variants
 * - Auto-dismiss
 * - Swipe to dismiss
 * - Custom styling
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BaseToast, ErrorToast, ToastConfig } from 'react-native-toast-message';

export const toastConfig: ToastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={styles.successToast}
      contentContainerStyle={styles.contentContainer}
      text1Style={styles.text1}
      text2Style={styles.text2}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
      renderLeadingIcon={() => (
        <View style={styles.iconContainer}>
          <Text style={styles.successIcon}>✓</Text>
        </View>
      )}
    />
  ),
  error: (props) => (
    <ErrorToast
      {...props}
      style={styles.errorToast}
      contentContainerStyle={styles.contentContainer}
      text1Style={styles.text1}
      text2Style={styles.text2}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
      renderLeadingIcon={() => (
        <View style={styles.iconContainer}>
          <Text style={styles.errorIcon}>✕</Text>
        </View>
      )}
    />
  ),
  info: (props) => (
    <BaseToast
      {...props}
      style={styles.infoToast}
      contentContainerStyle={styles.contentContainer}
      text1Style={styles.text1}
      text2Style={styles.text2}
      text1NumberOfLines={2}
      text2NumberOfLines={2}
      renderLeadingIcon={() => (
        <View style={styles.iconContainer}>
          <Text style={styles.infoIcon}>ℹ</Text>
        </View>
      )}
    />
  ),
  // Custom toast with icon and action
  customToast: ({ text1, text2, props }: any) => (
    <View style={styles.customToast}>
      <View style={styles.customContent}>
        {props.icon && (
          <Text style={styles.customIcon}>{props.icon}</Text>
        )}
        <View style={styles.customTextContainer}>
          {text1 && <Text style={styles.customText1}>{text1}</Text>}
          {text2 && <Text style={styles.customText2}>{text2}</Text>}
        </View>
        {props.action && (
          <TouchableOpacity
            onPress={props.action}
            style={styles.customAction}
          >
            <Text style={styles.customActionText}>
              {props.actionText || 'Action'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  ),
};

const styles = StyleSheet.create({
  // Success Toast
  successToast: {
    borderLeftColor: '#4CAF50',
    borderLeftWidth: 5,
    backgroundColor: '#fff',
    borderRadius: 12,
    height: 'auto',
    minHeight: 60,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  // Error Toast
  errorToast: {
    borderLeftColor: '#F44336',
    borderLeftWidth: 5,
    backgroundColor: '#fff',
    borderRadius: 12,
    height: 'auto',
    minHeight: 60,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  // Info Toast
  infoToast: {
    borderLeftColor: '#2196F3',
    borderLeftWidth: 5,
    backgroundColor: '#fff',
    borderRadius: 12,
    height: 'auto',
    minHeight: 60,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  // Content
  contentContainer: {
    paddingHorizontal: 15,
  },
  text1: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  text2: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  // Icons
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  successIcon: {
    fontSize: 24,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  errorIcon: {
    fontSize: 24,
    color: '#F44336',
    fontWeight: 'bold',
  },
  infoIcon: {
    fontSize: 24,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  // Custom Toast
  customToast: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  customContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  customTextContainer: {
    flex: 1,
  },
  customText1: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  customText2: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  customAction: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#B084CC',
    borderRadius: 8,
    marginLeft: 12,
  },
  customActionText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
