import React, { useState, useCallback } from "react";
import { 
  StyleSheet, 
  View, 
  FlatList, 
  Pressable, 
  Platform,
  Alert,
  RefreshControl,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Colors, TrackingColors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import {
  TrackingSession,
  getTrackingSessions,
  deleteTrackingSession,
  formatDuration,
  formatDate,
} from "@/utils/trackingStorage";

type HistoryScreenProps = NativeStackScreenProps<RootStackParamList, "History">;

export default function HistoryScreen({ navigation }: HistoryScreenProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  
  const [sessions, setSessions] = useState<TrackingSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadSessions = useCallback(async () => {
    try {
      const data = await getTrackingSessions();
      setSessions(data);
    } catch (error) {
      console.log("Failed to load sessions:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [loadSessions])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadSessions();
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Alert.alert(
      "Delete Session",
      "Are you sure you want to delete this tracking session?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteTrackingSession(sessionId);
              setSessions((prev) => prev.filter((s) => s.id !== sessionId));
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
            } catch (error) {
              Alert.alert("Error", "Failed to delete session.");
            }
          },
        },
      ]
    );
  };

  const generateCSV = (session: TrackingSession): string => {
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

    const rows = session.dataPoints.map((point) =>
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

  const handleExportSession = async (session: TrackingSession) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      const csv = generateCSV(session);
      const timestamp = new Date(session.createdAt).toISOString().replace(/[:.]/g, "-");
      const filename = `tracking-${session.color}-${timestamp}.csv`;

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
      Alert.alert("Export Failed", "Could not export tracking data.");
    }
  };

  const renderSession = ({ item }: { item: TrackingSession }) => {
    const colorConfig = TrackingColors[item.color];
    
    return (
      <View 
        style={[
          styles.sessionCard, 
          Shadows.card,
          { backgroundColor: isDark ? Colors.dark.backgroundDefault : Colors.light.backgroundDefault }
        ]}
      >
        <View style={styles.sessionHeader}>
          <View style={styles.colorBadge}>
            <View style={[styles.colorDot, { backgroundColor: colorConfig.stroke }]} />
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              {colorConfig.label} Tracking
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {formatDate(item.createdAt)}
          </ThemedText>
        </View>

        <View style={styles.sessionStats}>
          <View style={styles.statItem}>
            <Feather name="clock" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={[styles.statText, { color: theme.textSecondary }]}>
              {formatDuration(item.duration)}
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <Feather name="layers" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={[styles.statText, { color: theme.textSecondary }]}>
              {item.frameCount} frames
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <Feather name="target" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={[styles.statText, { color: theme.textSecondary }]}>
              {item.objectsDetected} objects
            </ThemedText>
          </View>
        </View>

        <View style={styles.sessionMeta}>
          <View style={[styles.toleranceBadge, { backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary }]}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Tolerance: {item.tolerance}%
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {item.dataPoints.length} data points
          </ThemedText>
        </View>

        <View style={styles.sessionActions}>
          <Pressable
            onPress={() => handleExportSession(item)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Feather name="download" size={16} color={colorConfig.stroke} />
            <ThemedText type="small" style={{ marginLeft: Spacing.xs, color: colorConfig.stroke }}>
              Export
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => handleDeleteSession(item.id)}
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: isDark ? Colors.dark.backgroundSecondary : Colors.light.backgroundSecondary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Feather name="trash-2" size={16} color={isDark ? Colors.dark.error : Colors.light.error} />
            <ThemedText type="small" style={{ marginLeft: Spacing.xs, color: isDark ? Colors.dark.error : Colors.light.error }}>
              Delete
            </ThemedText>
          </Pressable>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Feather name="database" size={48} color={theme.textDisabled} />
      <ThemedText type="h3" style={[styles.emptyTitle, { color: theme.textSecondary }]}>
        No Tracking History
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        Your tracking sessions will appear here.{"\n"}Start tracking a video to create your first session.
      </ThemedText>
      <Pressable
        onPress={() => navigation.navigate("Home")}
        style={({ pressed }) => [
          styles.emptyButton,
          Shadows.button,
          {
            backgroundColor: isDark ? Colors.dark.success : Colors.light.success,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Feather name="video" size={18} color="#FFFFFF" style={{ marginRight: Spacing.sm }} />
        <ThemedText style={styles.emptyButtonText}>
          Select a Video
        </ThemedText>
      </Pressable>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={renderSession}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          },
          sessions.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={isLoading ? null : renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.textSecondary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  sessionCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  colorBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  sessionStats: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    marginLeft: Spacing.xs,
  },
  sessionMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  toleranceBadge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  sessionActions: {
    flexDirection: "row",
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: Spacing.md,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: Spacing["3xl"],
  },
  emptyTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    lineHeight: 22,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.full,
    marginTop: Spacing["2xl"],
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
