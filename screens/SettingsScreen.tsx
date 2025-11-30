import React, { useState } from "react";
import { StyleSheet, View, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { SettingsSlider } from "@/components/SettingsSlider";
import Spacer from "@/components/Spacer";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

const STORAGE_KEYS = {
  OVERLAY_OPACITY: "@video_tracker/overlay_opacity",
  TRACKING_TOLERANCE: "@video_tracker/tracking_tolerance",
};

export default function SettingsScreen() {
  const { theme, isDark } = useTheme();
  const [overlayOpacity, setOverlayOpacity] = useState(70);
  const [trackingTolerance, setTrackingTolerance] = useState(50);

  React.useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedOpacity = await AsyncStorage.getItem(STORAGE_KEYS.OVERLAY_OPACITY);
      const savedTolerance = await AsyncStorage.getItem(STORAGE_KEYS.TRACKING_TOLERANCE);
      
      if (savedOpacity) setOverlayOpacity(parseInt(savedOpacity, 10));
      if (savedTolerance) setTrackingTolerance(parseInt(savedTolerance, 10));
    } catch (error) {
      console.log("Failed to load settings");
    }
  };

  const handleOpacityChange = async (value: number) => {
    setOverlayOpacity(value);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.OVERLAY_OPACITY, value.toString());
    } catch (error) {
      console.log("Failed to save opacity setting");
    }
  };

  const handleToleranceChange = async (value: number) => {
    setTrackingTolerance(value);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TRACKING_TOLERANCE, value.toString());
    } catch (error) {
      console.log("Failed to save tolerance setting");
    }
  };

  const sectionBgColor = isDark ? Colors.dark.backgroundDefault : Colors.light.backgroundDefault;

  return (
    <ScreenScrollView>
      <View style={styles.sectionHeader}>
        <ThemedText 
          type="small" 
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          TRACKING SETTINGS
        </ThemedText>
      </View>

      <View style={[styles.section, { backgroundColor: sectionBgColor }]}>
        <SettingsSlider
          label="Overlay Opacity"
          value={overlayOpacity}
          onValueChange={handleOpacityChange}
          minimumValue={0}
          maximumValue={100}
          suffix="%"
        />
        <View style={[styles.divider, { backgroundColor: theme.backgroundRoot }]} />
        <SettingsSlider
          label="Tracking Tolerance"
          value={trackingTolerance}
          onValueChange={handleToleranceChange}
          minimumValue={10}
          maximumValue={100}
          suffix=""
          description="Higher values detect more shades of green"
        />
      </View>

      <Spacer height={Spacing["2xl"]} />

      <View style={styles.sectionHeader}>
        <ThemedText 
          type="small" 
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          ABOUT
        </ThemedText>
      </View>

      <View style={[styles.section, { backgroundColor: sectionBgColor }]}>
        <View style={styles.aboutRow}>
          <Feather name="info" size={20} color={theme.link} style={styles.aboutIcon} />
          <View style={styles.aboutContent}>
            <ThemedText type="body" style={styles.aboutLabel}>
              App Version
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              1.0.0
            </ThemedText>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.backgroundRoot }]} />

        <View style={styles.aboutRow}>
          <Feather name="target" size={20} color={theme.link} style={styles.aboutIcon} />
          <View style={styles.aboutContent}>
            <ThemedText type="body" style={styles.aboutLabel}>
              How It Works
            </ThemedText>
            <ThemedText type="small" style={[styles.aboutDescription, { color: theme.textSecondary }]}>
              This app analyzes video frames to detect green-colored objects using color threshold detection. The tracking overlay draws rectangles around detected regions and displays their coordinates in real-time.
            </ThemedText>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.backgroundRoot }]} />

        <View style={styles.aboutRow}>
          <Feather name="cpu" size={20} color={theme.link} style={styles.aboutIcon} />
          <View style={styles.aboutContent}>
            <ThemedText type="body" style={styles.aboutLabel}>
              On-Device Processing
            </ThemedText>
            <ThemedText type="small" style={[styles.aboutDescription, { color: theme.textSecondary }]}>
              All video processing happens locally on your device. No data is sent to external servers.
            </ThemedText>
          </View>
        </View>
      </View>

      <Spacer height={Spacing["3xl"]} />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  section: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    marginLeft: Spacing.lg,
  },
  aboutRow: {
    flexDirection: "row",
    padding: Spacing.lg,
    alignItems: "flex-start",
  },
  aboutIcon: {
    marginRight: Spacing.md,
    marginTop: 2,
  },
  aboutContent: {
    flex: 1,
  },
  aboutLabel: {
    marginBottom: Spacing.xs,
  },
  aboutDescription: {
    marginTop: Spacing.xs,
  },
});
