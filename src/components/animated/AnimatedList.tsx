/**
 * AnimatedList Component
 *
 * A FlatList wrapper with stagger animations:
 * - Slide in on appear
 * - Smooth add/remove animations
 * - Stagger delay between items
 */

import React from 'react';
import { FlatList, FlatListProps } from 'react-native';
import AnimatedListItem from './AnimatedListItem';

interface AnimatedListProps<T> extends Omit<FlatListProps<T>, 'renderItem'> {
  renderItem: (item: T, index: number) => React.ReactNode;
  staggerDelay?: number;
  itemHeight?: number;
}

export default function AnimatedList<T>({
  renderItem,
  staggerDelay = 50,
  itemHeight,
  ...flatListProps
}: AnimatedListProps<T>) {
  const renderAnimatedItem = ({ item, index }: { item: T; index: number }) => {
    return (
      <AnimatedListItem index={index} staggerDelay={staggerDelay}>
        {renderItem(item, index)}
      </AnimatedListItem>
    );
  };

  return (
    <FlatList
      {...flatListProps}
      renderItem={renderAnimatedItem}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      initialNumToRender={10}
      windowSize={10}
    />
  );
}
