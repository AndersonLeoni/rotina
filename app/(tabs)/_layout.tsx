import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "@/components/ritmo-ui";
import { TrackerProvider } from "@/lib/tracker-store";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 7);
  return (
    <TrackerProvider>
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.cyan,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: styles.label,
        tabBarStyle: { height: 58 + bottom, paddingTop: 6, paddingBottom: bottom, backgroundColor: COLORS.card, borderTopColor: COLORS.line, borderTopWidth: StyleSheet.hairlineWidth },
      }}>
        <Tabs.Screen name="index" options={{ title: "Check-in", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-check" color={typeof color === "string" ? color : COLORS.text} size={size} /> }} />
        <Tabs.Screen name="check-in" options={{ title: "Treinos", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="heart-pulse" color={typeof color === "string" ? color : COLORS.text} size={size} /> }} />
        <Tabs.Screen name="curso" options={{ href: null }} />
        <Tabs.Screen name="roadmap" options={{ title: "Roadmap", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="map-marker-path" color={typeof color === "string" ? color : COLORS.text} size={size} /> }} />
        <Tabs.Screen name="habitos" options={{ title: "Hábitos", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="leaf" color={typeof color === "string" ? color : COLORS.text} size={size} /> }} />
        <Tabs.Screen name="leituras" options={{ title: "Biblioteca", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="bookshelf" color={typeof color === "string" ? color : COLORS.text} size={size} /> }} />
      </Tabs>
    </TrackerProvider>
  );
}

const styles = StyleSheet.create({ label: { fontSize: 8, fontWeight: "800", marginTop: 1 } });
