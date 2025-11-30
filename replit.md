# Video Tracker - React Native Expo App

## Overview
A mobile application that tracks green-colored objects in uploaded videos using on-device color detection. Built with React Native and Expo, featuring a modern iOS 26 liquid glass interface design.

## Project Architecture

### Stack
- **Framework**: React Native with Expo SDK 54
- **Navigation**: React Navigation 7 (Stack Navigator)
- **Video Playback**: expo-video
- **Media Picker**: expo-image-picker
- **Storage**: @react-native-async-storage/async-storage
- **UI Components**: Custom components with Feather icons

### Directory Structure
```
├── App.tsx                    # App entry point with navigation
├── navigation/
│   ├── RootStackNavigator.tsx # Main stack navigation
│   └── screenOptions.ts       # Shared screen options
├── screens/
│   ├── HomeScreen.tsx         # Video upload screen
│   ├── TrackingScreen.tsx     # Video playback with tracking
│   └── SettingsScreen.tsx     # App settings
├── components/
│   ├── Button.tsx             # Primary button with animations
│   ├── Card.tsx               # Elevated card component
│   ├── StatusCard.tsx         # Status display card
│   ├── TrackingOverlay.tsx    # Green object tracking overlay
│   ├── SettingsSlider.tsx     # Settings slider component
│   ├── HeaderTitle.tsx        # Custom header with app icon
│   ├── ErrorBoundary.tsx      # Error handling wrapper
│   ├── ErrorFallback.tsx      # Error fallback UI
│   ├── ScreenScrollView.tsx   # Scrollable screen wrapper
│   ├── ScreenFlatList.tsx     # FlatList screen wrapper
│   ├── ScreenKeyboardAwareScrollView.tsx
│   ├── ThemedText.tsx         # Theme-aware text component
│   ├── ThemedView.tsx         # Theme-aware view component
│   └── Spacer.tsx             # Spacing utility component
├── hooks/
│   ├── useTheme.ts            # Theme hook
│   ├── useColorScheme.ts      # System color scheme hook
│   └── useScreenInsets.ts     # Safe area insets hook
├── constants/
│   └── theme.ts               # Design tokens (colors, spacing, etc.)
└── assets/
    └── images/                # App icons and assets
```

## Key Features
1. **Video Upload**: Pick videos from device gallery
2. **Object Tracking**: Simulated green color detection with visual overlay
3. **Real-time Coordinates**: Display tracking position in real-time
4. **Settings**: Adjustable overlay opacity and tracking tolerance
5. **Dark Mode Support**: Automatic theme switching

## Design System
- **Primary Color**: #10B981 (Emerald Green)
- **Background**: #F0F4F8 (Light) / #1F2123 (Dark)
- **Card Background**: #FFFFFF (Light) / #2A2C2E (Dark)
- **Typography**: System fonts with custom hierarchy
- **Border Radius**: 12px for cards, full radius for buttons

## User Preferences
- No emojis in UI
- Feather icons for all iconography
- iOS 26 liquid glass design aesthetic
- Stack-only navigation (no tab bar)

## Recent Changes
- Initial app creation (November 2025)
- Converted from HTML video tracker to React Native Expo
- Implemented color detection simulation
- Added settings persistence with AsyncStorage

## Development Notes
- Use `npm run dev` to start the Expo development server
- Test on physical device via Expo Go QR code
- Web version may differ from native iOS/Android
