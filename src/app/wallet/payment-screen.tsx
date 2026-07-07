import { useLocalSearchParams, useRouter } from "expo-router";
import PaymentScreen from "../../screens/PaymentScreen";
import React from "react";

export default function PaymentRoute() {
  const router = useRouter();
  const { scheme } = useLocalSearchParams();

  // If no data, just go back
  if (!scheme) return null;

  const schemeData = JSON.parse(scheme as string);

  return (
    <PaymentScreen
      customerScheme={schemeData}
      onBack={() => router.back()}
    />
  );
}