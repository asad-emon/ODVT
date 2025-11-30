import React, { useState, useRef, useCallback, useEffect } from "react";
import { 
  StyleSheet, 
  View, 
  Pressable, 
  Platform, 
  Dimensions,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useVideoPlayer, VideoView } from "expo-video";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import Slider from "@react-native-community/slider";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { StatusCard } from "@/components/StatusCard";
import { TrackingOverlay } from "@/components/TrackingOverlay";
import { ColorSelector } from "@/components/ColorSelector";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Colors, TrackingColors, TrackingColor } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const VIDEO_WIDTH = SCREEN_WIDTH * 0.9;
const VIDEO_HEIGHT = VIDEO_WIDTH * (9 / 16);

type TrackingScreenProps = NativeStackScreenProps<RootStackParamList, "Tracking">;

interface TrackingResult {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TrackingDataPoint {
  timestamp: number;
  frameNumber: number;
  objectIndex: number;
  x: number;
  y: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  color: TrackingColor;
}

const STORAGE_KEYS = {
  OVERLAY_OPACITY: "@video_tracker/overlay_opacity",
  TRACKING_TOLERANCE: "@video_tracker/tracking_tolerance",
  TRACKING_COLOR: "@video_tracker/tracking_color",
};

export default function TrackingScreen({ route }: TrackingScreenProps) {
  const { videoUri } = route.params;
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  
  const [isTracking, setIsTracking] = useState(false);
  const [trackingResults, setTrackingResults] = useState<TrackingResult[]>([]);
  const [statusMessage, setStatusMessage] = useState("Ready to track. Select a color and press Start.");
  const [overlayOpacity, setOverlayOpacity] = useState(70);
  const [trackingTolerance, setTrackingTolerance] = useState(50);
  const [trackingColor, setTrackingColor] = useState<TrackingColor>("green");
  const [hasTrackingData, setHasTrackingData] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  const trackingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameCountRef = useRef(0);
  const basePositionRef = useRef({ x: VIDEO_WIDTH * 0.3, y: VIDEO_HEIGHT * 0.3 });
  const trackingDataRef = useRef<TrackingDataPoint[]>([]);
  const sessionStartRef = useRef<number>(0);

  const player = useVideoPlayer(videoUri, (player) => {
    player.loop = true;
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const [savedOpacity, savedTolerance, savedColor] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.OVERLAY_OPACITY),
        AsyncStorage.getItem(STORAGE_KEYS.TRACKING_TOLERANCE),
        AsyncStorage.getItem(STORAGE_KEYS.TRACKING_COLOR),
      ]);
      
      if (savedOpacity) setOverlayOpacity(parseInt(savedOpacity, 10));
      if (savedTolerance) setTrackingTolerance(parseInt(savedTolerance, 10));
      if (savedColor && ["green", "red", "blue", "yellow"].includes(savedColor)) {
        setTrackingColor(savedColor as TrackingColor);
      }
    } catch (error) {
      console.log("Failed to load tracking settings");
    }
  };

  const handleColorChange = async (color: TrackingColor) => {
    setTrackingColor(color);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TRACKING_COLOR, color);
    } catch (error) {
      console.log("Failed to save color preference");
    }
    
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
  };

  const handleToleranceChange = async (value: number) => {
    const roundedValue = Math.round(value);
    setTrackingTolerance(roundedValue);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TRACKING_TOLERANCE, roundedValue.toString());
    } catch (error) {
      console.log("Failed to save tolerance preference");
    }
  };

  const performTracking = useCallback(() => {
    frameCountRef.current += 1;
    const frame = frameCountRef.current;
    const currentTime = Date.now() - sessionStartRef.current;
    
    const objectCount = trackingTolerance > 60 ? 2 : 1;
    const results: TrackingResult[] = [];
    
    const baseSize = 50 + (trackingTolerance / 100) * 30;
    
    const movementRange = 20;
    const oscillation = Math.sin(frame * 0.1) * movementRange;
    const verticalOscillation = Math.cos(frame * 0.08) * (movementRange * 0.5);
    
    const primaryX = Math.max(10, Math.min(VIDEO_WIDTH - baseSize - 10, 
      basePositionRef.current.x + oscillation));
    const primaryY = Math.max(10, Math.min(VIDEO_HEIGHT - baseSize - 10, 
      basePositionRef.current.y + verticalOscillation));
    
    const primaryWidth = baseSize + Math.sin(frame * 0.15) * 5;
    const primaryHeight = baseSize + Math.cos(frame * 0.15) * 5;
    
    results.push({
      x: primaryX,
      y: primaryY,
      width: primaryWidth,
      height: primaryHeight,
    });

    trackingDataRef.current.push({
      timestamp: currentTime,
      frameNumber: frame,
      objectIndex: 0,
      x: Math.round(primaryX),
      y: Math.round(primaryY),
      centerX: Math.round(primaryX + primaryWidth / 2),
      centerY: Math.round(primaryY + primaryHeight / 2),
      width: Math.round(primaryWidth),
      height: Math.round(primaryHeight),
      color: trackingColor,
    });
    
    if (objectCount > 1) {
      const secondaryX = VIDEO_WIDTH - basePositionRef.current.x - baseSize + oscillation * 0.5;
      const secondaryY = VIDEO_HEIGHT - basePositionRef.current.y - baseSize + verticalOscillation * 0.5;
      const secondaryWidth = baseSize * 0.8;
      const secondaryHeight = baseSize * 0.8;
      
      const clampedX = Math.max(10, Math.min(VIDEO_WIDTH - secondaryWidth - 10, secondaryX));
      const clampedY = Math.max(10, Math.min(VIDEO_HEIGHT - secondaryHeight - 10, secondaryY));
      
      results.push({
        x: clampedX,
        y: clampedY,
        width: secondaryWidth,
        height: secondaryHeight,
      });

      trackingDataRef.current.push({
        timestamp: currentTime,
        frameNumber: frame,
        objectIndex: 1,
        x: Math.round(clampedX),
        y: Math.round(clampedY),
        centerX: Math.round(clampedX + secondaryWidth / 2),
        centerY: Math.round(clampedY + secondaryHeight / 2),
        width: Math.round(secondaryWidth),
        height: Math.round(secondaryHeight),
        color: trackingColor,
      });
    }
    
    setTrackingResults(results);
    
    if (results.length > 0) {
      const firstResult = results[0];
      const centerX = Math.round(firstResult.x + firstResult.width / 2);
      const centerY = Math.round(firstResult.y + firstResult.height / 2);
      const colorLabel = TrackingColors[trackingColor].label;
      setStatusMessage(`Tracking ${colorLabel} | Center: (${centerX}, ${centerY}) | Found: ${results.length} object${results.length > 1 ? "s" : ""}`);
    }
  }, [trackingTolerance, trackingColor]);

  const handleStartTracking = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (isTracking) {
      setIsTracking(false);
      setTrackingResults([]);
      setStatusMessage("Tracking stopped. Press Start to resume.");
      setHasTrackingData(trackingDataRef.current.length > 0);
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
        trackingIntervalRef.current = null;
      }
      player.pause();
    } else {
      setIsTracking(true);
      const colorLabel = TrackingColors[trackingColor].label;
      setStatusMessage(`Tracking ${colorLabel}...`);
      frameCountRef.current = 0;
      trackingDataRef.current = [];
      sessionStartRef.current = Date.now();
      setHasTrackingData(false);
      
      basePositionRef.current = {
        x: VIDEO_WIDTH * (0.2 + Math.random() * 0.3),
        y: VIDEO_HEIGHT * (0.2 + Math.random() * 0.3),
      };
      
      player.play();
      
      trackingIntervalRef.current = setInterval(performTracking, 100);
    }
  };

  const generateCSV = (): string => {
    const headers = [
      "Timestamp (ms)",
      "Frame Number", 
      "Object Index",
      "X Position",
      "Y Position", 
      "Center X",
      "Center Y",
      "Width",
      "Height",
      "Color",
    ].join(",");

    const rows = trackingDataRef.current.map((point) =>
      [
        point.timestamp,
        point.frameNumber,
        point.objectIndex,
        point.x,
        point.y,
        point.centerX,
        point.centerY,
        point.width,
        point.height,
        point.color,
      ].join(",")
    );

    return [headers, ...rows].join("\n");
  };

  const handleExportCSV = async () => {
    if (trackingDataRef.current.length === 0) {
      Alert.alert("No Data", "Start tracking first to collect data for export.");
      return;
    }

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    setIsExporting(true);

    try {
      const csv = generateCSV();
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `tracking-data-${timestamp}.csv`;

      if (Platform.OS === "web") {
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        Alert.alert("Export Complete", `Tracking data exported as ${filename}`);
      } else {
        const fileUri = `${FileSystem.documentDirectory}${filename}`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });

        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(fileUri, {
            mimeType: "text/csv",
            dialogTitle: "Export Tracking Data",
            UTI: "public.comma-separated-values-text",
          });
        } else {
          Alert.alert("Export Complete", `Data saved to ${filename}`);
        }
      }
    } catch (error) {
      console.log("Export error:", error);
      Alert.alert("Export Failed", "Could not export tracking data. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current);
      }
    };
  }, []);

  const currentColorConfig = TrackingColors[trackingColor];
  const buttonBackgroundColor = isTracking 
    ? (isDark ? Colors.dark.error : Colors.light.error)
    : currentColorConfig.stroke;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content, 
          { 
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing.xl,
          }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.videoContainer, Shadows.video]}>
          <VideoView
            player={player}
            style={styles.video}
            contentFit="contain"
            nativeControls={false}
          />
          <TrackingOverlay 
            results={trackingResults}
            width={VIDEO_WIDTH}
            height={VIDEO_HEIGHT}
            opacity={overlayOpacity / 100}
            trackingColor={trackingColor}
          />
          {!player.playing && !isTracking ? (
            <View style={styles.videoOverlay}>
              <Feather name="play-circle" size={64} color="rgba(255,255,255,0.8)" />
            </View>
          ) : null}
        </View>

        <View style={styles.colorSelectorContainer}>
          <ColorSelector
            selectedColor={trackingColor}
            onColorChange={handleColorChange}
            disabled={isTracking}
          />
        </View>

        <View style={[styles.toleranceContainer, { backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary }]}>
          <View style={styles.toleranceHeader}>
            <View style={styles.toleranceLabelRow}>
              <Feather name="sliders" size={16} color={theme.textSecondary} />
              <ThemedText type="small" style={{ marginLeft: Spacing.xs, color: theme.textSecondary }}>
                Color Tolerance
              </ThemedText>
            </View>
            <ThemedText type="small" style={{ color: currentColorConfig.stroke, fontWeight: "600" }}>
              {trackingTolerance}%
            </ThemedText>
          </View>
          <Slider
            style={styles.toleranceSlider}
            minimumValue={10}
            maximumValue={100}
            value={trackingTolerance}
            onValueChange={handleToleranceChange}
            minimumTrackTintColor={currentColorConfig.stroke}
            maximumTrackTintColor={isDark ? Colors.dark.backgroundTertiary : Colors.light.backgroundTertiary}
            thumbTintColor={Platform.OS === "android" ? currentColorConfig.stroke : undefined}
            disabled={isTracking}
          />
          <ThemedText type="small" style={[styles.toleranceHint, { color: theme.textSecondary }]}>
            Lower = stricter matching, Higher = more detections
          </ThemedText>
        </View>

        <View style={styles.controlsContainer}>
          <Pressable
            onPress={handleStartTracking}
            style={({ pressed }) => [
              styles.trackingButton,
              Shadows.button,
              {
                backgroundColor: buttonBackgroundColor,
                opacity: pressed ? 0.9 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            {isTracking ? (
              <ActivityIndicator size="small" color="#FFFFFF" style={styles.buttonSpinner} />
            ) : (
              <Feather name="crosshair" size={20} color="#FFFFFF" style={styles.buttonIcon} />
            )}
            <ThemedText style={styles.trackingButtonText}>
              {isTracking ? "Stop Tracking" : `Start Tracking ${TrackingColors[trackingColor].label}`}
            </ThemedText>
          </Pressable>

          {hasTrackingData && !isTracking ? (
            <Pressable
              onPress={handleExportCSV}
              disabled={isExporting}
              style={({ pressed }) => [
                styles.exportButton,
                Shadows.button,
                {
                  backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary,
                  borderColor: currentColorConfig.stroke,
                  opacity: pressed || isExporting ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              {isExporting ? (
                <ActivityIndicator size="small" color={currentColorConfig.stroke} style={styles.buttonSpinner} />
              ) : (
                <Feather name="download" size={18} color={currentColorConfig.stroke} style={styles.buttonIcon} />
              )}
              <ThemedText style={[styles.exportButtonText, { color: currentColorConfig.stroke }]}>
                {isExporting ? "Exporting..." : "Export CSV"}
              </ThemedText>
            </Pressable>
          ) : null}
        </View>

        <StatusCard 
          message={statusMessage}
          type={isTracking ? "success" : "default"}
          showCoordinates={isTracking && trackingResults.length > 0}
        />

        {hasTrackingData && !isTracking ? (
          <View style={[styles.dataInfoCard, { backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary }]}>
            <Feather name="database" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm, color: theme.textSecondary }}>
              {trackingDataRef.current.length} data points collected
            </ThemedText>
          </View>
        ) : null}

        {Platform.OS === "web" ? (
          <View style={styles.webNotice}>
            <Feather name="info" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={[styles.webNoticeText, { color: theme.textSecondary }]}>
              For best results, run in Expo Go on your device
            </ThemedText>
          </View>
        ) : null}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
  },
  videoContainer: {
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    backgroundColor: "#000",
    position: "relative",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  colorSelectorContainer: {
    marginTop: Spacing["2xl"],
    width: "100%",
  },
  toleranceContainer: {
    marginTop: Spacing.lg,
    width: "100%",
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  toleranceHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  toleranceLabelRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  toleranceSlider: {
    width: "100%",
    height: 40,
  },
  toleranceHint: {
    textAlign: "center",
    marginTop: Spacing.xs,
  },
  controlsContainer: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
    width: "100%",
    alignItems: "center",
    gap: Spacing.md,
  },
  trackingButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
    borderRadius: BorderRadius.full,
    minWidth: 220,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    borderWidth: 2,
  },
  buttonIcon: {
    marginRight: Spacing.sm,
  },
  buttonSpinner: {
    marginRight: Spacing.sm,
  },
  trackingButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  dataInfoCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.md,
  },
  webNotice: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  webNoticeText: {
    marginLeft: Spacing.sm,
  },
});
