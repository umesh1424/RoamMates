/**
 * Demo Floating Button
 *
 * Floating button that appears in dev mode for quick access to demo features
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import QuickLoginPanel from './QuickLoginPanel';

interface DemoFloatingButtonProps {
  // Only show in dev mode by default
  visible?: boolean;
}

export default function DemoFloatingButton({
  visible = __DEV__,
}: DemoFloatingButtonProps) {
  const [showQuickLogin, setShowQuickLogin] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  if (!visible) return null;

  return (
    <>
      {/* Floating Button */}
      <View style={styles.container}>
        {isExpanded && (
          <View style={styles.expandedMenu}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowQuickLogin(true);
                setIsExpanded(false);
              }}
            >
              <Text style={styles.menuIcon}>🔑</Text>
              <Text style={styles.menuText}>Quick Login</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                // TODO: Navigate to developer settings
                setIsExpanded(false);
              }}
            >
              <Text style={styles.menuIcon}>⚙️</Text>
              <Text style={styles.menuText}>Dev Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                // TODO: Show demo script
                setIsExpanded(false);
              }}
            >
              <Text style={styles.menuIcon}>📝</Text>
              <Text style={styles.menuText}>Demo Script</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.floatingButton, isExpanded && styles.floatingButtonExpanded]}
          onPress={() => setIsExpanded(!isExpanded)}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>{isExpanded ? '✕' : '⚡'}</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Login Panel */}
      <QuickLoginPanel
        visible={showQuickLogin}
        onClose={() => setShowQuickLogin(false)}
        onLoginSuccess={() => console.log('Login successful!')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: 20,
    alignItems: 'flex-end',
    zIndex: 1000,
  },
  expandedMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minWidth: 180,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  floatingButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#B084CC',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonExpanded: {
    backgroundColor: '#6B7280',
  },
  buttonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
});
