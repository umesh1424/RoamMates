import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { COLORS, SIZES } from '../../constants/theme';
import EventCard from '../../components/EventCard';
import { collection, query, where, getDocs, orderBy, Query, DocumentData } from 'firebase/firestore';
import { firestore } from '../../lib/firebase/config';
import { useAuth } from '../../hooks/useAuth';

type EventType = 'all' | 'hotel_hosted' | 'local_experience';

interface Event {
  id: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  location: string;
  price: number;
  capacity: number;
  currentRSVPs: number;
  vibes: string[];
  imageUrl?: string;
  type: 'hotel_hosted' | 'local_experience';
  host: {
    name: string;
    type: 'hotel_hosted' | 'local_experience';
  };
}

export default function EventsScreen() {
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState<EventType>('all');
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [selectedType, searchQuery, events]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const eventsRef = collection(firestore, 'events');
      const now = new Date();

      // Get user's current hotel from users_public collection
      let userHotelId = null;
      if (user?.uid) {
        try {
          const userDoc = await getDocs(query(collection(firestore, 'users_public'), where('__name__', '==', user.uid)));
          if (!userDoc.empty) {
            userHotelId = userDoc.docs[0].data().currentHotelId;
          }
        } catch (err) {
          console.log('Could not fetch user hotel:', err);
        }
      }

      // Query events from Firestore - filter by user's hotel if available
      let q: Query<DocumentData>;
      if (userHotelId) {
        q = query(
          eventsRef,
          where('hotelId', '==', userHotelId),
          orderBy('startTime', 'asc')
        );
      } else {
        // Fallback: show all events if user hotel not found
        q = query(
          eventsRef,
          orderBy('startTime', 'asc')
        );
      }

      const snapshot = await getDocs(q);
      const eventsData: Event[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        // Convert Firestore Timestamps to Dates
        eventsData.push({
          id: doc.id,
          ...data,
          type: data.type === 'local_experience' || data.type === 'partner'
            ? 'local_experience'
            : 'hotel_hosted',
          startTime: data.startTime?.toDate() || new Date(),
          endTime: data.endTime?.toDate() || new Date(),
        } as Event);
      });

      // Filter only upcoming events
      const upcomingEvents = eventsData.filter(event => event.startTime > now);

      setEvents(upcomingEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...events];

    // Filter by type
    if (selectedType !== 'all') {
      filtered = filtered.filter(event => event.type === selectedType);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(event => {
        // Check title
        const titleMatch = event.title?.toLowerCase().includes(query) || false;

        // Check description
        const descMatch = event.description?.toLowerCase().includes(query) || false;

        // Check location
        const locationMatch = event.location?.toLowerCase().includes(query) || false;

        // Check vibes
        const vibesMatch = event.vibes?.some(vibe =>
          vibe?.toLowerCase().includes(query)
        ) || false;

        // Check host name
        const hostMatch = event.host?.name?.toLowerCase().includes(query) || false;

        return titleMatch || descMatch || locationMatch || vibesMatch || hostMatch;
      });
    }

    setFilteredEvents(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const renderSegmentControl = () => (
    <View style={styles.segmentControl}>
      <TouchableOpacity
        style={[styles.segment, selectedType === 'all' && styles.segmentActive]}
        onPress={() => setSelectedType('all')}
      >
        <Text style={[styles.segmentText, selectedType === 'all' && styles.segmentTextActive]}>
          All
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.segment, selectedType === 'hotel_hosted' && styles.segmentActive]}
        onPress={() => setSelectedType('hotel_hosted')}
      >
        <Text style={[styles.segmentText, selectedType === 'hotel_hosted' && styles.segmentTextActive]}>
          Hotel-hosted
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.segment, selectedType === 'local_experience' && styles.segmentActive]}
        onPress={() => setSelectedType('local_experience')}
      >
        <Text style={[styles.segmentText, selectedType === 'local_experience' && styles.segmentTextActive]}>
          Local experiences
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search events, vibes, locations..."
          placeholderTextColor={COLORS.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Text style={styles.clearButton}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Segment Control */}
      {renderSegmentControl()}

      {/* Results Count */}
      <Text style={styles.resultsText}>
        {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} found
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🎉</Text>
      <Text style={styles.emptyTitle}>No events found</Text>
      <Text style={styles.emptyText}>
        {searchQuery
          ? 'Try adjusting your search or filters'
          : 'Check back soon for new events!'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading events...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredEvents}
        renderItem={({ item }) => <EventCard event={item} />}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  header: {
    paddingHorizontal: SIZES.padding,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  clearButton: {
    fontSize: 18,
    color: COLORS.textSecondary,
    padding: 4,
  },
  segmentControl: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  segmentActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  resultsText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
