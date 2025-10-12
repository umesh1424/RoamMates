import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
} from 'react-native';
import { AddFriendsScreenProps } from '../lib/types/navigation';
import { COLORS } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../contexts/ToastContext';
import Input from '../components/Input';
import UserCard from '../components/UserCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  searchUsers,
  sendFriendRequest,
  PublicUserProfile,
} from '../lib/firebase/friends';

export default function AddFriendsScreen({}: AddFriendsScreenProps) {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PublicUserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sendingRequests, setSendingRequests] = useState<Set<string>>(new Set());

  // Debounce timer ref
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  // Search users with debounce
  const performSearch = useCallback(
    async (query: string) => {
      if (!user) return;

      if (!query || query.trim().length < 2) {
        setSearchResults([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const results = await searchUsers(query, user.uid);
        setSearchResults(results);
      } catch (error: any) {
        console.error('Search error:', error);
        showError(error.message || 'Failed to search users');
      } finally {
        setLoading(false);
      }
    },
    [user, showError]
  );

  // Handle search input change with debounce
  const handleSearchChange = useCallback(
    (text: string) => {
      setSearchQuery(text);

      // Clear existing timer
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      // Show loading immediately if there's text
      if (text.trim().length >= 2) {
        setLoading(true);
      }

      // Set new timer for 300ms
      const timer = setTimeout(() => {
        performSearch(text);
      }, 300);

      setDebounceTimer(timer);
    },
    [debounceTimer, performSearch]
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  // Send friend request
  const handleAddFriend = useCallback(
    async (userId: string) => {
      if (!user) return;

      try {
        // Add to loading set
        setSendingRequests((prev) => new Set(prev).add(userId));

        await sendFriendRequest(user.uid, userId);

        // Remove from search results
        setSearchResults((prev) => prev.filter((u) => u.id !== userId));

        // Show success message
        showSuccess('Friend request sent!');
      } catch (error: any) {
        console.error('Error sending friend request:', error);
        showError(error.message || 'Failed to send friend request');
      } finally {
        // Remove from loading set
        setSendingRequests((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    },
    [user, showSuccess, showError]
  );

  // Pull to refresh
  const handleRefresh = useCallback(async () => {
    if (searchQuery.trim().length >= 2) {
      setRefreshing(true);
      await performSearch(searchQuery);
      setRefreshing(false);
    }
  }, [searchQuery, performSearch]);

  // Render user card
  const renderUserCard = useCallback(
    ({ item }: { item: PublicUserProfile }) => (
      <UserCard
        user={item}
        variant="search"
        onAddFriend={() => handleAddFriend(item.id)}
        addingFriend={sendingRequests.has(item.id)}
      />
    ),
    [handleAddFriend, sendingRequests]
  );

  // Get empty state
  const renderEmptyState = () => {
    if (loading) {
      return null;
    }

    if (!searchQuery || searchQuery.trim().length < 2) {
      return (
        <EmptyState
          icon="🔍"
          title="Search for Friends"
          description="Enter at least 2 characters to search for users"
        />
      );
    }

    if (searchResults.length === 0) {
      return (
        <EmptyState
          icon="😕"
          title="No Users Found"
          description={`No results for "${searchQuery}"`}
        />
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Input
          placeholder="Search by name..."
          value={searchQuery}
          onChangeText={handleSearchChange}
          leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
          containerStyle={styles.searchInput}
        />
      </View>

      {/* Results List */}
      <FlatList
        data={searchResults}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          searchResults.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
      />

      {/* Loading Overlay */}
      {loading && searchResults.length === 0 && (
        <View style={styles.loadingOverlay}>
          <LoadingSpinner text="Searching..." />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInput: {
    marginBottom: 0,
  },
  searchIcon: {
    fontSize: 18,
  },
  listContent: {
    padding: 16,
  },
  emptyListContent: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
