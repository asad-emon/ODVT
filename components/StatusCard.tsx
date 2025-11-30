import React from "react";
import { StyleSheet, View, ActivityIndicator, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Colors, Fonts } from "@/constants/theme";

interface StatusCardProps {
  message: string;
  type?: "default" | "success" | "error";
  showSpinner?: boolean;
  showCoordinates?: boolean;
}

export function StatusCard({ 
  message, 
  type = "default", 
  showSpinner = false,
  showCoordinates = false,
}: StatusCardProps) {
  const { theme, isDark } = useTheme();

  const getIconName = (): keyof typeof Feather.glyphMap => {
    switch (type) {
      case "success":
        return "check-circle";
      case "error":
        return "alert-circle";
      default:
        return "info";
    }
  };

  const getIconColor = () => {
    switch (type) {
      case "success":
        return isDark ? Colors.dark.success : Colors.light.success;
      case "error":
        return isDark ? Colors.dark.error : Colors.light.error;
      default:
        return theme.textSecondary;
    }
  };

  const cardBgColor = isDark ? Colors.dark.backgroundDefault : Colors.light.backgroundDefault;

  return (
    <View style={[styles.container, Shadows.card, { backgroundColor: cardBgColor }]}>
      <View style={styles.iconContainer}>
        {showSpinner ? (
          <ActivityIndicator size="small" color={theme.link} />
        ) : (
          <Feather name={getIconName()} size={20} color={getIconColor()} />
        )}
      </View>
      <View style={styles.textContainer}>
        <ThemedText 
          type="small" 
          style={[
            styles.statusLabel, 
            { color: theme.textSecondary }
          ]}
        >
          Status
        </ThemedText>
        <ThemedText 
          type="body" 
          style={[
            styles.message,
            showCoordinates && styles.monospaceText,
          ]}
          numberOfLines={2}
        >
          {message}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    minHeight: 80,
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  statusLabel: {
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontSize: 11,
  },
  message: {
    flexShrink: 1,
  },
  monospaceText: {
    fontFamily: Platform.select({
      ios: Fonts?.mono,
      android: Fonts?.mono,
      default: "monospace",
    }),
  },
});
