import { useRouter } from "expo-router";
import React from "react";
import { Alert, StatusBar, View } from "react-native";
import { useCustomerContext } from "../context/CustomerContext";
import MpinEntryScreen from "../screens/MpinEntryScreen";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";

export default function MpinSettingsRoute() {
  const router = useRouter();
  const { customer } = useCustomerContext();

  return (
    <View style={globalStyles.rootContainer}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
      <MpinEntryScreen
        title="Change MPIN"
        subtitle="Create a new 6-digit MPIN for this device."
        actionLabel="UPDATE MPIN"
        confirmEntry
        onBack={() => router.back()}
        onSubmit={async (mpin) => {
          if (!customer?.customerId) throw new Error("Customer account is unavailable.");
          await authService.updateMpin(customer.customerId, mpin);
          Alert.alert("MPIN updated", "Your new MPIN is ready to use.", [{ text: "Done", onPress: () => router.back() }]);
        }}
      />
    </View>
  );
}
