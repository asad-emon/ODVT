import React from "react";
import { StyleSheet, View, Platform } from "react-native";
import Slider from "@react-native-community/slider";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Colors } from "@/constants/theme";

interface SettingsSliderProps {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  minimumValue: number;
  maximumValue: number;
  suffix?: string;
  description?: string;
}

export function SettingsSlider({
  label,
  value,
  onValueChange,
  minimumValue,
  maximumValue,
  suffix = "",
  description,
}: SettingsSliderProps) {
  const { theme, isDark } = useTheme();

  const handleValueChange = (newValue: number) => {
    onValueChange(Math.round(newValue));
  };

  const trackColor = isDark ? Colors.dark.backgroundTertiary : Colors.light.backgroundTertiary;
  const activeColor = isDark ? Colors.dark.success : Colors.light.success;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <ThemedText type="body">{label}</ThemedText>
        <ThemedText type="body" style={{ color: theme.link }}>
          {value}{suffix}
        </ThemedText>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        value={value}
        onValueChange={handleValueChange}
        minimumTrackTintColor={activeColor}
        maximumTrackTintColor={trackColor}
        thumbTintColor={Platform.OS === "android" ? activeColor : undefined}
      />
      {description ? (
        <ThemedText type="small" style={[styles.description, { color: theme.textSecondary }]}>
          {description}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  description: {
    marginTop: Spacing.xs,
  },
});
