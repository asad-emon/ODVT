import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, TrackingColors, TrackingColor } from "@/constants/theme";

interface ColorSelectorProps {
  selectedColor: TrackingColor;
  onColorChange: (color: TrackingColor) => void;
  disabled?: boolean;
}

const COLORS: TrackingColor[] = ["green", "red", "blue", "yellow"];

export function ColorSelector({ 
  selectedColor, 
  onColorChange, 
  disabled = false 
}: ColorSelectorProps) {
  const { theme, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
        Track Color
      </ThemedText>
      <View style={styles.colorsRow}>
        {COLORS.map((color) => {
          const isSelected = selectedColor === color;
          const colorConfig = TrackingColors[color];
          
          return (
            <Pressable
              key={color}
              onPress={() => !disabled && onColorChange(color)}
              style={({ pressed }) => [
                styles.colorButton,
                {
                  backgroundColor: isDark 
                    ? "rgba(255,255,255,0.1)" 
                    : "rgba(0,0,0,0.05)",
                  borderColor: isSelected ? colorConfig.stroke : "transparent",
                  opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
                  transform: [{ scale: pressed && !disabled ? 0.95 : 1 }],
                },
              ]}
            >
              <View 
                style={[
                  styles.colorCircle, 
                  { backgroundColor: colorConfig.stroke }
                ]} 
              />
              <ThemedText 
                type="small" 
                style={[
                  styles.colorLabel, 
                  { 
                    color: isSelected ? colorConfig.stroke : theme.textSecondary,
                    fontWeight: isSelected ? "600" : "400",
                  }
                ]}
              >
                {colorConfig.label}
              </ThemedText>
              {isSelected ? (
                <Feather 
                  name="check" 
                  size={14} 
                  color={colorConfig.stroke} 
                  style={styles.checkIcon}
                />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  label: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  colorsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  colorButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    gap: Spacing.xs,
  },
  colorCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  colorLabel: {
    fontSize: 12,
  },
  checkIcon: {
    marginLeft: 2,
  },
});
