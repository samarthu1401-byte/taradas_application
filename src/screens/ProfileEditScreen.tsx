import { generateClient } from "aws-amplify/api";
import { ArrowLeft, LockKeyhole, Mail, Phone, UserRound } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useCustomerContext } from "../context/CustomerContext";
import { updateMyCustomer } from "../graphql/mutations";
import { globalStyles, THEME } from "../styles/themeStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileEditScreen({ onBack }: { onBack: () => void }) {
  const { customer, refresh } = useCustomerContext();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: "", address: "", city: "", pincode: "" });

  useEffect(() => {
    if (customer) setProfile({ name: customer.name || "", address: customer.address || "", city: customer.city || "", pincode: customer.pincode || "" });
  }, [customer]);

  const save = async () => {
    if (!profile.name.trim() || !profile.address.trim() || !profile.city.trim() || !/^\d{6}$/.test(profile.pincode)) {
      Alert.alert("Check your details", "Name, address, city, and a 6-digit pincode are required.");
      return;
    }
    setSaving(true);
    try {
      await generateClient().graphql({ query: updateMyCustomer, variables: { input: { name: profile.name.trim(), address: profile.address.trim(), city: profile.city.trim(), pincode: profile.pincode } }, authMode: "userPool" });
      await refresh();
      Alert.alert("Profile updated", "Your details were saved successfully.", [{ text: "Done", onPress: onBack }]);
    } catch (cause: any) {
      Alert.alert("Unable to update profile", cause?.errors?.[0]?.message || cause?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const field = (label: string, key: keyof typeof profile, keyboardType: "default" | "number-pad" = "default") => (
    <View style={{ marginBottom: 15 }}>
      <Text style={[globalStyles.cardLabel, { marginBottom: 8 }]}>{label}</Text>
      <TextInput
        value={profile[key]}
        onChangeText={(value) => setProfile((current) => ({ ...current, [key]: key === "pincode" ? value.replace(/\D/g, "").slice(0, 6) : value }))}
        keyboardType={keyboardType}
        placeholderTextColor="#6F6759"
        style={{ color: THEME.colors.white, borderWidth: 1, borderColor: "#3A3428", backgroundColor: "#100E0A", borderRadius: 14, paddingHorizontal: 16, paddingVertical: 15, fontSize: 15 }}
      />
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 48 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <TouchableOpacity onPress={onBack} style={{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: "#211D15" }}><ArrowLeft size={21} color={THEME.colors.goldPrimary} /></TouchableOpacity>
        <View><Text style={[globalStyles.userNameText, { marginTop: 0, fontSize: 23 }]}>Edit profile</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Keep your account information current</Text></View>
      </View>

      <View style={{ backgroundColor: "#17140F", borderRadius: 22, padding: 18, borderWidth: 1, borderColor: "#302A20", marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 18 }}><UserRound size={18} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontWeight: "800", fontSize: 16 }}>Personal details</Text></View>
        {field("FULL NAME", "name")}
        {field("ADDRESS", "address")}
        <View style={{ flexDirection: "row", gap: 12 }}><View style={{ flex: 1 }}>{field("CITY", "city")}</View><View style={{ width: 116 }}>{field("PINCODE", "pincode", "number-pad")}</View></View>
      </View>

      <View style={{ padding: 18, borderRadius: 20, backgroundColor: "#211D15", borderWidth: 1, borderColor: "#3B3222", marginBottom: 22 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14 }}><LockKeyhole size={18} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontWeight: "800", fontSize: 16 }}>Verified details</Text></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}><Mail size={16} color={THEME.colors.goldMuted} /><Text style={{ color: THEME.colors.textSecondary, flex: 1 }} numberOfLines={1}>{customer?.email}</Text></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 }}><Phone size={16} color={THEME.colors.goldMuted} /><Text style={{ color: THEME.colors.textSecondary }}>{customer?.phoneNumber}</Text></View>
        <Text style={{ color: THEME.colors.textSecondary, lineHeight: 19, fontSize: 12 }}>Email, mobile number, Aadhaar, and PAN are protected. Contact the administrator for verified identity updates.</Text>
      </View>

      <TouchableOpacity style={[globalStyles.glowButton, saving && globalStyles.glowButtonDisabled]} onPress={save} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={globalStyles.glowButtonText}>SAVE CHANGES</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}
