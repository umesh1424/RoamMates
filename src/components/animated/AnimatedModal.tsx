/**
 * AnimatedModal Component
 *
 * A modal with smooth animations:
 * - Slide up from bottom
 * - Fade background overlay
 * - Gesture to dismiss
 * - Smooth transitions
 */

import React, { useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  View,
  TouchableWithoutFeedback,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 100;

interface AnimatedModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  dismissable?: boolean;
  enableGestureDismiss?: boolean;
  enableHaptics?: boolean;
  animationType?: 'slide' | 'fade';
}

export default function AnimatedModal({
  visible,
  onClose,
  children,
  dismissable = true,
  enableGestureDismiss = true,
  enableHaptics = true,
  animationType = 'slide',
}: AnimatedModalProps) {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const context = useSharedValue({ startY: 0 });

  useEffect(() => {
    if (visible) {
      // Opening animation
      if (animationType === 'slide') {
        translateY.value = withSpring(0, {
          damping: 30,
          stiffness: 300,
        });
      }
      opacity.value = withTiming(1, { duration: 300 });

      if (enableHaptics) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } else {
      // Closing animation
      if (animationType === 'slide') {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 300 });
      }
      opacity.value = withTiming(0, { duration: 300 });
    }
  }, [visible, animationType, enableHaptics]);

  const modalAnimatedStyle = useAnimatedStyle(() => {
    if (animationType === 'slide') {
      return {
        transform: [{ translateY: translateY.value }],
      };
    }
    return {
      opacity: opacity.value,
    };
  });

  const overlayAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  const handleClose = () => {
    if (dismissable) {
      if (enableHaptics) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onClose();
    }
  };

  // Pan gesture for swipe to dismiss
  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = { startY: translateY.value };
    })
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = context.value.startY + event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > DISMISS_THRESHOLD && dismissable) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 300 });
        opacity.value = withTiming(0, { duration: 300 }, () => {
          runOnJS(handleClose)();
        });
      } else {
        translateY.value = withSpring(0, {
          damping: 30,
          stiffness: 300,
        });
      }
    });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Overlay */}
        <TouchableWithoutFeedback onPress={handleClose}>
          <Animated.View style={[styles.overlay, overlayAnimatedStyle]} />
        </TouchableWithoutFeedback>

        {/* Modal Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <GestureDetector gesture={enableGestureDismiss ? panGesture : Gesture.Pan()}>
            <Animated.View style={[styles.modal, modalAnimatedStyle]}>
              {/* Drag Handle */}
              {enableGestureDismiss && (
                <View style={styles.dragHandle} />
              )}

              {children}
            </Animated.View>
          </GestureDetector>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: SCREEN_HEIGHT * 0.9,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
});
