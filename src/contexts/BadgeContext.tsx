import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { subscribePendingRequestsCount } from '../lib/firebase/friends';

interface BadgeContextValue {
  friendRequestsCount: number;
}

const BadgeContext = createContext<BadgeContextValue | undefined>(undefined);

interface BadgeProviderProps {
  children: ReactNode;
}

export function BadgeProvider({ children }: BadgeProviderProps) {
  const { user } = useAuth();
  const [friendRequestsCount, setFriendRequestsCount] = useState(0);

  // Subscribe to pending friend requests count
  useEffect(() => {
    if (!user) {
      setFriendRequestsCount(0);
      return;
    }

    const unsubscribe = subscribePendingRequestsCount(user.uid, (count) => {
      setFriendRequestsCount(count);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <BadgeContext.Provider value={{ friendRequestsCount }}>
      {children}
    </BadgeContext.Provider>
  );
}

export function useBadge() {
  const context = useContext(BadgeContext);
  if (context === undefined) {
    throw new Error('useBadge must be used within a BadgeProvider');
  }
  return context;
}
