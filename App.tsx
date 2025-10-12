import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { AuthProvider } from './src/contexts/AuthContext';
import { ToastProvider } from './src/contexts/ToastContext';
import { BadgeProvider } from './src/contexts/BadgeContext';
import { useAuth } from './src/hooks/useAuth';
import { checkUserExists } from './src/lib/firebase/users';
import { OnboardingNavigator } from './src/navigation/OnboardingNavigator';
import MainNavigator from './src/navigation/MainNavigator';
import { linking } from './src/navigation/linking';
import { COLORS } from './src/constants/theme';
import { toastConfig } from './src/lib/toast/toastConfig';

// =============================================================================
// MAIN APP CONTENT (wrapped by AuthProvider)
// =============================================================================

function AppContent() {
  const { user, loading: authLoading, hasProfile, setHasProfile } = useAuth();
  const [checkingProfile, setCheckingProfile] = useState(false);

  // Check if user has a profile when authenticated
  useEffect(() => {
    const checkProfile = async () => {
      if (user && !hasProfile) {
        setCheckingProfile(true);
        try {
          const exists = await checkUserExists(user.uid);
          setHasProfile(exists);
          console.log('Profile exists:', exists);
        } catch (error) {
          console.error('Error checking profile:', error);
        } finally {
          setCheckingProfile(false);
        }
      }
    };

    checkProfile();
  }, [user, hasProfile, setHasProfile]);

  // ==========================================================================
  // LOADING STATE
  // ==========================================================================

  if (authLoading || checkingProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  // ==========================================================================
  // AUTHENTICATED + HAS PROFILE → MAIN APP
  // ==========================================================================

  if (user && hasProfile) {
    return (
      <BadgeProvider>
        <NavigationContainer linking={linking}>
          <MainNavigator />
          <StatusBar style="auto" />
        </NavigationContainer>
      </BadgeProvider>
    );
  }

  // ==========================================================================
  // AUTHENTICATED + NO PROFILE → ONBOARDING
  // ==========================================================================

  if (user && !hasProfile) {
    return <OnboardingNavigator />;
  }

  // ==========================================================================
  // NOT AUTHENTICATED (should not happen due to auto sign-in, but handle it)
  // ==========================================================================

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Marriott Connect</Text>
      <Text style={styles.subtitle}>Connecting travelers...</Text>
      <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
      <StatusBar style="auto" />
    </View>
  );
}


// =============================================================================
// ROOT APP COMPONENT (with AuthProvider)
// =============================================================================

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
          <Toast config={toastConfig} />
        </ToastProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginBottom: 40,
    textAlign: 'center',
  },
});
