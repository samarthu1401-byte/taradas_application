import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SchemeDetailScreen from "../../screens/SchemeDetailScreen";
import { globalStyles, THEME } from "../../styles/themeStyles";
import React from "react";

export default function SchemeDetailRoute() {
  const router = useRouter();
  const { name, total } = useLocalSearchParams<{
    name: string;
    total: string;
  }>();

  return (
    <SafeAreaView
      style={globalStyles.safeArea}
      edges={["top", "left", "right"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={THEME.colors.background}
      />

      <SchemeDetailScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
