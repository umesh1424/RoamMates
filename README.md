# RoamMates

A social app for solo travelers staying at any hotel. Add your own hotel or select a fictional demo property, find fellow travelers with shared interests, and explore hotel-hosted events and local experiences.

## Overview

RoamMates is a React Native mobile application built with Expo that enables hotel guests to:
- Connect with fellow travelers based on shared interests
- Discover local experiences and activities
- RSVP to group plans and chat in real time

Demo properties use shared IDs across onboarding and seed data. For a fresh demo, seed the configured development Firebase project. Existing Firebase documents are outside the rebrand and may need their hotel IDs or event categories updated before they appear with newly seeded data.

## Tech Stack

- **Framework**: React Native with Expo SDK 54+
- **Language**: TypeScript
- **Navigation**: React Navigation v7
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Maps**: React Native Maps
- **State Management**: React Hooks + Context API
- **Styling**: StyleSheet API with theme constants

## Project Structure

```
roammates/
├── src/
│   ├── screens/          # App screens/pages
│   ├── components/       # Reusable UI components
│   ├── navigation/       # React Navigation setup
│   ├── lib/             # Core logic and utilities
│   │   ├── types/       # TypeScript type definitions
│   │   ├── services/    # API and service integrations
│   │   └── utils/       # Helper functions
│   ├── constants/       # Theme, colors, config
│   └── hooks/           # Custom React hooks
├── assets/              # Images, fonts, icons
├── app.json            # Expo configuration
└── App.tsx             # Root component
```

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Expo CLI**: `npm install -g expo-cli`
- **Expo Go app** on your iOS/Android device (for testing)
- **iOS Simulator** (Mac only, via Xcode)
- **Android Studio** (for Android Emulator)

## Installation

### 1. Open the project directory

### 2. Install Dependencies

```bash
npm install
```

or

```bash
yarn install
```

### 3. Set Up Environment Variables

Copy the example environment file and fill in your Firebase credentials:

```bash
cp .env.example .env
```

Edit `.env` and add your Firebase configuration:

```env
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

**To get Firebase credentials:**
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project or select existing
3. Go to Project Settings → Your apps → Add app → Web
4. Copy the configuration values

### 4. Configure Firebase

Create a Firebase project with the following services enabled:
- **Authentication** (Email/Password, Google, etc.)
- **Cloud Firestore** (for database)
- **Storage** (for image uploads)
- **Cloud Messaging** (optional, for push notifications)

## Running the App

### Development Mode

Start the Expo development server:

```bash
npm start
```

or

```bash
expo start
```

This will open the Expo Dev Tools in your browser.

### Running on iOS Simulator

**Requirements**: macOS with Xcode installed

```bash
npm run ios
```

or press `i` in the Expo Dev Tools terminal.

**First-time setup**:
1. Install Xcode from the Mac App Store
2. Install Xcode Command Line Tools: `xcode-select --install`
3. Open Xcode and install iOS Simulator

### Running on Android Emulator

**Requirements**: Android Studio with Android SDK installed

```bash
npm run android
```

or press `a` in the Expo Dev Tools terminal.

**First-time setup**:
1. Download and install [Android Studio](https://developer.android.com/studio)
2. Open Android Studio → Settings → Android SDK
3. Install latest Android SDK (API 33+)
4. Create a virtual device (AVD) via Tools → AVD Manager
5. Set up `ANDROID_HOME` environment variable:
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```

### Running on Physical Device (Expo Go)

1. Install **Expo Go** app from:
   - [App Store (iOS)](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play (Android)](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Start the development server:
   ```bash
   npm start
   ```

3. **iOS**: Scan the QR code with your Camera app
   **Android**: Scan the QR code with the Expo Go app

**Troubleshooting**:
- Make sure your phone and computer are on the same WiFi network
- If QR code doesn't work, try entering the URL manually in Expo Go
- Use tunnel mode if on different networks: `npm start --tunnel`

## Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Start on Android emulator
- `npm run ios` - Start on iOS simulator
- `npm run web` - Start web version (experimental)

## Key Features to Implement

- [ ] User authentication with Firebase
- [ ] Profile creation with interests/vibes
- [ ] Location-based user discovery
- [ ] Real-time chat with other guests
- [ ] Event creation and RSVP system
- [ ] QR code check-ins
- [ ] Push notifications
- [ ] Maps integration for local discovery

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `FIREBASE_API_KEY` | Firebase API key | Yes |
| `FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes |
| `FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes |
| `FIREBASE_APP_ID` | Firebase app ID | Yes |
| `FIREBASE_MEASUREMENT_ID` | Firebase analytics ID | No |

## Permissions

The app requests the following permissions:

**iOS**:
- Location (when in use and always) - To show nearby events
- Camera - For profile photos and QR codes
- Photo Library - To select profile pictures

**Android**:
- `ACCESS_FINE_LOCATION` - Precise location
- `ACCESS_COARSE_LOCATION` - Approximate location
- `CAMERA` - Camera access
- `READ_EXTERNAL_STORAGE` - Read photos
- `WRITE_EXTERNAL_STORAGE` - Save photos

## Debugging

### Expo Dev Tools

Access at `http://localhost:19002` when running `npm start`

### React Native Debugger

1. Install [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
2. Start the app and shake device (or Cmd+D on iOS, Cmd+M on Android)
3. Select "Debug"

### Viewing Logs

- **Expo**: Logs appear in terminal where you ran `npm start`
- **iOS**: Use Xcode → Window → Devices and Simulators
- **Android**: Use `adb logcat` or Android Studio Logcat

## Building for Production

### Create Expo Account

```bash
expo login
```

### Build for iOS

```bash
eas build --platform ios
```

### Build for Android

```bash
eas build --platform android
```

For detailed build instructions, see [Expo EAS Build Documentation](https://docs.expo.dev/build/introduction/).

## Troubleshooting

### Common Issues

**Metro bundler issues**:
```bash
expo start --clear
```

**iOS build fails**:
```bash
cd ios && pod install && cd ..
```

**Android build fails**:
```bash
cd android && ./gradlew clean && cd ..
```

**Dependencies issues**:
```bash
rm -rf node_modules
npm install
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Navigation](https://reactnavigation.org/docs/getting-started)
- [Firebase Documentation](https://firebase.google.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## License

Proprietary - RoamMates

## Support

For issues or questions:
- Create an issue in the repository
- Contact the development team
- Check the [Expo Forums](https://forums.expo.dev/)

---

Built with ❤️ by the RoamMates Team
