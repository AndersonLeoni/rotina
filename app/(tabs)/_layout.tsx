import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TrackerProvider } from "@/lib/tracker-store";
import { COLORS } from "@/components/ritmo-ui";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 9 : Math.max(insets.bottom, 7);
  return (
    <TrackerProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: COLORS.coral,
          tabBarInactiveTintColor: "#858B90",
          tabBarLabelStyle: styles.label,
          tabBarStyle: {
            height: 57 + bottomPadding,
            paddingTop: 7,
            paddingBottom: bottomPadding,
            backgroundColor: "#FFFFFF",
            borderTopColor: "#E5E1D9",
            borderTopWidth: StyleSheet.hairlineWidth,
          },
        }}
      >
        <Tabs.Screen name="index" options={{ title: "Hoje", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="calendar-today" color={typeof color === "string" ? color : COLORS.ink} size={size} /> }} />
        <Tabs.Screen name="check-in" options={{ title: "Check-in", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="heart-pulse" color={typeof color === "string" ? color : COLORS.ink} size={size} /> }} />
        <Tabs.Screen name="curso" options={{ title: "Curso.dev", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="school-outline" color={typeof color === "string" ? color : COLORS.ink} size={size} /> }} />
        <Tabs.Screen name="roadmap" options={{ title: "Roadmap", tabBarIcon: ({ color, size }) => <MaterialCommunityIcons name="map-outline" color={typeof color === "string" ? color : COLORS.ink} size={size} /> }} />
      </Tabs>
    </TrackerProvider>
  );
}

const styles = StyleSheet.create({ label: { fontSize: 10, fontWeight: "700", marginTop: 1 } });
