/**
 * Developer Settings Screen
 *
 * Interface for managing demo mode and seed data
 * Access via Settings > Developer Options
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AnimatedButton from '../components/animated/AnimatedButton';
import {
  isDemoModeEnabled,
  enableDemoMode,
  disableDemoMode,
  getDemoConfig,
  saveDemoConfig,
  DemoConfig,
  DEMO_CREDENTIALS,
  isDemoDataSeeded,
  markDemoDataSeeded,
  clearDemoDataFlag,
} from '../constants/demoMode';
import {
  seedAll,
  clearAllData,
  getDemoDataSummary,
} from '../lib/firebase/seedData';
import { InlineSuccess, InlineWarning } from '../components/states';

export default function DeveloperSettingsScreen() {
  const [config, setConfig] = useState<DemoConfig>({
    enabled: false,
    skipAnimations: false,
    autoFillForms: true,
    showDebugInfo: false,
    defaultPersona: 'sarah',
  });
  const [isSeeded, setIsSeeded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const demoConfig = await getDemoConfig();
    const seeded = await isDemoDataSeeded();
    setConfig(demoConfig);
    setIsSeeded(seeded);
  };

  const handleToggleDemoMode = async (value: boolean) => {
    if (value) {
      await enableDemoMode();
    } else {
      await disableDemoMode();
    }
    setConfig({ ...config, enabled: value });
    showSuccessMessage('Demo mode ' + (value ? 'enabled' : 'disabled'));
  };

  const handleConfigChange = async (key: keyof DemoConfig, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    await saveDemoConfig(newConfig);
    showSuccessMessage('Settings saved');
  };

  const handleSeedData = async () => {
    Alert.alert(
      'Seed Demo Data',
      'This will populate the database with demo users, hotels, events, and more. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Seed Data',
          style: 'default',
          onPress: async () => {
            setIsLoading(true);
            try {
              await seedAll();
              await markDemoDataSeeded();
              setIsSeeded(true);
              showSuccessMessage('Demo data seeded successfully!');

              // Show data summary
              const summary = await getDemoDataSummary();
              setTimeout(() => {
                Alert.alert(
                  'Data Seeded',
                  `Users: ${summary.users}\nHotels: ${summary.hotels}\nEvents: ${summary.totalEvents}\nFriendships: ${summary.friendships}\nChats: ${summary.chats}`,
                  [{ text: 'OK' }]
                );
              }, 500);
            } catch (error: any) {
              Alert.alert('Error', 'Failed to seed data: ' + error.message);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleClearData = async () => {
    Alert.alert(
      'Clear All Data',
      'This will delete ALL data from the database. This action cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await clearAllData();
              await clearDemoDataFlag();
              setIsSeeded(false);
              showSuccessMessage('All data cleared');
            } catch (error: any) {
              Alert.alert('Error', 'Failed to clear data: ' + error.message);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleViewDataSummary = async () => {
    setIsLoading(true);
    try {
      const summary = await getDemoDataSummary();
      Alert.alert(
        'Demo Data Summary',
        `Users: ${summary.users}\nHotels: ${summary.hotels}\nPartners: ${summary.partners}\nEvents: ${summary.totalEvents}\nFriendships: ${summary.friendships}\nChats: ${summary.chats}\nBookings: ${summary.bookings}\nPosts: ${summary.posts}`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to get summary: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Developer Settings</Text>
          <Text style={styles.subtitle}>
            Manage demo mode and seed data
          </Text>
        </View>

        {/* Success Message */}
        <InlineSuccess message={successMessage} visible={showSuccess} />

        {/* Warning if demo mode enabled */}
        {config.enabled && (
          <InlineWarning
            message="Demo mode is active. Some features may behave differently."
            visible={true}
          />
        )}

        {/* Demo Mode Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Demo Mode</Text>

          <View style={styles.setting}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Enable Demo Mode</Text>
              <Text style={styles.settingDescription}>
                Activate demo features and behaviors
              </Text>
            </View>
            <Switch
              value={config.enabled}
              onValueChange={handleToggleDemoMode}
              trackColor={{ false: '#D1D5DB', true: '#B084CC' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.setting}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Skip Animations</Text>
              <Text style={styles.settingDescription}>
                Faster navigation for testing
              </Text>
            </View>
            <Switch
              value={config.skipAnimations}
              onValueChange={(value) =>
                handleConfigChange('skipAnimations', value)
              }
              trackColor={{ false: '#D1D5DB', true: '#B084CC' }}
              thumbColor="#FFFFFF"
              disabled={!config.enabled}
            />
          </View>

          <View style={styles.setting}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Auto-Fill Forms</Text>
              <Text style={styles.settingDescription}>
                Pre-populate form fields with demo data
              </Text>
            </View>
            <Switch
              value={config.autoFillForms}
              onValueChange={(value) =>
                handleConfigChange('autoFillForms', value)
              }
              trackColor={{ false: '#D1D5DB', true: '#B084CC' }}
              thumbColor="#FFFFFF"
              disabled={!config.enabled}
            />
          </View>

          <View style={styles.setting}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Show Debug Info</Text>
              <Text style={styles.settingDescription}>
                Display technical information on screen
              </Text>
            </View>
            <Switch
              value={config.showDebugInfo}
              onValueChange={(value) =>
                handleConfigChange('showDebugInfo', value)
              }
              trackColor={{ false: '#D1D5DB', true: '#B084CC' }}
              thumbColor="#FFFFFF"
              disabled={!config.enabled}
            />
          </View>
        </View>

        {/* Demo Persona Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Demo Persona</Text>
          <Text style={styles.sectionDescription}>
            Select which demo user to use when auto-filling forms
          </Text>

          {Object.entries(DEMO_CREDENTIALS).map(([key, creds]) => (
            <AnimatedButton
              key={key}
              title={`${creds.email} (${key})`}
              onPress={() => handleConfigChange('defaultPersona', key)}
              variant={config.defaultPersona === key ? 'primary' : 'outline'}
              size="medium"
              style={styles.personaButton}
              disabled={!config.enabled}
            />
          ))}
        </View>

        {/* Seed Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seed Data</Text>
          <Text style={styles.sectionDescription}>
            Populate the database with demo data for testing
          </Text>

          {isSeeded && (
            <View style={styles.statusBadge}>
              <Text style={styles.statusIcon}>✓</Text>
              <Text style={styles.statusText}>Demo data is seeded</Text>
            </View>
          )}

          <AnimatedButton
            title="Seed All Demo Data"
            onPress={handleSeedData}
            variant="primary"
            size="large"
            style={styles.actionButton}
            loading={isLoading}
            icon="🌱"
          />

          <AnimatedButton
            title="View Data Summary"
            onPress={handleViewDataSummary}
            variant="outline"
            size="medium"
            style={styles.actionButton}
            disabled={!isSeeded}
            icon="📊"
          />

          <AnimatedButton
            title="Clear All Data"
            onPress={handleClearData}
            variant="danger"
            size="medium"
            style={styles.actionButton}
            loading={isLoading}
            icon="🗑️"
          />
        </View>

        {/* Demo Credentials */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Demo Credentials</Text>
          <Text style={styles.sectionDescription}>
            Use these credentials to log in as demo users
          </Text>

          {Object.entries(DEMO_CREDENTIALS).map(([key, creds]) => (
            <View key={key} style={styles.credentialCard}>
              <Text style={styles.credentialName}>{key.toUpperCase()}</Text>
              <Text style={styles.credentialText}>Email: {creds.email}</Text>
              <Text style={styles.credentialText}>
                Password: {creds.password}
              </Text>
              <Text style={styles.credentialText}>ID: {creds.userId}</Text>
            </View>
          ))}
        </View>

        {/* Loading Indicator */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#B084CC" />
            <Text style={styles.loadingText}>Processing...</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  setting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  personaButton: {
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#065F46',
  },
  actionButton: {
    marginBottom: 12,
  },
  credentialCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  credentialName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B084CC',
    marginBottom: 8,
  },
  credentialText: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
});
