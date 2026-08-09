import { generateClient } from "aws-amplify/api";
import { ArrowLeft, Camera, LockKeyhole, Mail, Phone, User, UserRound } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, AlertButton, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useCustomerContext } from "../context/CustomerContext";
import { updateMyCustomer } from "../graphql/mutations";
import { globalStyles, THEME } from "../styles/themeStyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { avatarService } from "../services/avatarService";

export default function ProfileEditScreen({ onBack }: { onBack: () => void }) {
  const { customer, refresh, updateAvatar } = useCustomerContext();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: "", address: "", city: "", pincode: "" });

  useEffect(() => {
    if (customer) setProfile({ name: customer.name || "", address: customer.address || "", city: customer.city || "", pincode: customer.pincode || "" });
  }, [customer]);

  const handleAvatarPress = () => {
    const options: AlertButton[] = [
      { text: "Choose from Gallery", onPress: () => void (async () => { const uri = await avatarService.pickImage(); if (uri) await updateAvatar(uri); })() },
      { text: "Take Photo", onPress: () => void (async () => { const uri = await avatarService.takePhoto(); if (uri) await updateAvatar(uri); })() },
    ];
    if (customer?.avatarUrl) {
      options.push({ text: "Remove Photo", style: "destructive", onPress: () => void updateAvatar(null) });
    }
    options.push({ text: "Cancel", style: "cancel" });

    Alert.alert("Profile Photo", "Choose an option to update your profile photo", options);
  };

  const save = async () => {
    if (!profile.name.trim() || !profile.address.trim() || !profile.city.trim() || !/^\d{6}$/.test(profile.pincode)) {
      Alert.alert("Check your details", "Name, address, city, and a 6-digit pincode are required.");
      return;
    }
    setSaving(true);
    try {
      await generateClient().graphql({
        query: updateMyCustomer,
        variables: {
          input: {
            name: profile.name.trim(),
            address: profile.address.trim(),
            city: profile.city.trim(),
            pincode: profile.pincode,
          },
        },
        authMode: "userPool",
      });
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
        style={{ color: THEME.colors.white, borderWidth: 1, borderColor: THEME.colors.border, backgroundColor: THEME.colors.cardBg, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 15, fontSize: 15 }}
      />
    </View>
  );

  const [imageError, setImageError] = useState(false);
  useEffect(() => { setImageError(false); }, [customer?.avatarUrl]);

  return (
    <ScrollView style={{ backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 48 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <TouchableOpacity onPress={onBack} style={{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: THEME.colors.surface }}><ArrowLeft size={21} color={THEME.colors.goldPrimary} /></TouchableOpacity>
        <View><Text style={[globalStyles.userNameText, { marginTop: 0, fontSize: 23 }]}>Edit profile</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Keep your account information current</Text></View>
      </View>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 18, alignItems: "center" }}>
        <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8} style={{ position: "relative", marginBottom: 10 }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: "rgba(212,175,55,0.12)", borderWidth: 2, borderColor: THEME.colors.goldPrimary, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            {customer?.avatarUrl && !imageError ? (
              <Image source={{ uri: customer.avatarUrl }} style={{ width: 84, height: 84, borderRadius: 42 }} resizeMode="cover" onError={() => setImageError(true)} />
            ) : (
              <User size={42} color={THEME.colors.goldPrimary} />
            )}
          </View>
          <View style={{ position: "absolute", bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: THEME.colors.goldPrimary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: THEME.colors.cardBg }}>
            <Camera size={14} color={THEME.colors.black} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleAvatarPress}><Text style={{ color: THEME.colors.goldPrimary, fontSize: 13, fontWeight: "700" }}>Change Profile Photo</Text></TouchableOpacity>
      </View>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 18 }}><UserRound size={18} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontWeight: "800", fontSize: 16 }}>Personal details</Text></View>
        {field("FULL NAME", "name")}
        {field("ADDRESS", "address")}
        <View style={{ flexDirection: "row", gap: 12 }}><View style={{ flex: 1 }}>{field("CITY", "city")}</View><View style={{ width: 116 }}>{field("PINCODE", "pincode", "number-pad")}</View></View>
      </View>

      <View style={{ padding: 18, borderRadius: 20, backgroundColor: THEME.colors.surface, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 22 }}>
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




