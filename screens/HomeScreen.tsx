import React, { useState } from "react";
import { StyleSheet, View, Platform, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { StatusCard } from "@/components/StatusCard";
import Spacer from "@/components/Spacer";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { theme, isDark } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("Awaiting video upload...");
  const [permission, requestPermission] = ImagePicker.useMediaLibraryPermissions();

  const handleUpload = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        setStatus("Permission required to access videos");
        return;
      }
    }

    setIsLoading(true);
    setStatus("Opening video library...");

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled) {
        setStatus("Awaiting video upload...");
        setIsLoading(false);
        return;
      }

      const videoUri = result.assets[0].uri;
      setStatus("Video loaded successfully!");
      
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      setTimeout(() => {
        navigation.navigate("Tracking", { videoUri });
        setStatus("Awaiting video upload...");
        setIsLoading(false);
      }, 500);
    } catch (error) {
      setStatus("Failed to load video. Please try again.");
      setIsLoading(false);
    }
  };

  const renderPermissionRequest = () => {
    if (!permission) {
      return (
        <View style={styles.permissionContainer}>
          <ActivityIndicator size="small" color={theme.link} />
        </View>
      );
    }

    if (!permission.granted && permission.status === "denied" && !permission.canAskAgain) {
      return (
        <StatusCard 
          message="Video access required. Please enable in Settings."
          type="error"
        />
      );
    }

    return null;
  };

  return (
    <ScreenScrollView contentContainerStyle={styles.container}>
      <View style={styles.heroSection}>
        <View style={[styles.iconContainer, { backgroundColor: isDark ? Colors.dark.backgroundDefault : Colors.light.backgroundDefault }]}>
          <Feather name="video" size={48} color={theme.link} />
        </View>
        <Spacer height={Spacing["2xl"]} />
        <ThemedText type="h1" style={styles.title}>
          On-Device Video Tracker
        </ThemedText>
        <Spacer height={Spacing.md} />
        <ThemedText 
          type="body" 
          style={[styles.subtitle, { color: theme.textSecondary }]}
        >
          Track green objects in your videos using color detection
        </ThemedText>
      </View>

      <Spacer height={Spacing["3xl"]} />

      <View style={styles.uploadSection}>
        <ThemedText type="h4" style={styles.stepLabel}>
          1. Upload Video (MOV/MP4)
        </ThemedText>
        <Spacer height={Spacing.lg} />
        
        {renderPermissionRequest()}
        
        <Button 
          onPress={handleUpload} 
          disabled={isLoading}
          icon={isLoading ? undefined : "upload-cloud"}
        >
          {isLoading ? "Loading..." : "Upload Video"}
        </Button>
      </View>

      <Spacer height={Spacing["2xl"]} />

      <StatusCard message={status} showSpinner={isLoading} />

      <Spacer height={Spacing["3xl"]} />

      <View style={styles.instructionsContainer}>
        <ThemedText type="small" style={[styles.instructionText, { color: theme.textSecondary }]}>
          After uploading, the app will analyze your video frame-by-frame to detect and track green-colored objects.
        </ThemedText>
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  heroSection: {
    alignItems: "center",
    width: "100%",
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius["2xl"],
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  uploadSection: {
    width: "100%",
    alignItems: "center",
  },
  stepLabel: {
    textAlign: "center",
  },
  permissionContainer: {
    padding: Spacing.lg,
  },
  instructionsContainer: {
    width: "100%",
    paddingHorizontal: Spacing.lg,
  },
  instructionText: {
    textAlign: "center",
  },
});
