import React from "react";
import { Pressable, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import HomeScreen from "@/screens/HomeScreen";
import TrackingScreen from "@/screens/TrackingScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import HistoryScreen from "@/screens/HistoryScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";
import { Spacing } from "@/constants/theme";

export type RootStackParamList = {
  Home: undefined;
  Tracking: { videoUri: string };
  Settings: undefined;
  History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }) => ({
          headerTitle: () => <HeaderTitle title="Video Tracker" />,
          headerRight: () => (
            <View style={{ flexDirection: "row", gap: Spacing.md }}>
              <Pressable
                onPress={() => navigation.navigate("History")}
                hitSlop={8}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  padding: Spacing.xs,
                })}
              >
                <Feather name="clock" size={22} color={theme.text} />
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate("Settings")}
                hitSlop={8}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  padding: Spacing.xs,
                })}
              >
                <Feather name="settings" size={22} color={theme.text} />
              </Pressable>
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="Tracking"
        component={TrackingScreen}
        options={({ navigation }) => ({
          headerTitle: "Tracking",
          headerRight: () => (
            <View style={{ flexDirection: "row", gap: Spacing.md }}>
              <Pressable
                onPress={() => navigation.navigate("History")}
                hitSlop={8}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  padding: Spacing.xs,
                })}
              >
                <Feather name="clock" size={22} color={theme.text} />
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate("Settings")}
                hitSlop={8}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  padding: Spacing.xs,
                })}
              >
                <Feather name="settings" size={22} color={theme.text} />
              </Pressable>
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          headerTitle: "Tracking History",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={({ navigation }) => ({
          headerTitle: "Settings",
          presentation: "modal",
          headerLeft: () => (
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={8}
              style={({ pressed }) => ({
                opacity: pressed ? 0.6 : 1,
                padding: Spacing.xs,
              })}
            >
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
          ),
        })}
      />
    </Stack.Navigator>
  );
}
