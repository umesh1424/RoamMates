# Error Handling Guide

Comprehensive guide to error handling in Marriott Voyage.

---

## Overview

Robust error handling ensures:
- App doesn't crash during demo ✅
- Users see helpful error messages ✅
- Developers can debug issues ✅
- Errors are logged for tracking ✅

---

## Quick Reference

### Wrap Firebase Calls
```typescript
import { handleError, safeAsync } from '@/lib/errors/errorHandler';

// Option 1: Try-catch
try {
  await firebaseFunction();
} catch (error) {
  const appError = handleError(error);
  console.error(appError.userMessage); // User-friendly message
}

// Option 2: Safe async (returns tuple)
const [error, data] = await safeAsync(firebaseFunction());
if (error) {
  console.error(error.userMessage);
  return;
}
// Use data safely
```

### Validate Forms
```typescript
import { validateEmail, validatePassword } from '@/lib/validation/formValidation';

const emailResult = validateEmail(email);
if (!emailResult.isValid) {
  setErrors(emailResult.errors); // ["Please enter a valid email address"]
}
```

### Wrap Components in ErrorBoundary
```typescript
import ErrorBoundary from '@/components/errors/ErrorBoundary';

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

### Check Network State
```typescript
import { useIsOffline } from '@/contexts/NetworkContext';

const isOffline = useIsOffline();
if (isOffline) {
  // Show offline message
}
```

---

## 1. Error Handler Utilities

### Basic Usage

```typescript
import { handleError, logError } from '@/lib/errors/errorHandler';

async function loadData() {
  try {
    const data = await fetchFromFirebase();
    return data;
  } catch (error) {
    // Convert to AppError with user-friendly message
    const appError = handleError(error);

    // Log for debugging
    logError(appError, 'loadData');

    // Show to user
    alert(appError.userMessage);
  }
}
```

### Safe Async Pattern

```typescript
import { safeAsync } from '@/lib/errors/errorHandler';

async function createPost(postData) {
  const [error, result] = await safeAsync(
    firestore.collection('posts').add(postData)
  );

  if (error) {
    // Error is already logged
    showToast({ message: error.userMessage, type: 'error' });
    return null;
  }

  // Success - result is guaranteed to exist
  return result.id;
}
```

### Timeout Wrapper

```typescript
import { withTimeout } from '@/lib/errors/errorHandler';

// Timeout after 10 seconds
const data = await withTimeout(
  fetchSlowAPI(),
  10000
);
```

### Retry Logic

```typescript
import { retry } from '@/lib/errors/errorHandler';

// Retry up to 3 times with exponential backoff
const data = await retry(
  () => fetchFromAPI(),
  3, // max attempts
  1000 // initial delay (ms)
);
```

---

## 2. Error Boundary

### Setup

Wrap your app or specific screens:

```typescript
// App.tsx
import ErrorBoundary from '@/components/errors/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <NavigationContainer>
        {/* Your app */}
      </NavigationContainer>
    </ErrorBoundary>
  );
}
```

### Screen-Level Boundaries

```typescript
// Protect specific screens
function EventsScreen() {
  return (
    <ErrorBoundary>
      <EventsList />
    </ErrorBoundary>
  );
}
```

### Custom Fallback UI

```typescript
<ErrorBoundary
  fallback={
    <View style={styles.error}>
      <Text>Custom error message</Text>
    </View>
  }
>
  <MyComponent />
</ErrorBoundary>
```

### Error Callback

```typescript
<ErrorBoundary
  onError={(error, errorInfo) => {
    // Send to error tracking service
    console.log('Error caught:', error);
  }}
>
  <MyComponent />
</ErrorBoundary>
```

---

## 3. Form Validation

### Email Validation

```typescript
import { validateEmail } from '@/lib/validation/formValidation';

const [email, setEmail] = useState('');
const [emailError, setEmailError] = useState('');

const handleEmailChange = (value: string) => {
  setEmail(value);

  const result = validateEmail(value);
  if (!result.isValid) {
    setEmailError(result.errors[0]);
  } else {
    setEmailError('');
  }
};
```

### Password Validation

```typescript
import { validatePassword } from '@/lib/validation/formValidation';

const result = validatePassword(password);
if (!result.isValid) {
  // result.errors = ["Password must be at least 6 characters"]
}
```

### Multi-Field Validation

```typescript
import { validateForm } from '@/lib/validation/formValidation';

const { isValid, errors } = validateForm(
  {
    email: formData.email,
    password: formData.password,
    name: formData.name,
  },
  {
    email: validateEmail,
    password: validatePassword,
    name: (value) => validateName(value, 'Full Name'),
  }
);

if (!isValid) {
  // errors = {
  //   email: ["Please enter a valid email address"],
  //   password: ["Password must be at least 6 characters"]
  // }
  setFormErrors(errors);
}
```

### Custom Validation Rules

```typescript
import { validateWithRules, ValidationRule } from '@/lib/validation/formValidation';

const usernameRules: ValidationRule[] = [
  {
    test: (value) => value.length >= 3,
    message: 'Username must be at least 3 characters',
  },
  {
    test: (value) => /^[a-zA-Z0-9_]+$/.test(value),
    message: 'Username can only contain letters, numbers, and underscores',
  },
];

const result = validateWithRules(username, usernameRules);
```

### Available Validators

```typescript
// Email
validateEmail(email: string)

// Password
validatePassword(password: string)
validateStrongPassword(password: string)

// Phone
validatePhone(phone: string)

// Name
validateName(name: string, fieldName?: string)

// Age
validateAge(age: number | string, minAge?: number)

// Text length
validateTextLength(text: string, min: number, max: number, fieldName?: string)

// Bio
validateBio(bio: string) // 10-500 characters

// Status message
validateStatusMessage(status: string) // max 100 characters

// URL
validateURL(url: string)

// Required field
validateRequired(value: any, fieldName?: string)

// Array (multi-select)
validateArray(array: any[], minItems: number, maxItems: number, fieldName?: string)

// Vibes (3-6 required)
validateVibes(vibes: string[])
```

---

## 4. Network State Management

### Setup Provider

```typescript
// App.tsx
import { NetworkProvider } from '@/contexts/NetworkContext';

export default function App() {
  return (
    <NetworkProvider>
      {/* Your app */}
    </NetworkProvider>
  );
}
```

### Check Network Status

```typescript
import { useNetwork, useIsOffline, useIsOnline } from '@/contexts/NetworkContext';

function MyComponent() {
  const { isConnected, isInternetReachable, connectionType } = useNetwork();
  const isOffline = useIsOffline();
  const isOnline = useIsOnline();

  if (isOffline) {
    return <OfflineBanner />;
  }

  return <YourContent />;
}
```

### Conditional Actions

```typescript
const isOnline = useIsOnline();

const handleSubmit = () => {
  if (!isOnline) {
    alert('No internet connection. Please try again when online.');
    return;
  }

  // Proceed with network request
  submitData();
};
```

---

## 5. Firebase Error Handling

### Authentication Errors

```typescript
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { handleError } from '@/lib/errors/errorHandler';

async function login(email: string, password: string) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    const appError = handleError(error);

    // appError.userMessage will be:
    // - "Incorrect password. Please try again." (auth/wrong-password)
    // - "No account found with this email." (auth/user-not-found)
    // - "Please enter a valid email address." (auth/invalid-email)
    // etc.

    alert(appError.userMessage);
  }
}
```

### Firestore Errors

```typescript
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { handleError } from '@/lib/errors/errorHandler';

async function getUser(userId: string) {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    return userDoc.data();
  } catch (error) {
    const appError = handleError(error);

    // appError.userMessage will be:
    // - "You don't have permission to access this data." (permission-denied)
    // - "The requested data was not found." (not-found)
    // - "No internet connection..." (unavailable)
    // etc.

    console.error(appError.userMessage);
    return null;
  }
}
```

---

## 6. Common Error Patterns

### Loading Data Pattern

```typescript
import { useState, useEffect } from 'react';
import { safeAsync } from '@/lib/errors/errorHandler';

function useLoadData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    const [err, result] = await safeAsync(fetchDataFromAPI());

    if (err) {
      setError(err);
    } else {
      setData(result);
    }

    setLoading(false);
  };

  return { data, loading, error, reload: loadData };
}
```

### Form Submission Pattern

```typescript
import { useState } from 'react';
import { handleError } from '@/lib/errors/errorHandler';
import { validateForm } from '@/lib/validation/formValidation';

function useFormSubmit(submitFn) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (formData, validators) => {
    // Validate
    const validation = validateForm(formData, validators);
    if (!validation.isValid) {
      setError({ message: 'Please fix validation errors', fields: validation.errors });
      return false;
    }

    // Submit
    setSubmitting(true);
    setError(null);

    try {
      await submitFn(formData);
      return true;
    } catch (err) {
      const appError = handleError(err);
      setError({ message: appError.userMessage });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return { submit, submitting, error };
}
```

### Retry Pattern

```typescript
import { useState } from 'react';
import { retry, isRetryableError } from '@/lib/errors/errorHandler';

function useRetryableRequest(requestFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await retry(requestFn, 3, 1000);
      return result;
    } catch (err) {
      if (isRetryableError(err)) {
        setError('Request failed after multiple attempts. Please try again.');
      } else {
        const appError = handleError(err);
        setError(appError.userMessage);
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { execute, loading, error };
}
```

---

## 7. Error Logging

### Development Logging

```typescript
import { logError } from '@/lib/errors/errorHandler';

// Automatically logs to console in dev
logError(error, 'UserProfile');
```

### Production Logging (TODO)

```typescript
// In errorHandler.ts, add Sentry or other service:

import * as Sentry from '@sentry/react-native';

export function logError(error: AppError | Error, context?: string): void {
  // Console in dev
  if (__DEV__) {
    console.error(`[ERROR] [${context}]`, error);
  } else {
    // Send to Sentry in production
    Sentry.captureException(error, {
      tags: { context },
      extra: {
        userMessage: error instanceof AppError ? error.userMessage : undefined,
        type: error instanceof AppError ? error.type : undefined,
      },
    });
  }
}
```

---

## 8. Best Practices

### ✅ Do's

✅ **Always wrap Firebase calls in try-catch**
```typescript
try {
  await firebaseOperation();
} catch (error) {
  const appError = handleError(error);
  // Show user-friendly message
}
```

✅ **Validate all user input**
```typescript
const result = validateEmail(email);
if (!result.isValid) {
  showErrors(result.errors);
  return;
}
```

✅ **Check network state before network operations**
```typescript
if (useIsOffline()) {
  alert('No internet connection');
  return;
}
```

✅ **Use ErrorBoundary for components that might crash**
```typescript
<ErrorBoundary>
  <ComplexComponent />
</ErrorBoundary>
```

✅ **Provide loading and error states**
```typescript
if (loading) return <LoadingSpinner />;
if (error) return <ErrorMessage message={error} />;
return <Content data={data} />;
```

✅ **Log errors for debugging**
```typescript
logError(error, 'FeatureName');
```

### ❌ Don'ts

❌ **Don't show raw error messages to users**
```typescript
// Bad
alert(error.message); // "firestore/permission-denied"

// Good
const appError = handleError(error);
alert(appError.userMessage); // "You don't have permission..."
```

❌ **Don't ignore errors**
```typescript
// Bad
try {
  await operation();
} catch (error) {
  // Silent failure
}

// Good
try {
  await operation();
} catch (error) {
  logError(handleError(error));
  showToast({ message: 'Operation failed', type: 'error' });
}
```

❌ **Don't assume data exists**
```typescript
// Bad
const name = user.profile.name; // Crashes if user or profile is null

// Good
const name = user?.profile?.name ?? 'Unknown';
```

❌ **Don't forget to handle loading states**
```typescript
// Bad
return <View>{data.map(...)}</View>; // Crashes if data is null

// Good
if (loading) return <Loader />;
if (!data) return <EmptyState />;
return <View>{data.map(...)}</View>;
```

---

## 9. Error UI Components

### Use Existing State Components

```typescript
import {
  NetworkError,
  GenericError,
  FieldError,
  BannerError,
  InlineWarning,
} from '@/components/states';

// Full-screen error
if (error) {
  return <NetworkError onRetry={refetch} />;
}

// Form field error
<FieldError message="Email is required" visible={!!emailError} />

// Banner at top
<BannerError message="Failed to save" visible={showError} />

// Inline warning
<InlineWarning message="Profile incomplete" visible={!isComplete} />
```

---

## 10. Testing Error Handling

### Simulate Errors

```typescript
// In development, throw errors to test boundaries
if (__DEV__ && testErrorBoundary) {
  throw new Error('Test error boundary');
}
```

### Test Network Errors

```typescript
// Airplane mode or network throttling in simulator
// Should show offline banner
```

### Test Validation

```typescript
// Submit forms with invalid data
// Should show validation errors
```

---

## Quick Reference Card

```typescript
// 1. Wrap Firebase calls
try {
  await firebaseOp();
} catch (error) {
  const appError = handleError(error);
  alert(appError.userMessage);
}

// 2. Safe async
const [error, data] = await safeAsync(firebaseOp());

// 3. Validate forms
const result = validateEmail(email);
if (!result.isValid) showErrors(result.errors);

// 4. Check network
if (useIsOffline()) return <OfflineBanner />;

// 5. Wrap components
<ErrorBoundary><Component /></ErrorBoundary>

// 6. Timeout operations
await withTimeout(slowOp(), 10000);

// 7. Retry failures
await retry(() => unstableOp(), 3);

// 8. Log errors
logError(error, 'context');
```

---

## Installation

```bash
# Install required dependency
npx expo install @react-native-community/netinfo
```

---

## Files Reference

- `src/lib/errors/errorHandler.ts` - Error utilities
- `src/components/errors/ErrorBoundary.tsx` - Error boundary component
- `src/lib/validation/formValidation.ts` - Form validators
- `src/contexts/NetworkContext.tsx` - Network state provider

---

**Remember**: Good error handling makes the app resilient. Users should never see crashes or confusing error messages! 🛡️
