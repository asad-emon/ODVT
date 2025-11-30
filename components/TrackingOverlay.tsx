import React from "react";
import { StyleSheet, View } from "react-native";
import { TrackingColors, TrackingColor } from "@/constants/theme";

interface TrackingResult {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TrackingOverlayProps {
  results: TrackingResult[];
  width: number;
  height: number;
  opacity?: number;
  trackingColor?: TrackingColor;
}

export function TrackingOverlay({ 
  results, 
  width, 
  height, 
  opacity = 1,
  trackingColor = "green",
}: TrackingOverlayProps) {
  const colorConfig = TrackingColors[trackingColor];
  const strokeColor = colorConfig.stroke;
  const fillColor = colorConfig.fill.replace(
    /[\d.]+\)$/,
    `${0.15 * opacity})`
  );

  return (
    <View style={[styles.container, { width, height, pointerEvents: "none" }]}>
      {results.map((result, index) => (
        <View
          key={`tracking-rect-${index}`}
          style={[
            styles.trackingRect,
            {
              left: result.x,
              top: result.y,
              width: result.width,
              height: result.height,
              borderColor: strokeColor,
              backgroundColor: fillColor,
              opacity: opacity,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  trackingRect: {
    position: "absolute",
    borderWidth: 3,
    borderRadius: 4,
  },
});
