/**
 * Firestore Query Optimization Helpers
 *
 * Optimize Firestore queries for better performance
 * - Pagination
 * - Batch reads
 * - Query limits
 * - Composite indexes
 * - Avoid N+1 queries
 */

import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getDoc,
  doc,
  QueryConstraint,
  DocumentSnapshot,
  Query,
  CollectionReference,
} from 'firebase/firestore';
import { db } from './firebase/config';
import { UserProfileCache, PlanCache } from './cache';

/**
 * Paginated query helper
 */
export interface PaginationOptions {
  pageSize: number;
  lastDoc?: DocumentSnapshot;
}

export interface PaginatedResult<T> {
  items: T[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

export async function paginatedQuery<T>(
  collectionRef: CollectionReference,
  constraints: QueryConstraint[],
  options: PaginationOptions
): Promise<PaginatedResult<T>> {
  const { pageSize, lastDoc } = options;

  // Build query
  let q: Query = query(
    collectionRef,
    ...constraints,
    limit(pageSize + 1) // Fetch one extra to check if there's more
  );

  // Add pagination if lastDoc provided
  if (lastDoc) {
    q = query(q, startAfter(lastDoc));
  }

  // Execute query
  const snapshot = await getDocs(q);

  // Check if there are more results
  const hasMore = snapshot.docs.length > pageSize;
  const docs = hasMore ? snapshot.docs.slice(0, pageSize) : snapshot.docs;

  const items = docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];

  return {
    items,
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

/**
 * Batch read multiple documents efficiently
 */
export async function batchRead<T>(
  collectionName: string,
  ids: string[]
): Promise<Map<string, T>> {
  if (ids.length === 0) {
    return new Map();
  }

  // Firestore has a limit of 10 for 'in' queries
  const BATCH_SIZE = 10;
  const result = new Map<string, T>();

  // Split into batches
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const batch = ids.slice(i, i + BATCH_SIZE);

    const q = query(
      collection(db, collectionName),
      where('__name__', 'in', batch)
    );

    const snapshot = await getDocs(q);
    snapshot.docs.forEach((doc) => {
      result.set(doc.id, {
        id: doc.id,
        ...doc.data(),
      } as T);
    });
  }

  return result;
}

/**
 * Fetch with cache to avoid repeated queries
 */
export async function fetchUserWithCache(userId: string): Promise<any> {
  return UserProfileCache.getOrFetch(userId, async () => {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('User not found');
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
    };
  });
}

/**
 * Fetch multiple users efficiently (avoids N+1 queries)
 */
export async function fetchUsersEfficiently(userIds: string[]): Promise<Map<string, any>> {
  const result = new Map<string, any>();

  // Check cache first
  const uncachedIds: string[] = [];

  userIds.forEach((id) => {
    const cached = UserProfileCache.get(id);
    if (cached) {
      result.set(id, cached);
    } else {
      uncachedIds.push(id);
    }
  });

  // Fetch uncached users in batch
  if (uncachedIds.length > 0) {
    const fetched = await batchRead<any>('users', uncachedIds);

    fetched.forEach((user, id) => {
      UserProfileCache.set(id, user);
      result.set(id, user);
    });
  }

  return result;
}

/**
 * Fetch plan with cache
 */
export async function fetchPlanWithCache(planId: string): Promise<any> {
  return PlanCache.getOrFetch(planId, async () => {
    const docRef = doc(db, 'events', planId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      throw new Error('Plan not found');
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
    };
  });
}

/**
 * Optimized feed query with pagination
 */
export async function fetchFeedPaginated(
  hotelId: string,
  pageSize: number = 20,
  lastDoc?: DocumentSnapshot
): Promise<PaginatedResult<any>> {
  return paginatedQuery(
    collection(db, 'posts'),
    [
      where('hotelId', '==', hotelId),
      orderBy('createdAt', 'desc'),
    ],
    { pageSize, lastDoc }
  );
}

/**
 * Optimized friends list query with pagination
 */
export async function fetchFriendsPaginated(
  userId: string,
  pageSize: number = 20,
  lastDoc?: DocumentSnapshot
): Promise<PaginatedResult<any>> {
  return paginatedQuery(
    collection(db, 'friendships'),
    [
      where('userIds', 'array-contains', userId),
      orderBy('createdAt', 'desc'),
    ],
    { pageSize, lastDoc }
  );
}

/**
 * Optimized messages query with pagination
 */
export async function fetchMessagesPaginated(
  chatId: string,
  pageSize: number = 50,
  lastDoc?: DocumentSnapshot
): Promise<PaginatedResult<any>> {
  return paginatedQuery(
    collection(db, 'messages'),
    [
      where('chatId', '==', chatId),
      orderBy('createdAt', 'desc'),
    ],
    { pageSize, lastDoc }
  );
}

/**
 * Query builder with automatic optimization
 */
export class OptimizedQueryBuilder {
  private collectionName: string;
  private constraints: QueryConstraint[] = [];
  private pageSize: number = 20;

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  where(field: string, operator: any, value: any): this {
    this.constraints.push(where(field, operator, value));
    return this;
  }

  orderBy(field: string, direction: 'asc' | 'desc' = 'desc'): this {
    this.constraints.push(orderBy(field, direction));
    return this;
  }

  limit(count: number): this {
    this.pageSize = count;
    return this;
  }

  async execute<T>(): Promise<T[]> {
    const q = query(
      collection(db, this.collectionName),
      ...this.constraints,
      limit(this.pageSize)
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as T[];
  }

  async executePaginated<T>(lastDoc?: DocumentSnapshot): Promise<PaginatedResult<T>> {
    return paginatedQuery<T>(
      collection(db, this.collectionName),
      this.constraints,
      { pageSize: this.pageSize, lastDoc }
    );
  }
}

/**
 * Composite index requirements generator
 * This helps identify what indexes you need to create in Firestore
 */
export function generateIndexRequirements(
  collectionName: string,
  whereFields: string[],
  orderByFields: string[]
): string {
  const fields = [...whereFields, ...orderByFields].join(', ');
  return `
Composite Index Required:
Collection: ${collectionName}
Fields: ${fields}

Add this index in Firebase Console:
https://console.firebase.google.com/project/_/firestore/indexes
  `.trim();
}

/**
 * Performance monitoring for queries
 */
export async function monitoredQuery<T>(
  queryName: string,
  queryFn: () => Promise<T>
): Promise<T> {
  const startTime = performance.now();

  try {
    const result = await queryFn();
    const duration = performance.now() - startTime;

    // Log slow queries
    if (duration > 1000) {
      console.warn(`Slow query detected: ${queryName} took ${duration}ms`);
    }

    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    console.error(`Query failed: ${queryName} after ${duration}ms`, error);
    throw error;
  }
}
