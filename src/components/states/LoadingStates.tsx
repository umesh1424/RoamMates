/**
 * Loading State Components
 *
 * Various loading indicators for different scenarios (simplified without reanimated)
 */

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { LoadingSpinner } from '../animated';

interface LoadingStateProps {
  message?: string;
  style?: ViewStyle;
}

/**
 * Full screen loading with logo/brand
 */
export function FullScreenLoader({ message = 'Loading...', style }: LoadingStateProps) {
  return (
    <View style={[styles.fullScreenLoader, style]}>
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>🏨</Text>
      </View>
      <Text style={styles.loadingText}>{message}</Text>
      <LoadingSpinner size={40} color="#8B1538" />
    </View>
  );
}

/**
 * Inline loading spinner
 */
export function InlineLoader({ message, style }: LoadingStateProps) {
  return (
    <View style={[styles.inlineLoader, style]}>
      <ActivityIndicator size="small" color="#8B1538" />
      {message && <Text style={styles.inlineText}>{message}</Text>}
    </View>
  );
}

/**
 * Loading overlay (semi-transparent)
 */
export function LoadingOverlay({ message = 'Loading...', style }: LoadingStateProps) {
  return (
    <View style={[styles.loadingOverlay, style]}>
      <View style={styles.overlayContent}>
        <LoadingSpinner size={50} color="#8B1538" />
        <Text style={styles.overlayText}>{message}</Text>
      </View>
    </View>
  );
}

/**
 * Loading more footer for lists
 */
export function LoadingMoreFooter({ message = 'Loading more...', style }: LoadingStateProps) {
  return (
    <View style={[styles.loadingMoreFooter, style]}>
      <ActivityIndicator size="small" color="#8B1538" />
      <Text style={styles.loadingMoreText}>{message}</Text>
    </View>
  );
}

/**
 * Refreshing header for pull-to-refresh
 */
export function RefreshingHeader({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.refreshingHeader, style]}>
      <ActivityIndicator size="small" color="#8B1538" />
      <Text style={styles.refreshingText}>Refreshing...</Text>
    </View>
  );
}

/**
 * Content loading placeholder
 */
export function ContentLoader({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.contentLoader, style]}>
      <View style={styles.contentLoaderBar} />
      <View style={[styles.contentLoaderBar, styles.contentLoaderBarShort]} />
      <View style={[styles.contentLoaderBar, styles.contentLoaderBarMedium]} />
    </View>
  );
}

/**
 * Uploading progress indicator
 */
interface UploadingProps {
  progress: number; // 0-100
  message?: string;
  style?: ViewStyle;
}

export function UploadingProgress({ progress, message = 'Uploading...', style }: UploadingProps) {
  return (
    <View style={[styles.uploadingContainer, style]}>
      <View style={styles.uploadingHeader}>
        <Text style={styles.uploadingText}>{message}</Text>
        <Text style={styles.uploadingPercent}>{Math.round(progress)}%</Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
    </View>
  );
}

/**
 * Processing state (for operations like image processing)
 */
export function ProcessingLoader({ message = 'Processing...', style }: LoadingStateProps) {
  return (
    <View style={[styles.processingLoader, style]}>
      <View style={styles.processingContent}>
        <LoadingSpinner size={40} color="#8B1538" />
        <Text style={styles.processingText}>{message}</Text>
        <Text style={styles.processingSubtext}>This may take a moment</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Full Screen Loader
  fullScreenLoader: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 24,
  },
  logo: {
    fontSize: 80,
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
    fontWeight: '500',
  },
  // Inline Loader
  inlineLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  inlineText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
  // Loading Overlay
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  overlayContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  overlayText: {
    marginTop: 16,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  // Loading More Footer
  loadingMoreFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingMoreText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#999',
  },
  // Refreshing Header
  refreshingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  refreshingText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
  // Content Loader
  contentLoader: {
    padding: 20,
  },
  contentLoaderBar: {
    height: 16,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    marginBottom: 12,
  },
  contentLoaderBarShort: {
    width: '60%',
  },
  contentLoaderBarMedium: {
    width: '80%',
  },
  // Uploading Progress
  uploadingContainer: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginVertical: 8,
  },
  uploadingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  uploadingText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  uploadingPercent: {
    fontSize: 14,
    color: '#8B1538',
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B1538',
    borderRadius: 4,
  },
  // Processing Loader
  processingLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  processingContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    minWidth: 250,
  },
  processingText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginTop: 16,
  },
  processingSubtext: {
    fontSize: 13,
    color: '#999',
    marginTop: 8,
  },
});
