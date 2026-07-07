import { useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import CreateSchemeScreen from "../../screens/CreateSchemeScreen";
import React from "react";

export default function SchemeEnrollRoute() {
  const router = useRouter();
  const { scheme } = useLocalSearchParams();

  // If no data, just go back
  if (!scheme) return null;

  const schemeData = JSON.parse(scheme as string);

  return (
    <View style={styles.container}>
      <CreateSchemeScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
});
