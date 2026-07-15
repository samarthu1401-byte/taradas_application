import { useLocalSearchParams, useRouter } from "expo-router";
import PaymentScreen from "../../screens/PaymentScreen";
import React from "react";
import RouteErrorState from "../../components/RouteErrorState";

export default function PaymentRoute() {
  const router = useRouter();
  const { scheme } = useLocalSearchParams<{ scheme?: string | string[] }>();

  let schemeData;
  try { schemeData = scheme ? JSON.parse(Array.isArray(scheme) ? scheme[0] : scheme) : null; } catch { schemeData = null; }
  if (!schemeData) return <RouteErrorState title="Payment unavailable" onBack={() => router.back()} />;

  return (
    <PaymentScreen
      customerScheme={schemeData}
      onBack={() => router.back()}
    />
  );
}
