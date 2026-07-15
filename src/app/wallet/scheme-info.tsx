// Complete fix for app/wallet/scheme-info.tsx
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SchemeInfoScreen from "../../screens/SchemeInfoScreen";
import { globalStyles, THEME } from "../../styles/themeStyles";
import React from "react";
import RouteErrorState from "../../components/RouteErrorState";
interface GoldScheme {
  _id: string;
  scheme_name: string;
  scheme_type: string;
  description: string;
  key_features: string[];
  installment_amount: number;
  total_installments: number;
  duration_months: number;
}

export default function SchemeInfoRoute() {
  const router = useRouter();

  const { scheme } = useLocalSearchParams<{ scheme?: string | string[] }>();

  let selectedScheme: GoldScheme | null = null;
  try { selectedScheme = scheme ? JSON.parse(Array.isArray(scheme) ? scheme[0] : scheme) : null; } catch { selectedScheme = null; }
  if (!selectedScheme) return <RouteErrorState title="Scheme unavailable" onBack={() => router.back()} />;

  return (
    // FIXED: Explicitly added backgroundColor to the wrapper to kill the white screen bug
    <SafeAreaView
      style={[
        globalStyles.safeArea,
        { backgroundColor: THEME.colors.background },
      ]}
      edges={["top", "left", "right"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={THEME.colors.background}
      />
      <SchemeInfoScreen schemeData={selectedScheme} />
    </SafeAreaView>
  );
}
