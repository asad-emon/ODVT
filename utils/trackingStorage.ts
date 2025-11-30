import AsyncStorage from "@react-native-async-storage/async-storage";
import { TrackingColor } from "@/constants/theme";

export interface TrackingSession {
  id: string;
  createdAt: number;
  videoUri: string;
  color: TrackingColor;
  tolerance: number;
  duration: number;
  frameCount: number;
  objectsDetected: number;
  dataPoints: TrackingDataPoint[];
}

export interface TrackingDataPoint {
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

const STORAGE_KEY = "@video_tracker/tracking_history";
const MAX_SESSIONS = 20;

export async function saveTrackingSession(session: TrackingSession): Promise<void> {
  try {
    const existingSessions = await getTrackingSessions();
    const updatedSessions = [session, ...existingSessions].slice(0, MAX_SESSIONS);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
  } catch (error) {
    console.log("Failed to save tracking session:", error);
    throw error;
  }
}

export async function getTrackingSessions(): Promise<TrackingSession[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data) as TrackingSession[];
    }
    return [];
  } catch (error) {
    console.log("Failed to load tracking sessions:", error);
    return [];
  }
}

export async function deleteTrackingSession(sessionId: string): Promise<void> {
  try {
    const sessions = await getTrackingSessions();
    const updatedSessions = sessions.filter((s) => s.id !== sessionId);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSessions));
  } catch (error) {
    console.log("Failed to delete tracking session:", error);
    throw error;
  }
}

export async function clearTrackingHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.log("Failed to clear tracking history:", error);
    throw error;
  }
}

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${seconds}s`;
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return `Today at ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } else if (diffDays === 1) {
    return `Yesterday at ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: "long", hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}
