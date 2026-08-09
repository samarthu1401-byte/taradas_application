import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import SchemeDetailScreen from "../../screens/SchemeDetailScreen";
import { globalStyles } from "../../styles/themeStyles";
import React from "react";
import ThemedStatusBar from "../../components/ThemedStatusBar";

export default function SchemeDetailRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={globalStyles.safeArea}
      edges={["top", "left", "right"]}
    >
      <ThemedStatusBar />

      <SchemeDetailScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
