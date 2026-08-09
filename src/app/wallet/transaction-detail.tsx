import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import TransactionDetailScreen from "../../screens/TransactionDetailScreen";
import { globalStyles } from "../../styles/themeStyles";
import React from "react";
import ThemedStatusBar from "../../components/ThemedStatusBar";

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
    paymentId?: string;
  }>();

  return (
    <SafeAreaView
      style={globalStyles.safeArea}
      edges={["top", "left", "right"]}
    >
      <ThemedStatusBar />

      <TransactionDetailScreen
        id={params.id ?? ""}
        schemeName={params.schemeName ?? ""}
        date={params.date ?? ""}
        amount={params.amount ?? ""}
        status={params.status ?? ""}
        orderId={params.orderId ?? ""}
        installmentsCovered={params.installmentsCovered ?? "0"}
        paymentId={params.paymentId ?? ""}
        onBack={() => router.back()}
      />
    </SafeAreaView>
  );
}
