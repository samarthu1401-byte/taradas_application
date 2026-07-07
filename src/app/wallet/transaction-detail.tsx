import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TransactionDetailScreen from "../../screens/TransactionDetailScreen";
import { globalStyles, THEME } from "../../styles/themeStyles";
import React from "react";

export default function TransactionDetailRoute() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    id: string;
    schemeName: string;
    date: string;
    amount: string;
    status: string;
    orderId: string;
    installmentsCovered: string;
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

      <TransactionDetailScreen
        id={params.id ?? ""}
        schemeName={params.schemeName ?? ""}
        date={params.date ?? ""}
        amount={params.amount ?? ""}
        status={params.status ?? ""}
        orderId={params.orderId ?? ""}
        installmentsCovered={params.installmentsCovered ?? "0"}
        onBack={() => router.back()}
      />
    </SafeAreaView>
  );
}