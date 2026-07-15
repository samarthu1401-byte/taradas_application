import React from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import CreateSchemeScreen from "../../screens/CreateSchemeScreen"; // Adjust path
import RouteErrorState from "../../components/RouteErrorState";

export default function SchemeCreateRoute() {
  const { scheme } = useLocalSearchParams();
  const router = useRouter();
  let schemeData;
  try { schemeData = scheme ? JSON.parse(Array.isArray(scheme) ? scheme[0] : (scheme as string)) : null; } catch { schemeData = null; }
  if (!schemeData) return <RouteErrorState title="Scheme unavailable" onBack={() => router.back()} />;

  return <CreateSchemeScreen schemeData={schemeData} />;
}
