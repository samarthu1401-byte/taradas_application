import React from "react";
import { Text, View } from "react-native";
import { accountStyles } from "../styles/themeStyles";

export default function AccountHeader({ user }: { user: any }) {
  return (
    <View style={accountStyles.headerContainer}>
      {/* Title added here */}
      <Text style={accountStyles.pageTitle}>MY Details</Text>

      <Text style={accountStyles.userName}>{user.name}</Text>
      <Text style={accountStyles.userId}>ID: {user.customerId}</Text>

      <View style={accountStyles.kycRow}>
        <Text style={accountStyles.kycLabel}>Aadhaar: Verified</Text>
        <Text style={accountStyles.kycLabel}>PAN: {user.pan ? "Verified" : "Not provided"}</Text>
      </View>
      <Text style={accountStyles.phone}>{user.phone}</Text>
    </View>
  );
}
