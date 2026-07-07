import { Tabs } from "expo-router";
import { Coins, Home, TrendingUp, User, Wallet } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // 1. Import the hook
import { globalStyles, THEME } from "../../styles/themeStyles";

export default function TabsLayout() {
  const insets = useSafeAreaInsets(); // 2. Get the device's exact bottom bezel/gesture bar height

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // 3. Combine your global styles with the dynamic insets
        tabBarStyle: [
          globalStyles.tabBarElement,
          {
            paddingBottom: insets.bottom, // Pushes the icons up
            height: 65 + insets.bottom, // Extends the dark background down (adjust '65' if needed)
          },
        ],

        tabBarActiveTintColor: THEME.colors.tabActive,
        tabBarInactiveTintColor: THEME.colors.tabInactive,
        tabBarLabelStyle: globalStyles.tabLabelStyle,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Home size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="sip"
        options={{
          title: "SIP",
          tabBarIcon: ({ color, size }) => (
            <TrendingUp size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="goldrate"
        options={{
          title: "Gold Rate",
          tabBarIcon: ({ color, size }) => (
            <Coins size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: "Wallet",
          tabBarIcon: ({ color, size }) => (
            <Wallet size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <User size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
     {/* <Tabs.Screen
  name="settings"
  options={{
    title: "Settings",
    tabBarIcon: ({ color, size }) => (
      <User size={size} color={color} strokeWidth={2} /> // Or use <Settings />
    ),
  }}
/> */}
    </Tabs>
  );
}
