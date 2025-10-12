/**
 * OptimizedFlatList Component
 *
 * Highly optimized FlatList with best practices:
 * - Proper keyExtractor
 * - windowSize optimization
 * - removeClippedSubviews
 * - Memoized render items
 * - getItemLayout when possible
 */

import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  FlatListProps,
  ViewToken,
  StyleSheet,
} from 'react-native';

interface OptimizedFlatListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactElement | null;
  itemHeight?: number; // If all items have same height
  keyExtractor?: (item: T, index: number) => string;
  onEndReachedThreshold?: number;
  windowSize?: number;
}

function OptimizedFlatListComponent<T>(
  {
    data,
    renderItem,
    itemHeight,
    keyExtractor,
    onEndReachedThreshold = 0.5,
    windowSize = 10,
    ...restProps
  }: OptimizedFlatListProps<T>,
  ref: React.Ref<FlatList<T>>
) {
  // Memoize the render item function
  const renderItemMemo = useCallback(
    ({ item, index }: { item: T; index: number }) => {
      return renderItem(item, index);
    },
    [renderItem]
  );

  // Memoize key extractor
  const keyExtractorMemo = useCallback(
    (item: T, index: number) => {
      if (keyExtractor) {
        return keyExtractor(item, index);
      }
      // Default: try to use id property or fall back to index
      return (item as any).id?.toString() || index.toString();
    },
    [keyExtractor]
  );

  // Optimize getItemLayout if item height is provided
  const getItemLayout = useMemo(() => {
    if (itemHeight) {
      return (_data: T[] | null | undefined, index: number) => ({
        length: itemHeight,
        offset: itemHeight * index,
        index,
      });
    }
    return undefined;
  }, [itemHeight]);

  // Track viewable items for analytics or lazy loading
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      // Can be used for tracking, lazy loading images, etc.
      // console.log('Viewable items:', viewableItems.length);
    },
    []
  );

  const viewabilityConfig = useMemo(
    () => ({
      itemVisiblePercentThreshold: 50,
      minimumViewTime: 100,
    }),
    []
  );

  return (
    <FlatList
      ref={ref}
      data={data}
      renderItem={renderItemMemo}
      keyExtractor={keyExtractorMemo}
      getItemLayout={getItemLayout}
      onViewableItemsChanged={onViewableItemsChanged}
      viewabilityConfig={viewabilityConfig}
      // Performance optimizations
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      initialNumToRender={10}
      windowSize={windowSize}
      onEndReachedThreshold={onEndReachedThreshold}
      // Prevent unnecessary re-renders
      extraData={data.length}
      {...restProps}
    />
  );
}

export const OptimizedFlatList = React.forwardRef(OptimizedFlatListComponent) as <T>(
  props: OptimizedFlatListProps<T> & { ref?: React.Ref<FlatList<T>> }
) => React.ReactElement;

// Memoized list item wrapper
interface MemoizedListItemProps {
  children: React.ReactNode;
}

export const MemoizedListItem = React.memo<MemoizedListItemProps>(
  ({ children }) => <>{children}</>,
  (prevProps, nextProps) => {
    // Custom comparison - only re-render if children actually changed
    return prevProps.children === nextProps.children;
  }
);

MemoizedListItem.displayName = 'MemoizedListItem';
