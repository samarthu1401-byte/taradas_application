import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import CreateSchemeScreen from "../../screens/CreateSchemeScreen";
import React from "react";
import { globalStyles, THEME } from "../../styles/themeStyles";
import RouteErrorState from "../../components/RouteErrorState";
import ThemedStatusBar from "../../components/ThemedStatusBar";

export default function SchemeEnrollRoute() {
  const router = useRouter();
  const { scheme } = useLocalSearchParams<{ scheme?: string | string[] }>();

  let schemeData;
  try { schemeData = scheme ? JSON.parse(Array.isArray(scheme) ? scheme[0] : scheme) : null; } catch { schemeData = null; }
  if (!schemeData) return <RouteErrorState title="Enrollment unavailable" onBack={() => router.back()} />;

  return (
    <SafeAreaView
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]}
      edges={["top", "left", "right"]}
    >
      <ThemedStatusBar />
      <CreateSchemeScreen schemeData={schemeData} />
    </SafeAreaView>
  );
}
