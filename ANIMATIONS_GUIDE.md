# Animation Guide

Complete guide to using animations in the Marriott Voyage app.

## Table of Contents

- [Animated Components](#animated-components)
- [Toast Notifications](#toast-notifications)
- [Micro-Interactions](#micro-interactions)
- [Navigation Transitions](#navigation-transitions)
- [Best Practices](#best-practices)

---

## Animated Components

### AnimatedCard

A card component with smooth scale, fade, and slide animations.

**Usage:**

```tsx
import { AnimatedCard } from '@/components/animated';

<AnimatedCard
  onPress={() => console.log('Card pressed')}
  delay={100} // Stagger delay for lists
>
  <Text>Card content</Text>
</AnimatedCard>
```

**Props:**
- `onPress?: () => void` - Optional press handler
- `style?: ViewStyle` - Custom styles
- `disabled?: boolean` - Disable interactions
- `enableHaptics?: boolean` - Enable haptic feedback (default: true)
- `delay?: number` - Entrance animation delay in ms

**Features:**
- Scale animation on press (spring physics)
- Fade in on mount
- Slide in from bottom
- Haptic feedback on press

---

### AnimatedButton

A button with press animations, loading states, and haptic feedback.

**Usage:**

```tsx
import { AnimatedButton } from '@/components/animated';

<AnimatedButton
  title="Book Now"
  onPress={handleBooking}
  variant="primary"
  size="medium"
  loading={isLoading}
/>
```

**Props:**
- `title: string` - Button text
- `onPress: () => void` - Press handler
- `variant?: 'primary' | 'secondary' | 'outline' | 'ghost'` - Style variant
- `size?: 'small' | 'medium' | 'large'` - Button size
- `disabled?: boolean` - Disable button
- `loading?: boolean` - Show loading spinner
- `enableHaptics?: boolean` - Enable haptic feedback

**Variants:**
- **primary**: Purple background, white text
- **secondary**: Light purple background, dark purple text
- **outline**: Transparent with purple border
- **ghost**: Transparent with purple text

---

### AnimatedList

A FlatList wrapper with stagger animations for items.

**Usage:**

```tsx
import { AnimatedList } from '@/components/animated';

<AnimatedList
  data={items}
  renderItem={(item, index) => (
    <View>
      <Text>{item.name}</Text>
    </View>
  )}
  staggerDelay={50}
  keyExtractor={(item) => item.id}
/>
```

**Props:**
- All FlatList props except `renderItem`
- `renderItem: (item: T, index: number) => ReactNode` - Custom render function
- `staggerDelay?: number` - Delay between item animations (default: 50ms)

**Features:**
- Automatic stagger animation for items
- Fade in + slide up effect
- Optimized FlatList performance

---

### AnimatedModal

A modal with smooth slide-up animation and gesture dismiss.

**Usage:**

```tsx
import { AnimatedModal } from '@/components/animated';

<AnimatedModal
  visible={isVisible}
  onClose={() => setIsVisible(false)}
  enableGestureDismiss={true}
>
  <Text>Modal content</Text>
</AnimatedModal>
```

**Props:**
- `visible: boolean` - Show/hide modal
- `onClose: () => void` - Close handler
- `dismissable?: boolean` - Allow backdrop dismiss (default: true)
- `enableGestureDismiss?: boolean` - Allow swipe to dismiss (default: true)
- `enableHaptics?: boolean` - Enable haptic feedback
- `animationType?: 'slide' | 'fade'` - Animation type

**Features:**
- Slide up from bottom with spring animation
- Fade background overlay
- Swipe down to dismiss
- Drag handle indicator
- Keyboard aware

---

### AnimatedPressable

A generic pressable with scale animation.

**Usage:**

```tsx
import { AnimatedPressable } from '@/components/animated';

<AnimatedPressable
  onPress={handlePress}
  scaleValue={0.95}
>
  <View>
    <Text>Press me</Text>
  </View>
</AnimatedPressable>
```

**Props:**
- All Pressable props
- `scaleValue?: number` - Scale down value (default: 0.95)
- `enableHaptics?: boolean` - Enable haptic feedback

---

### SuccessAnimation

Full-screen success animation with checkmark.

**Usage:**

```tsx
import { SuccessAnimation } from '@/components/animated';

<SuccessAnimation
  visible={showSuccess}
  onComplete={() => setShowSuccess(false)}
  icon="✓"
  message="Booking Confirmed!"
/>
```

**Props:**
- `visible: boolean` - Show/hide animation
- `onComplete?: () => void` - Called after animation completes
- `icon?: string` - Success icon (default: '✓')
- `message?: string` - Optional message below icon

**Features:**
- Scale and pulse animation
- Auto-hide after 2 seconds
- Success haptic feedback
- Semi-transparent overlay

---

### LoadingSpinner

Animated loading spinner.

**Usage:**

```tsx
import { LoadingSpinner } from '@/components/animated';

<LoadingSpinner size={40} color="#B084CC" />
```

**Props:**
- `size?: number` - Spinner diameter (default: 40)
- `color?: string` - Spinner color (default: '#B084CC')

---

## Toast Notifications

### Using Toast Helper Functions

```tsx
import {
  showSuccessToast,
  showErrorToast,
  showInfoToast,
  QuickToasts
} from '@/lib/toast';

// Success toast
showSuccessToast({
  title: 'Success!',
  message: 'Your booking has been confirmed',
  duration: 3000,
  enableHaptics: true,
});

// Error toast
showErrorToast({
  title: 'Error',
  message: 'Something went wrong',
  duration: 4000,
});

// Info toast
showInfoToast({
  title: 'Info',
  message: 'Check your email for details',
});

// Quick toasts
QuickToasts.bookingConfirmed();
QuickToasts.friendRequestSent();
QuickToasts.messageSent();
```

### Quick Toast Methods

All available quick toasts:
- `friendRequestSent()`
- `friendRequestAccepted()`
- `bookingConfirmed()`
- `messageSent()`
- `planCreated()`
- `planJoined()`
- `profileUpdated()`
- `locationShared()`
- `networkError()`
- `unexpectedError()`
- `permissionDenied(permission: string)`

### Custom Toast with Action

```tsx
import { showCustomToast } from '@/lib/toast';

showCustomToast({
  title: 'New Match!',
  message: 'You have 3 new traveler matches',
  icon: '🎉',
  action: () => navigation.navigate('Matches'),
  actionText: 'View',
  duration: 5000,
});
```

---

## Micro-Interactions

### Haptic Feedback

```tsx
import { ActionHaptics } from '@/lib/interactions/microInteractions';

// Action-specific haptics
ActionHaptics.bookingConfirmed();
ActionHaptics.friendRequestSent();
ActionHaptics.messageSent();
ActionHaptics.like();
ActionHaptics.badgeEarned();

// Generic haptics
import {
  buttonPress,
  successFeedback,
  errorFeedback,
  selectionFeedback,
  heavyImpact,
} from '@/lib/interactions/microInteractions';

buttonPress(); // Light impact
successFeedback(); // Success notification
errorFeedback(); // Error notification
selectionFeedback(); // Selection change
heavyImpact(); // Heavy impact
```

### Haptic Settings

```tsx
import {
  setHapticSettings,
  getHapticSettings,
  triggerHaptic,
} from '@/lib/interactions/microInteractions';

// Update settings
setHapticSettings({
  enabled: true,
  intensity: 'medium', // 'light' | 'medium' | 'heavy'
});

// Get current settings
const settings = getHapticSettings();

// Trigger with settings
triggerHaptic('impact'); // Uses global intensity setting
```

---

## Navigation Transitions

### Using Screen Transitions

```tsx
import {
  defaultScreenOptions,
  modalScreenOptions,
  fadeScreenOptions,
  detailScreenOptions,
} from '@/navigation/transitions';

// In your navigator
<Stack.Navigator screenOptions={defaultScreenOptions}>
  <Stack.Screen name="Home" component={HomeScreen} />

  {/* Modal screen */}
  <Stack.Screen
    name="CreatePost"
    component={CreatePostScreen}
    options={modalScreenOptions}
  />

  {/* Detail screen with scale */}
  <Stack.Screen
    name="PlanDetails"
    component={PlanDetailsScreen}
    options={detailScreenOptions}
  />

  {/* Fade transition */}
  <Stack.Screen
    name="Settings"
    component={SettingsScreen}
    options={fadeScreenOptions}
  />
</Stack.Navigator>
```

### Available Transitions

- **defaultScreenOptions**: Slide from right (default)
- **modalScreenOptions**: Slide up from bottom (modal presentation)
- **fadeScreenOptions**: Fade in/out
- **detailScreenOptions**: Scale transition for detail views
- **slideFromRightTransition**: Slide from right with spring
- **modalTransition**: Modal slide from bottom
- **scaleTransition**: Scale up animation
- **revealFromBottomTransition**: Push up from bottom

---

## Best Practices

### 1. Performance

- Use `AnimatedList` instead of manually animating FlatList items
- Limit stagger delays to 30-50ms for large lists
- Use `enableHaptics={false}` for frequently triggered interactions
- Avoid nesting multiple animated components

### 2. Haptic Feedback

- Use light haptics for subtle interactions (button presses)
- Use medium haptics for important actions (confirmations)
- Use heavy haptics sparingly for critical success moments
- Disable haptics in settings for user preference

### 3. Toast Notifications

- Keep messages short and clear (under 60 characters)
- Use appropriate toast type (success/error/info)
- Don't show multiple toasts simultaneously
- Use quick toast methods for common actions

### 4. Animations

- Keep entrance animations under 400ms
- Use spring animations for natural feel
- Add stagger delays for list items (50-100ms)
- Provide haptic feedback for important animations

### 5. Navigation Transitions

- Use modal transitions for create/compose screens
- Use fade transitions for settings and profiles
- Use default slide for navigation hierarchy
- Use scale for detail/zoom views

---

## Examples

### Animated Card List

```tsx
import { AnimatedList, AnimatedCard } from '@/components/animated';

<AnimatedList
  data={events}
  renderItem={(event, index) => (
    <AnimatedCard
      onPress={() => navigateToEvent(event.id)}
      delay={index * 50}
    >
      <Text>{event.title}</Text>
      <Text>{event.date}</Text>
    </AnimatedCard>
  )}
  staggerDelay={50}
  keyExtractor={(item) => item.id}
/>
```

### Button with Success Animation

```tsx
const [showSuccess, setShowSuccess] = useState(false);

<AnimatedButton
  title="Confirm Booking"
  onPress={async () => {
    await confirmBooking();
    setShowSuccess(true);
    QuickToasts.bookingConfirmed();
  }}
  loading={isLoading}
/>

<SuccessAnimation
  visible={showSuccess}
  onComplete={() => {
    setShowSuccess(false);
    navigation.navigate('Bookings');
  }}
  message="Booking Confirmed!"
/>
```

### Modal with Form

```tsx
<AnimatedModal
  visible={showModal}
  onClose={() => setShowModal(false)}
>
  <Text style={styles.modalTitle}>Create Plan</Text>
  <TextInput placeholder="Plan title" />
  <TextInput placeholder="Description" />

  <AnimatedButton
    title="Create"
    onPress={handleCreatePlan}
    loading={isCreating}
  />
</AnimatedModal>
```

---

## Troubleshooting

### Animations not working

1. Ensure babel.config.js has the reanimated plugin:
```js
plugins: [
  // ... other plugins
  'react-native-reanimated/plugin', // Must be last
],
```

2. Clear Metro cache:
```bash
npx expo start --clear
```

### Haptics not working

1. Check device support (iOS/Android only)
2. Verify expo-haptics is installed
3. Check user hasn't disabled haptics in device settings

### Toast not appearing

1. Ensure Toast component is added to App.tsx:
```tsx
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/lib/toast/toastConfig';

<Toast config={toastConfig} />
```

2. Check z-index if modal is blocking toast

---

## Resources

- [React Native Reanimated Docs](https://docs.swmansion.com/react-native-reanimated/)
- [React Native Gesture Handler Docs](https://docs.swmansion.com/react-native-gesture-handler/)
- [Expo Haptics Docs](https://docs.expo.dev/versions/latest/sdk/haptics/)
- [React Native Toast Message Docs](https://github.com/calintamas/react-native-toast-message)
