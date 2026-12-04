import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from './config';

export function subscribeToGoingPlans(
  userId: string,
  onChange: (planIds: Set<string>) => void,
  onError: (error: Error) => void
) {
  const userRsvps = query(collection(db, 'plan_rsvps'), where('userId', '==', userId));
  return onSnapshot(userRsvps, snapshot => {
    const planIds = snapshot.docs
      .map(record => record.data())
      .filter(record => record.status === 'going')
      .map(record => record.planId as string);
    onChange(new Set(planIds));
  }, onError);
}

export async function setGoing(planId: string, userId: string, going: boolean, userName: string) {
  const rsvp = doc(db, 'plan_rsvps', 'rsvp_' + planId + '_' + userId);
  if (going) {
    await setDoc(rsvp, { planId, userId, userName, status: 'going', createdAt: serverTimestamp() });
  } else {
    await deleteDoc(rsvp);
  }
}
