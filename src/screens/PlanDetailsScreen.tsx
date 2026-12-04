import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { doc, DocumentData, onSnapshot } from 'firebase/firestore';
import Button from '../components/Button';
import { COLORS } from '../constants/theme';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { db } from '../lib/firebase/config';
import { setGoing, subscribeToGoingPlans } from '../lib/firebase/rsvps';

type DetailsProps = {
  route: { params: { planId: string } | { eventId: string } };
};

export default function PlanDetailsScreen({ route }: DetailsProps) {
  const { user } = useAuth();
  const { showError } = useToast();
  const isEvent = 'eventId' in route.params;
  const collectionName = isEvent ? 'events' : 'plans';
  const id = 'eventId' in route.params ? route.params.eventId : route.params.planId;
  const [details, setDetails] = useState<DocumentData | null>();
  const [goingPlans, setGoingPlans] = useState<Set<string>>();
  const [saving, setSaving] = useState(false);
  const [rsvpError, setRsvpError] = useState(false);

  useEffect(() => {
    setDetails(undefined);
    return onSnapshot(doc(db, collectionName, id), snapshot => {
      setDetails(snapshot.data() ?? null);
    }, () => setDetails(null));
  }, [collectionName, id]);

  useEffect(() => {
    setGoingPlans(undefined);
    setRsvpError(false);
    if (!user) return;
    return subscribeToGoingPlans(user.uid, setGoingPlans, () => setRsvpError(true));
  }, [user]);

  if (!details) {
    return (
      <View style={[styles.container, styles.content]}>
        <Text style={styles.subtitle}>
          {details === undefined ? 'Loading details…' : 'This activity is unavailable.'}
        </Text>
      </View>
    );
  }

  const going = goingPlans?.has(id) ?? false;
  const startTime = details.startTime?.toDate();
  const location = details.venueName || details.venue?.name || details.location;

  const handleRsvp = async () => {
    if (!user || !goingPlans || saving) return;
    setSaving(true);
    try {
      await setGoing(id, user.uid, !going, user.displayName || 'Traveler');
    } catch {
      showError('Could not update your RSVP');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{details.title}</Text>
        {location && <Text style={styles.subtitle}>{location}</Text>}
        {startTime && <Text style={styles.subtitle}>{startTime.toLocaleString()}</Text>}
        {details.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this activity</Text>
            <Text style={styles.sectionText}>{details.description}</Text>
          </View>
        )}
        {rsvpError && <Text style={styles.subtitle}>Could not load your RSVP.</Text>}
        <Button
          title={going ? 'Cancel RSVP' : 'RSVP'}
          onPress={handleRsvp}
          disabled={!goingPlans || !user}
          loading={saving}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
