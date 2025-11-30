import { Platform } from "react-native";

const primaryGreen = "#10B981";
const primaryGreenDark = "#059669";

export type TrackingColor = "green" | "red" | "blue" | "yellow";

export const TrackingColors: Record<TrackingColor, { stroke: string; fill: string; label: string }> = {
  green: {
    stroke: "#10B981",
    fill: "rgba(16, 185, 129, 0.15)",
    label: "Green",
  },
  red: {
    stroke: "#EF4444",
    fill: "rgba(239, 68, 68, 0.15)",
    label: "Red",
  },
  blue: {
    stroke: "#3B82F6",
    fill: "rgba(59, 130, 246, 0.15)",
    label: "Blue",
  },
  yellow: {
    stroke: "#F59E0B",
    fill: "rgba(245, 158, 11, 0.15)",
    label: "Yellow",
  },
};

export const Colors = {
  light: {
    text: "#1F2937",
    textSecondary: "#6B7280",
    textDisabled: "#9CA3AF",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: primaryGreen,
    link: primaryGreen,
    linkPressed: primaryGreenDark,
    backgroundRoot: "#F0F4F8",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#E6E6E6",
    backgroundTertiary: "#D9D9D9",
    success: "#10B981",
    error: "#EF4444",
    disabled: "#D1D5DB",
    trackingStroke: "#10B981",
    trackingFill: "rgba(16, 185, 129, 0.1)",
  },
  dark: {
    text: "#ECEDEE",
    textSecondary: "#9BA1A6",
    textDisabled: "#6B7280",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: primaryGreen,
    link: primaryGreen,
    linkPressed: primaryGreenDark,
    backgroundRoot: "#1F2123",
    backgroundDefault: "#2A2C2E",
    backgroundSecondary: "#353739",
    backgroundTertiary: "#404244",
    success: "#10B981",
    error: "#EF4444",
    disabled: "#4B5563",
    trackingStroke: "#10B981",
    trackingFill: "rgba(16, 185, 129, 0.15)",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 16,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Shadows = {
  card: Platform.select({
    web: {
      boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.05)",
    },
    default: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
  }),
  button: Platform.select({
    web: {
      boxShadow: "0px 2px 2px rgba(0, 0, 0, 0.1)",
    },
    default: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 3,
    },
  }),
  video: Platform.select({
    web: {
      boxShadow: "0px 10px 15px rgba(0, 0, 0, 0.1)",
    },
    default: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 15,
      elevation: 5,
    },
  }),
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
