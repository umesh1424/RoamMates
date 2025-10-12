/**
 * useRealtimePlan Hook
 *
 * Subscribe to a specific plan/event and its attendees
 * - Real-time updates to RSVP changes
 * - Update capacity display
 * - Show who's going in real-time
 */

import { useState, useEffect } from 'react';
import {
  doc,
  collection,
  query,
  where,
  onSnapshot,
  DocumentSnapshot,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../lib/firebase/config';

export interface PlanAttendee {
  id: string;
  userId: string;
  userName: string;
  userProfileImage?: string;
  status: 'going' | 'interested' | 'not_going';
  rsvpedAt: Date;
}

export interface Plan {
  id: string;
  title: string;
  description: string;
  hostId: string;
  hostName: string;
  venue: {
    name: string;
    address?: string;
    placeId?: string;
  };
  startTime: Date;
  endTime: Date;
  capacity?: number;
  attendeeCount: number;
  interestedCount: number;
  visibility: 'public' | 'friends' | 'private';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface UseRealtimePlanResult {
  plan: Plan | null;
  attendees: PlanAttendee[];
  goingCount: number;
  interestedCount: number;
  isFull: boolean;
  loading: boolean;
  error: Error | null;
}

export function useRealtimePlan(planId: string | null): UseRealtimePlanResult {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [attendees, setAttendees] = useState<PlanAttendee[]>([]);
  const [goingCount, setGoingCount] = useState(0);
  const [interestedCount, setInterestedCount] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!planId) {
      setPlan(null);
      setAttendees([]);
      setGoingCount(0);
      setInterestedCount(0);
      setIsFull(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Subscribe to plan document
    const planRef = doc(db, 'events', planId);
    const unsubscribePlan = onSnapshot(
      planRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (!snapshot.exists()) {
          setPlan(null);
          setLoading(false);
          return;
        }

        const data = snapshot.data();
        const planData: Plan = {
          id: snapshot.id,
          title: data.title,
          description: data.description,
          hostId: data.hostId,
          hostName: data.hostName,
          venue: data.venue || { name: 'TBD' },
          startTime: data.startTime?.toDate() || new Date(),
          endTime: data.endTime?.toDate() || new Date(),
          capacity: data.capacity,
          attendeeCount: data.attendeeCount || 0,
          interestedCount: data.interestedCount || 0,
          visibility: data.visibility || 'public',
          tags: data.tags || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        };

        setPlan(planData);

        // Check if full
        if (planData.capacity) {
          setIsFull(planData.attendeeCount >= planData.capacity);
        } else {
          setIsFull(false);
        }

        setLoading(false);
      },
      (err) => {
        console.error('Error listening to plan:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    // Subscribe to attendees
    const attendeesQuery = query(
      collection(db, 'event_attendees'),
      where('eventId', '==', planId)
    );

    const unsubscribeAttendees = onSnapshot(
      attendeesQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const attendeeList: PlanAttendee[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            userId: data.userId,
            userName: data.userName,
            userProfileImage: data.userProfileImage,
            status: data.status || 'going',
            rsvpedAt: data.rsvpedAt?.toDate() || new Date(),
          };
        });

        setAttendees(attendeeList);

        // Count going and interested
        const going = attendeeList.filter((a) => a.status === 'going').length;
        const interested = attendeeList.filter((a) => a.status === 'interested').length;

        setGoingCount(going);
        setInterestedCount(interested);
      },
      (err) => {
        console.error('Error listening to attendees:', err);
      }
    );

    // Cleanup subscriptions on unmount
    return () => {
      unsubscribePlan();
      unsubscribeAttendees();
    };
  }, [planId]);

  return {
    plan,
    attendees,
    goingCount,
    interestedCount,
    isFull,
    loading,
    error,
  };
}
