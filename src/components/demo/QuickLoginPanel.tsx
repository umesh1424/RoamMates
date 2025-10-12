/**
 * Quick Login Panel
 *
 * Dev-only panel for quickly switching between demo accounts
 * Shows in development mode for hackathon demos
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import {
  HACKATHON_DEMO_ACCOUNTS,
  getDemoAccount,
  isHackathonModeEnabled,
} from '@/constants/hackathonDemo';

interface QuickLoginPanelProps {
  visible: boolean;
  onClose: () => void;
  onLoginSuccess?: () => void;
}

export default function QuickLoginPanel({
  visible,
  onClose,
  onLoginSuccess,
}: QuickLoginPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  const handleQuickLogin = async (
    persona: keyof typeof HACKATHON_DEMO_ACCOUNTS
  ) => {
    setLoading(true);
    setError(null);
    setSelectedAccount(persona);

    try {
      const account = getDemoAccount(persona);
      await signInWithEmailAndPassword(auth, account.email, account.password);

      // Success
      setTimeout(() => {
        setLoading(false);
        onLoginSuccess?.();
        onClose();
      }, 500);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Failed to log in');
      console.error('Quick login error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      onClose();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.panel}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Quick Login (Dev Only)</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Warning Banner */}
          <View style={styles.warningBanner}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>
              Development Mode - Hackathon Demo Accounts
            </Text>
          </View>

          {/* Error Message */}
          {error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Demo Accounts */}
          <ScrollView style={styles.accountList}>
            {Object.entries(HACKATHON_DEMO_ACCOUNTS).map(([key, account]) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.accountCard,
                  selectedAccount === key && loading && styles.accountCardLoading,
                ]}
                onPress={() =>
                  handleQuickLogin(key as keyof typeof HACKATHON_DEMO_ACCOUNTS)
                }
                disabled={loading}
              >
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.name}</Text>
                  <Text style={styles.accountRole}>{account.role}</Text>
                  <Text style={styles.accountDescription}>
                    {account.description}
                  </Text>
                  <Text style={styles.accountEmail}>{account.email}</Text>
                </View>

                {loading && selectedAccount === key ? (
                  <ActivityIndicator color="#B084CC" />
                ) : (
                  <View style={styles.loginButton}>
                    <Text style={styles.loginButtonText}>Quick Login</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Current User */}
          {auth.currentUser && (
            <View style={styles.currentUserSection}>
              <Text style={styles.currentUserLabel}>Currently Logged In:</Text>
              <Text style={styles.currentUserEmail}>
                {auth.currentUser.email}
              </Text>
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.logoutButton}
              >
                <Text style={styles.logoutButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Instructions */}
          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>Demo Instructions:</Text>
            <Text style={styles.instructionsText}>
              1. Tap any account to quick login{'\n'}
              2. All accounts use password: demo123{'\n'}
              3. Use Sarah for main demo flow{'\n'}
              4. Switch to Mike/Jenny for interactions
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#6B7280',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 8,
  },
  warningIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    fontWeight: '500',
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#991B1B',
  },
  accountList: {
    flex: 1,
    padding: 20,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  accountCardLoading: {
    opacity: 0.6,
  },
  accountInfo: {
    flex: 1,
    marginRight: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  accountRole: {
    fontSize: 14,
    fontWeight: '500',
    color: '#B084CC',
    marginBottom: 4,
  },
  accountDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  accountEmail: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'monospace',
  },
  loginButton: {
    backgroundColor: '#B084CC',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  currentUserSection: {
    backgroundColor: '#F0FDF4',
    padding: 16,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  currentUserLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#15803D',
    marginBottom: 4,
  },
  currentUserEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#15803D',
    marginBottom: 8,
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  instructions: {
    backgroundColor: '#EEF2FF',
    padding: 16,
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 8,
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4338CA',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 13,
    color: '#4338CA',
    lineHeight: 20,
  },
});
