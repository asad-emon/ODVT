# Design Guidelines: Video Tracker Mobile App

## Architecture Decisions

### Authentication
**No authentication required.** This is a single-user utility app focused on local video processing and object tracking. All operations happen on-device with no backend sync.

However, include a **Settings screen** accessible via header button with:
- App preferences (tracking sensitivity, overlay opacity)
- About section (app version, how tracking works)
- Simple icon-based header button (settings gear icon)

### Navigation
**Stack-Only Navigation** - This is a linear flow application:
1. **Home/Upload Screen** (initial screen)
2. **Tracking Screen** (navigates to after video upload)
3. **Settings Screen** (modal presentation from any screen)

No tab bar needed - the core flow is: upload video → track object → view results.

## Screen Specifications

### 1. Home/Upload Screen
**Purpose:** User uploads a video file to begin tracking

**Layout:**
- **Header:** Transparent default navigation header
  - Title: "Video Tracker"
  - Right button: Settings icon (Feather: "settings")
- **Main Content:** Scrollable view
  - Root view insets: top = insets.top + Spacing.xl, bottom = insets.bottom + Spacing.xl
- **Components:**
  - App title (large, bold): "On-Device Video Tracker"
  - Subtitle text: "Track green objects in your videos using color detection"
  - Upload button (large, rounded, green accent)
  - Instructional text: "1. Upload Video (MOV/MP4)"
  - Status message area showing upload state

**Interactions:**
- Upload button launches device image picker (video filter)
- After successful upload, auto-navigate to Tracking Screen

### 2. Tracking Screen
**Purpose:** Display video with tracking controls and real-time detection overlay

**Layout:**
- **Header:** Transparent navigation header
  - Title: "Tracking"
  - Left button: Back arrow
  - Right button: Settings icon
- **Main Content:** Non-scrollable view with positioned elements
  - Root view insets: top = headerHeight + Spacing.xl, bottom = insets.bottom + Spacing.xl
- **Components:**
  - Video player (centered, 16:9 aspect ratio, rounded corners, shadow)
  - Canvas overlay (absolute positioned over video for drawing rectangles)
  - Floating action button: "Start Tracking Green" (bottom center)
  - Status card (below video, white background, rounded, shadow)
    - Real-time coordinates: "Center: (X, Y)"
    - Object count: "Found: N objects"
    - Tracking state indicator

**Floating Elements:**
- Start/Stop tracking button (rounded-full, green background, white text)
  - Position: bottom center, above status card
  - Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
  - States: "Start Tracking Green" / "Stop Tracking" / "Tracking..." with spinner
  - Disabled state when no video loaded (gray background)

### 3. Settings Screen
**Purpose:** Configure tracking parameters and view app information

**Layout:**
- **Header:** Default navigation header
  - Title: "Settings"
  - Left button: Close (X icon)
- **Main Content:** Scrollable form
  - Root view insets: top = Spacing.xl, bottom = insets.bottom + Spacing.xl
- **Components:**
  - Section: "Tracking Settings"
    - Overlay opacity slider (0-100%)
    - Tracking tolerance slider (sensitivity)
  - Section: "About"
    - App version text
    - How it works explanation
    - No emojis - use Feather icons for visual markers

## Design System

### Color Palette
**Primary Colors:**
- Background: `#F0F4F8` (light gray-blue)
- Surface: `#FFFFFF` (white cards/overlays)
- Primary Green: `#10B981` (green-500) - tracking rectangles, primary buttons
- Primary Green Dark: `#059669` (green-600) - button press states

**Text Colors:**
- Primary Text: `#1F2937` (gray-800) - headings
- Secondary Text: `#6B7280` (gray-600) - body text, subtitles
- Disabled Text: `#9CA3AF` (gray-400)

**Status Colors:**
- Success: `#10B981` (green-500) - tracking active
- Error: `#EF4444` (red-500) - tracking failed
- Disabled: `#D1D5DB` (gray-300)

**Tracking Overlay:**
- Rectangle stroke: `#10B981` with 4px width
- Semi-transparent fill: `rgba(16, 185, 129, 0.1)` for detected regions

### Typography
- **Font Family:** System default (SF Pro for iOS, Roboto for Android)
- **Headings:**
  - H1 (Screen titles): 28px, bold (700)
  - H2 (Section headers): 20px, semibold (600)
- **Body:**
  - Regular: 16px, normal (400)
  - Small: 14px, normal (400)
- **Button text:** 16px, semibold (600)
- **Status text:** 14px, medium (500), monospace for coordinates

### Spacing Scale
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

### Component Specifications

**Primary Button (Upload/Tracking):**
- Rounded: 9999px (fully rounded)
- Padding: vertical 12px, horizontal 24px
- Background: Primary Green
- Press state: Primary Green Dark
- Shadow: shadowOffset {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Disabled: gray-300 background, gray-400 text

**Status Card:**
- Background: White
- Border radius: 12px
- Padding: 16px
- Shadow: shadowOffset {width: 0, height: 4}, shadowOpacity: 0.05, shadowRadius: 6
- Min height: 80px for consistent layout

**Video Container:**
- Border radius: 12px
- Aspect ratio: 16:9 (maintain video proportions)
- Max width: 95% of screen width
- Shadow: shadowOffset {width: 0, height: 10}, shadowOpacity: 0.1, shadowRadius: 15
- Overflow: hidden (clip corners)

**Section Headers:**
- Text: gray-700, 14px, uppercase, letter-spacing 0.5px
- Margin bottom: 8px

## Visual Design

### Iconography
- **NEVER use emojis**
- Use Feather icons from @expo/vector-icons:
  - Settings: "settings"
  - Upload: "upload-cloud"
  - Back: "arrow-left"
  - Close: "x"
  - Info: "info"
  - Check: "check-circle"

### Interaction Feedback
- All touchable components must have visual feedback:
  - Buttons: scale down to 0.95 on press, fade opacity to 0.7
  - Cards: subtle highlight (5% opacity overlay)
- Tracking button shows spinner icon during active tracking
- Status card updates in real-time (no animation, direct text update)

### Loading States
- Video loading: centered activity indicator over placeholder
- Tracking in progress: spinner icon in tracking button
- Frame processing: subtle pulsing animation on status card border

## Assets Required

**Critical Assets:**
1. **App Icon:** Simple geometric design with green tracking crosshairs/target on light gray background
2. **Placeholder Image:** Empty video frame graphic (gray rectangle with "No Video" text) for initial state
3. **NO custom illustrations or decorative images** - keep UI minimal and functional

**Generated Elements:**
- Tracking rectangles drawn programmatically (canvas overlay)
- Coordinate displays using monospace system font
- Status indicators using color-coded text (no custom icons beyond Feather)

## Accessibility Requirements
- Minimum touch target: 44x44px for all interactive elements
- Color contrast ratio: 4.5:1 for body text, 3:1 for large text
- Support dynamic text sizing (respect user's system font size)
- Provide text alternatives for tracking status ("Tracking active" vs. color-only indicators)
- Ensure tracking overlay doesn't obscure critical video content (semi-transparent)

## Platform-Specific Notes
- **iOS:** Use haptic feedback on tracking start/stop
- **Android:** Material ripple effect on button presses
- **Both:** Request camera roll permissions with clear explanation: "Access your videos to track objects"