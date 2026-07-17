import { ChevronRight, Edit3, ExternalLink, FileText, Fingerprint, Gift, Info, KeyRound, LogOut, Mail, Phone, ShieldCheck, User } from "lucide-react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { THEME } from "../styles/themeStyles";
import BiometricService from "../services/biometricService";
import { authService } from "../services/authService";

type Profile = { name: string; customerId?: string; email?: string; phoneNumber?: string };

export default function ProfileScreen({ onEditProfile, onSignOut, profile }: { onEditProfile: () => void; onSignOut: () => Promise<void>; profile: Profile }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [updatingBiometric, setUpdatingBiometric] = useState(false);

  useEffect(() => {
    void BiometricService.isEnabled().then(setBiometricEnabled);
  }, []);

  const updateBiometric = async (enabled: boolean) => {
    if (updatingBiometric) return;
    setUpdatingBiometric(true);
    try {
      if (!enabled) {
        await authService.disableBiometric();
        setBiometricEnabled(false);
        return;
      }
      await authService.enableBiometric();
      setBiometricEnabled(true);
      Alert.alert("Biometric unlock enabled", "You can use your fingerprint or Face ID the next time you unlock Taradas.");
    } catch (cause: any) {
      Alert.alert("Unable to update biometrics", cause?.errors?.[0]?.message || cause?.message || "Please try again.");
    } finally {
      setUpdatingBiometric(false);
    }
  };
  const confirmSignOut = () => Alert.alert("Sign out?", "You can securely unlock again with your MPIN on this device.", [
    { text: "Cancel", style: "cancel" },
    { text: "Sign Out", style: "destructive", onPress: async () => { setSigningOut(true); try { await onSignOut(); } finally { setSigningOut(false); } } },
  ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }} showsVerticalScrollIndicator={false}>
      <Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "800", letterSpacing: 1.5, marginBottom: 10 }}>MY ACCOUNT</Text>
      <Text style={{ color: THEME.colors.white, fontSize: 28, fontWeight: "800", marginBottom: 22 }}>Profile</Text>

      <View style={{ backgroundColor: "#17140F", borderRadius: 24, padding: 22, borderWidth: 1, borderColor: "#342D20", marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: "rgba(212,175,55,0.12)", borderWidth: 1, borderColor: THEME.colors.goldPrimary, alignItems: "center", justifyContent: "center" }}><User size={32} color={THEME.colors.goldPrimary} /></View>
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "800" }}>{profile.name}</Text><Text style={{ color: THEME.colors.goldMuted, marginTop: 5, fontSize: 13 }}>{profile.customerId || "Customer"}</Text></View>
          <View style={{ backgroundColor: "rgba(16,185,129,0.12)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 }}><Text style={{ color: "#34D399", fontSize: 11, fontWeight: "800" }}>ACTIVE</Text></View>
        </View>
      </View>

      <View style={{ backgroundColor: "#17140F", borderRadius: 20, paddingHorizontal: 18, borderWidth: 1, borderColor: "#2B261D", marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: "#2B261D" }}><Phone size={18} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>MOBILE NUMBER</Text><Text style={{ color: THEME.colors.white, fontWeight: "600" }}>{profile.phoneNumber || "—"}</Text></View></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: "#2B261D" }}><Mail size={18} color={THEME.colors.goldPrimary} /><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>EMAIL ADDRESS</Text><Text style={{ color: THEME.colors.white, fontWeight: "600" }} numberOfLines={1}>{profile.email || "—"}</Text></View></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17 }}><ShieldCheck size={18} color="#34D399" /><View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>KYC STATUS</Text><Text style={{ color: "#34D399", fontWeight: "700" }}>Aadhaar and PAN protected</Text></View></View>
      </View>

      <TouchableOpacity onPress={onEditProfile} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#211D15", padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: "#3B3222" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Edit3 size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Edit profile</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Update personal and address details</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/referral")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#211D15", padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: "#3B3222" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Gift size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Referral code</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Invite friends to save in gold</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/mpin-settings" as any)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#211D15", padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: "#3B3222" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><KeyRound size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Change MPIN</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Create and confirm a new 6-digit MPIN</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#211D15", padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: "#3B3222" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1, paddingRight: 12 }}>
          <Fingerprint size={21} color={THEME.colors.goldPrimary} />
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Biometric unlock</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Use fingerprint or Face ID to unlock</Text></View>
        </View>
        {updatingBiometric ? <ActivityIndicator color={THEME.colors.goldPrimary} /> : <Switch value={biometricEnabled} onValueChange={(value) => void updateBiometric(value)} trackColor={{ false: "#3B3222", true: "rgba(212,175,55,0.45)" }} thumbColor={biometricEnabled ? THEME.colors.goldPrimary : "#8B8375"} />}
      </View>

      <View style={{ backgroundColor: "#17140F", borderRadius: 18, borderWidth: 1, borderColor: "#302A20", overflow: "hidden", marginTop: 4, marginBottom: 14 }}>
        <TouchableOpacity onPress={() => router.push("/about")} style={{ flexDirection: "row", alignItems: "center", padding: 17, borderBottomWidth: 1, borderBottomColor: "#302A20" }}><Info size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>About us</Text><ChevronRight size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
        <TouchableOpacity onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/terms-and-conditions")} style={{ flexDirection: "row", alignItems: "center", padding: 17, borderBottomWidth: 1, borderBottomColor: "#302A20" }}><FileText size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>Terms & Conditions</Text><ExternalLink size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
        <TouchableOpacity onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/privacy-policy")} style={{ flexDirection: "row", alignItems: "center", padding: 17 }}><ShieldCheck size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>Privacy Policy</Text><ExternalLink size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
      </View>

      <TouchableOpacity onPress={confirmSignOut} disabled={signingOut} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 17, borderRadius: 18, borderWidth: 1, borderColor: "rgba(239,68,68,0.4)", backgroundColor: "rgba(239,68,68,0.06)", marginTop: 12 }}>
        {signingOut ? <ActivityIndicator color="#F87171" /> : <><LogOut size={19} color="#F87171" /><Text style={{ color: "#F87171", fontSize: 15, fontWeight: "800" }}>SIGN OUT</Text></>}
      </TouchableOpacity>
    </ScrollView>
  );
}
