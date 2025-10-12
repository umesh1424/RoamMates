import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { FriendRequestsScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../contexts/ToastContext';
import FriendRequestCard from '../components/FriendRequestCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  subscribeFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  cancelFriendRequest,
  FriendRequest,
} from '../lib/firebase/friends';

const Tab = createMaterialTopTabNavigator();

// =============================================================================
// RECEIVED REQUESTS TAB
// =============================================================================

function ReceivedRequestsTab() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingRequests, setProcessingRequests] = useState<Set<string>>(new Set());

  // Subscribe to received requests
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeFriendRequests(
      user.uid,
      'received',
      (updatedRequests) => {
        setRequests(updatedRequests);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error in friend requests listener:', error);
        showError('Failed to load friend requests');
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [user, showError]);

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // The real-time listener will update the data
  }, []);

  // Accept request
  const handleAccept = useCallback(
    async (requestId: string) => {
      try {
        setProcessingRequests((prev) => new Set(prev).add(requestId));
        await acceptFriendRequest(requestId);
        showSuccess('Friend request accepted!');
      } catch (error: any) {
        console.error('Error accepting request:', error);
        showError(error.message || 'Failed to accept friend request');
      } finally {
        setProcessingRequests((prev) => {
          const next = new Set(prev);
          next.delete(requestId);
          return next;
        });
      }
    },
    [showSuccess, showError]
  );

  // Reject request
  const handleReject = useCallback(
    async (requestId: string) => {
      try {
        setProcessingRequests((prev) => new Set(prev).add(requestId));
        await rejectFriendRequest(requestId);
        showSuccess('Friend request rejected');
      } catch (error: any) {
        console.error('Error rejecting request:', error);
        showError('Failed to reject friend request');
      } finally {
        setProcessingRequests((prev) => {
          const next = new Set(prev);
          next.delete(requestId);
          return next;
        });
      }
    },
    [showSuccess, showError]
  );

  // Render request card
  const renderRequestCard = useCallback(
    ({ item }: { item: FriendRequest }) => {
      if (!item.fromUser) return null;

      const isProcessing = processingRequests.has(item.id);

      return (
        <FriendRequestCard
          variant="received"
          user={item.fromUser}
          createdAt={item.createdAt}
          onAccept={() => handleAccept(item.id)}
          onReject={() => handleReject(item.id)}
          accepting={isProcessing}
          rejecting={isProcessing}
        />
      );
    },
    [handleAccept, handleReject, processingRequests]
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading requests..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        renderItem={renderRequestCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          requests.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={
          <EmptyState
            icon="📬"
            title="No Friend Requests"
            description="You don't have any pending friend requests"
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />
    </View>
  );
}

// =============================================================================
// SENT REQUESTS TAB
// =============================================================================

function SentRequestsTab() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelingRequests, setCancelingRequests] = useState<Set<string>>(new Set());

  // Subscribe to sent requests
  useEffect(() => {
    if (!user) return;

    const unsubscribe = subscribeFriendRequests(
      user.uid,
      'sent',
      (updatedRequests) => {
        setRequests(updatedRequests);
        setLoading(false);
        setRefreshing(false);
      },
      (error) => {
        console.error('Error in friend requests listener:', error);
        showError('Failed to load sent requests');
        setLoading(false);
        setRefreshing(false);
      }
    );

    return () => unsubscribe();
  }, [user, showError]);

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    // The real-time listener will update the data
  }, []);

  // Cancel request
  const handleCancel = useCallback(
    async (requestId: string) => {
      try {
        setCancelingRequests((prev) => new Set(prev).add(requestId));
        await cancelFriendRequest(requestId);
        showSuccess('Friend request canceled');
      } catch (error: any) {
        console.error('Error canceling request:', error);
        showError('Failed to cancel friend request');
      } finally {
        setCancelingRequests((prev) => {
          const next = new Set(prev);
          next.delete(requestId);
          return next;
        });
      }
    },
    [showSuccess, showError]
  );

  // Render request card
  const renderRequestCard = useCallback(
    ({ item }: { item: FriendRequest }) => {
      if (!item.toUser) return null;

      const isCanceling = cancelingRequests.has(item.id);

      return (
        <FriendRequestCard
          variant="sent"
          user={item.toUser}
          createdAt={item.createdAt}
          onCancel={() => handleCancel(item.id)}
          canceling={isCanceling}
        />
      );
    },
    [handleCancel, cancelingRequests]
  );

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading sent requests..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        renderItem={renderRequestCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          requests.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={
          <EmptyState
            icon="📤"
            title="No Sent Requests"
            description="You haven't sent any friend requests"
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />
    </View>
  );
}

// =============================================================================
// MAIN SCREEN WITH TAB NAVIGATOR
// =============================================================================

export default function FriendRequestsScreen({}: FriendRequestsScreenProps) {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarIndicatorStyle: {
          backgroundColor: COLORS.primary,
          height: 3,
        },
        tabBarLabelStyle: {
          fontWeight: '600',
          fontSize: 14,
          textTransform: 'none',
        },
        tabBarStyle: {
          backgroundColor: COLORS.white,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
      }}
    >
      <Tab.Screen
        name="Received"
        component={ReceivedRequestsTab}
        options={{ tabBarLabel: 'Received' }}
      />
      <Tab.Screen
        name="Sent"
        component={SentRequestsTab}
        options={{ tabBarLabel: 'Sent' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
  },
});
