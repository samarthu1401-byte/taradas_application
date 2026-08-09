import { Bell, Camera, ChevronRight, Edit3, ExternalLink, FileText, Fingerprint, Gift, Headphones, Info, KeyRound, LogOut, Mail, Moon, Phone, ShieldAlert, ShieldCheck, Smartphone, Sun, Trash2, User } from "lucide-react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, AlertButton, Image, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { THEME } from "../styles/themeStyles";
import BiometricService, { isUserCancelError } from "../services/biometricService";
import { authService } from "../services/authService";
import NotificationService from "../services/notificationService";
import CustomerSchemeService from "../services/customerSchemeService";
import { useThemeContext } from "../context/ThemeContext";
import { useCustomerContext } from "../context/CustomerContext";
import { avatarService } from "../services/avatarService";

type Profile = { name: string; customerId?: string; email?: string; phoneNumber?: string; avatarUrl?: string | null };
type SecurityDevice = { deviceId: string; deviceName: string; platform: string; appVersion?: string | null; current: boolean; biometricEnabled: boolean; failedAttempts: number; lockedUntil?: string | null; createdAt?: string | null; lastActiveAt?: string | null };

export default function ProfileScreen({ onEditProfile, onSignOut, profile }: { onEditProfile: () => void; onSignOut: () => Promise<void>; profile: Profile }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark, toggleTheme } = useThemeContext();
  const { customer, updateAvatar } = useCustomerContext();
  const colors = THEME.colors;
  const [signingOut, setSigningOut] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [updatingBiometric, setUpdatingBiometric] = useState(false);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [updatingReminders, setUpdatingReminders] = useState(false);
  const [devices, setDevices] = useState<SecurityDevice[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [devicesExpanded, setDevicesExpanded] = useState(false);
  const [revokingDeviceId, setRevokingDeviceId] = useState<string | null>(null);
  const loadDevices = useCallback(async () => { setDevicesLoading(true); try { setDevices(await authService.getDevices()); } catch { setDevices([]); } finally { setDevicesLoading(false); } }, []);

  const activeAvatarUrl = customer?.avatarUrl || profile.avatarUrl;

  const handleAvatarPress = () => {
    const options: AlertButton[] = [
      { text: "Choose from Gallery", onPress: () => void (async () => { const uri = await avatarService.pickImage(); if (uri) await updateAvatar(uri); })() },
      { text: "Take Photo", onPress: () => void (async () => { const uri = await avatarService.takePhoto(); if (uri) await updateAvatar(uri); })() },
    ];
    if (activeAvatarUrl) {
      options.push({ text: "Remove Photo", style: "destructive", onPress: () => void updateAvatar(null) });
    }
    options.push({ text: "Cancel", style: "cancel" });

    Alert.alert("Profile Photo", "Choose an option to update your profile photo", options);
  };

  useEffect(() => {
    void BiometricService.isEnabled().then(setBiometricEnabled);
    void NotificationService.isEnabled().then(setRemindersEnabled);
    void loadDevices();
  }, [loadDevices]);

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
      if (isUserCancelError(cause)) {
        setBiometricEnabled(false);
        return;
      }
      Alert.alert("Unable to update biometrics", cause?.errors?.[0]?.message || cause?.message || "Please try again.");
    } finally {
      setUpdatingBiometric(false);
    }
  };
  const updateReminders = async (enabled: boolean) => {
    setUpdatingReminders(true);
    try {
      if (enabled) await NotificationService.enable(CustomerSchemeService.getCustomerSchemes());
      else await NotificationService.disable();
      setRemindersEnabled(enabled);
    } catch (cause: any) { Alert.alert("Unable to update reminders", cause?.message || "Please try again."); }
    finally { setUpdatingReminders(false); }
  };
  const confirmSignOut = () => Alert.alert("Sign out?", "You can securely unlock again with your MPIN on this device.", [
    { text: "Cancel", style: "cancel" },
    { text: "Sign Out", style: "destructive", onPress: async () => { setSigningOut(true); try { await onSignOut(); } finally { setSigningOut(false); } } },
  ]);

  const [imageError, setImageError] = useState(false);
  useEffect(() => { setImageError(false); }, [activeAvatarUrl]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 48 }} showsVerticalScrollIndicator={false}>
      <Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "800", letterSpacing: 1.5, marginBottom: 10 }}>MY ACCOUNT</Text>
      <Text style={{ color: THEME.colors.white, fontSize: 28, fontWeight: "800", marginBottom: 22 }}>Profile</Text>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 24, padding: 22, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8} style={{ position: "relative" }}>
            <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: "rgba(212,175,55,0.12)", borderWidth: 1.5, borderColor: THEME.colors.goldPrimary, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {activeAvatarUrl && !imageError ? (
                <Image source={{ uri: activeAvatarUrl }} style={{ width: 68, height: 68, borderRadius: 34 }} resizeMode="cover" onError={() => setImageError(true)} />
              ) : (
                <User size={32} color={THEME.colors.goldPrimary} />
              )}
            </View>
            <View style={{ position: "absolute", bottom: 0, right: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: THEME.colors.goldPrimary, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: THEME.colors.cardBg }}>
              <Camera size={12} color={THEME.colors.black} />
            </View>
          </TouchableOpacity>
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "800" }}>{profile.name}</Text><Text style={{ color: THEME.colors.goldMuted, marginTop: 5, fontSize: 13 }}>{profile.customerId || "Customer"}</Text></View>
          <View style={{ backgroundColor: "rgba(16,185,129,0.12)", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 }}><Text style={{ color: "#34D399", fontSize: 11, fontWeight: "800" }}>ACTIVE</Text></View>
        </View>
      </View>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 20, paddingHorizontal: 18, borderWidth: 1, borderColor: THEME.colors.borderDark, marginBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: THEME.colors.borderDark }}><Phone size={18} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>MOBILE NUMBER</Text><Text style={{ color: THEME.colors.white, fontWeight: "600" }}>{profile.phoneNumber || "—"}</Text></View></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: THEME.colors.borderDark }}><Mail size={18} color={THEME.colors.goldPrimary} /><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>EMAIL ADDRESS</Text><Text style={{ color: THEME.colors.white, fontWeight: "600" }} numberOfLines={1}>{profile.email || "—"}</Text></View></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 17 }}><ShieldCheck size={18} color="#34D399" /><View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginBottom: 3 }}>KYC STATUS</Text><Text style={{ color: "#34D399", fontWeight: "700" }}>Aadhaar and PAN protected</Text></View></View>
      </View>

      <TouchableOpacity onPress={onEditProfile} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Edit3 size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Edit profile</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Update personal and address details</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/referral")} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Gift size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Referral code</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Invite friends to save in gold</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/mpin-settings" as any)} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><KeyRound size={20} color={THEME.colors.goldPrimary} /><View><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Change MPIN</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Create and confirm a new 6-digit MPIN</Text></View></View><ChevronRight size={20} color={THEME.colors.goldPrimary} />
      </TouchableOpacity>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1, paddingRight: 12 }}>
          <Fingerprint size={21} color={THEME.colors.goldPrimary} />
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Biometric unlock</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Use fingerprint or Face ID to unlock</Text></View>
        </View>
        {updatingBiometric ? <ActivityIndicator color={THEME.colors.goldPrimary} /> : <Switch value={biometricEnabled} onValueChange={(value) => void updateBiometric(value)} trackColor={{ false: THEME.colors.border, true: "rgba(212,175,55,0.45)" }} thumbColor={biometricEnabled ? THEME.colors.goldPrimary : "#8B8375"} />}
      </View>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 18, borderWidth: 1, borderColor: THEME.colors.border, padding: 18, marginBottom: 14 }}>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: devicesExpanded }} onPress={() => setDevicesExpanded((current) => !current)} activeOpacity={0.75} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><ShieldAlert size={21} color={devices.some((device) => device.failedAttempts) ? THEME.colors.danger : THEME.colors.success} /><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Trusted devices</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>{devicesLoading ? "Checking secure devices..." : `${devices.length} device${devices.length === 1 ? "" : "s"} | Tap to ${devicesExpanded ? "collapse" : "review"}`}</Text></View><ChevronRight size={19} color={THEME.colors.goldPrimary} style={{ transform: [{ rotate: devicesExpanded ? "90deg" : "0deg" }] }} /></TouchableOpacity>
        {devicesExpanded && (devicesLoading ? <ActivityIndicator style={{ marginVertical: 22 }} color={THEME.colors.goldPrimary} /> : devices.map((device) => <View key={device.deviceId} style={{ marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: THEME.colors.border }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 11 }}><View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: device.current ? "rgba(212,175,55,0.14)" : THEME.colors.surface, alignItems: "center", justifyContent: "center" }}><Smartphone size={19} color={device.current ? THEME.colors.goldPrimary : THEME.colors.textSecondary} /></View><View style={{ flex: 1 }}><View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Text style={{ color: THEME.colors.white, fontSize: 14, fontWeight: "800", flexShrink: 1 }} numberOfLines={1}>{device.deviceName}</Text>{device.current ? <View style={{ borderRadius: 12, backgroundColor: "rgba(16,185,129,0.12)", paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ color: THEME.colors.success, fontSize: 8, fontWeight: "900" }}>THIS DEVICE</Text></View> : null}</View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginTop: 4 }}>{device.platform}{device.appVersion ? ` · App ${device.appVersion}` : ""} · ID {device.deviceId.slice(-8).toUpperCase()}</Text><Text style={{ color: device.failedAttempts ? THEME.colors.danger : THEME.colors.goldMuted, fontSize: 10, marginTop: 4 }}>{device.biometricEnabled ? "Biometric + MPIN" : "MPIN"} · Last active {device.lastActiveAt ? new Date(device.lastActiveAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "not available"}{device.failedAttempts ? ` · ${device.failedAttempts} failed attempts` : ""}</Text></View>{!device.current ? <TouchableOpacity disabled={revokingDeviceId === device.deviceId} onPress={() => Alert.alert("Revoke this device?", `${device.deviceName} (ID ${device.deviceId.slice(-8).toUpperCase()}) will no longer unlock this account using MPIN or biometrics.`, [{ text: "Cancel", style: "cancel" }, { text: "Revoke", style: "destructive", onPress: async () => { setRevokingDeviceId(device.deviceId); try { await authService.revokeDevice(device.deviceId); await loadDevices(); Alert.alert("Device revoked", "Secure access was removed from the selected device."); } catch (cause: any) { Alert.alert("Unable to revoke device", cause?.message || "Please try again."); } finally { setRevokingDeviceId(null); } } }])} style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(239,68,68,0.08)", alignItems: "center", justifyContent: "center" }}>{revokingDeviceId === device.deviceId ? <ActivityIndicator size="small" color={THEME.colors.danger} /> : <Trash2 size={17} color={THEME.colors.danger} />}</TouchableOpacity> : null}</View>
        </View>))}
        {devicesExpanded && !devicesLoading && devices.length === 0 ? <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, textAlign: "center", marginTop: 20 }}>Device details appear after MPIN setup in an installed build.</Text> : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1, paddingRight: 12 }}>
          {isDark ? <Moon size={21} color={THEME.colors.goldPrimary} /> : <Sun size={21} color={THEME.colors.goldPrimary} />}
          <View style={{ flex: 1 }}>
            <Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Dark theme</Text>
            <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>
              {isDark ? "Dark appearance active" : "Light appearance active"}
            </Text>
          </View>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{ false: THEME.colors.border, true: "rgba(212,175,55,0.45)" }}
          thumbColor={isDark ? THEME.colors.goldPrimary : "#8B8375"}
        />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: THEME.colors.surface, padding: 18, borderRadius: 18, marginBottom: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1, paddingRight: 12 }}><Bell size={21} color={THEME.colors.goldPrimary} /><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "700" }}>Payment reminders</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Local notifications on this phone</Text></View></View>
        {updatingReminders ? <ActivityIndicator color={THEME.colors.goldPrimary} /> : <Switch value={remindersEnabled} onValueChange={(value) => void updateReminders(value)} trackColor={{ false: THEME.colors.border, true: "rgba(212,175,55,0.45)" }} thumbColor={remindersEnabled ? THEME.colors.goldPrimary : "#8B8375"} />}
      </View>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 18, borderWidth: 1, borderColor: THEME.colors.border, overflow: "hidden", marginTop: 4, marginBottom: 14 }}>
        <TouchableOpacity onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/")} style={{ flexDirection: "row", alignItems: "center", padding: 17, borderBottomWidth: 1, borderBottomColor: THEME.colors.border }}><Headphones size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>Help & support</Text><ExternalLink size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
        <TouchableOpacity onPress={() => router.push("/about")} style={{ flexDirection: "row", alignItems: "center", padding: 17, borderBottomWidth: 1, borderBottomColor: THEME.colors.border }}><Info size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>About us</Text><ChevronRight size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
        <TouchableOpacity onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/terms-and-conditions")} style={{ flexDirection: "row", alignItems: "center", padding: 17, borderBottomWidth: 1, borderBottomColor: THEME.colors.border }}><FileText size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>Terms & Conditions</Text><ExternalLink size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
        <TouchableOpacity onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/privacy-policy")} style={{ flexDirection: "row", alignItems: "center", padding: 17 }}><ShieldCheck size={19} color={THEME.colors.goldPrimary} /><Text style={{ flex: 1, color: THEME.colors.white, fontSize: 15, fontWeight: "700", marginLeft: 12 }}>Privacy Policy</Text><ExternalLink size={17} color={THEME.colors.textSecondary} /></TouchableOpacity>
      </View>

      <TouchableOpacity onPress={confirmSignOut} disabled={signingOut} style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, padding: 17, borderRadius: 18, borderWidth: 1, borderColor: "rgba(239,68,68,0.4)", backgroundColor: "rgba(239,68,68,0.06)", marginTop: 12 }}>
        {signingOut ? <ActivityIndicator color="#F87171" /> : <><LogOut size={19} color="#F87171" /><Text style={{ color: "#F87171", fontSize: 15, fontWeight: "800" }}>SIGN OUT</Text></>}
      </TouchableOpacity>
    </ScrollView>
  );
}



