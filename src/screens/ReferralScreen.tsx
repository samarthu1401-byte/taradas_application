import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { ArrowLeft, Check, Copy, Gift, Share2, Users } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, Share, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { referralService, ReferralStatus } from "../services/referralService";
import { THEME } from "../styles/themeStyles";

export default function ReferralScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<ReferralStatus | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try { setStatus(await referralService.getStatus()); }
    catch (cause: any) { setError(cause?.errors?.[0]?.message || cause?.message || "Unable to load referral details."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const appliedReferral = useMemo(() => status?.referral_history.find((entry) => entry.referred_user_id === status.user_id), [status]);
  const ownReferrals = useMemo(() => status?.referral_history.filter((entry) => entry.referrer_user_id === status.user_id) || [], [status]);
  const referralCode = status?.referral_code || "";

  const copyReferral = async () => { await Clipboard.setStringAsync(referralCode); setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const apply = async () => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return Alert.alert("Enter referral code", "Enter the referral code shared by your friend.");
    if (normalized === referralCode.toUpperCase()) return Alert.alert("Invalid referral code", "You cannot apply your own referral code.");
    setApplying(true);
    try { await referralService.apply(normalized); setCode(""); await load(); Alert.alert("Referral applied", "The referral code has been linked to your account."); }
    catch (cause: any) { Alert.alert("Unable to apply code", cause?.errors?.[0]?.message || cause?.message || "Check the referral code and try again."); }
    finally { setApplying(false); }
  };

  return <ScrollView style={{ flex: 1, backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 40 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { setLoading(true); void load(); }} tintColor={THEME.colors.goldPrimary} />} showsVerticalScrollIndicator={false}>
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 28 }}><TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: THEME.colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: THEME.colors.border }}><ArrowLeft size={20} color={THEME.colors.white} /></TouchableOpacity><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "800", marginLeft: 14 }}>Refer & earn</Text></View>

    <View style={{ backgroundColor: THEME.colors.surface, borderRadius: 26, padding: 24, borderWidth: 1, borderColor: THEME.colors.goldDark, marginBottom: 18 }}><View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: "rgba(212,175,55,0.14)", alignItems: "center", justifyContent: "center", marginBottom: 18 }}><Gift size={27} color={THEME.colors.goldPrimary} /></View><Text style={{ color: THEME.colors.white, fontSize: 25, fontWeight: "800", lineHeight: 32 }}>Invite friends & earn 500 points</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 14, lineHeight: 22, marginTop: 10 }}>Share your unique referral code with friends. Earn 500 bonus reward points directly in your wallet on their first deposit!</Text></View>

    {loading && !status ? <ActivityIndicator color={THEME.colors.goldPrimary} style={{ marginVertical: 30 }} /> : error ? <View style={{ backgroundColor: "rgba(239,68,68,0.08)", borderRadius: 16, padding: 16, marginBottom: 18 }}><Text style={{ color: "#F87171" }}>{error}</Text></View> : <>
      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 14 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, fontWeight: "700", letterSpacing: 1.2 }}>YOUR REFERRAL CODE</Text><View style={{ flexDirection: "row", alignItems: "center", marginTop: 12 }}><Text style={{ flex: 1, color: THEME.colors.goldPrimary, fontSize: 25, fontWeight: "900", letterSpacing: 1.5 }}>{referralCode || "Unavailable"}</Text><TouchableOpacity onPress={copyReferral} disabled={!referralCode} style={{ flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "rgba(212,175,55,0.12)", paddingHorizontal: 14, paddingVertical: 11, borderRadius: 12 }}>{copied ? <Check size={17} color="#34D399" /> : <Copy size={17} color={THEME.colors.goldPrimary} />}<Text style={{ color: copied ? "#34D399" : THEME.colors.goldPrimary, fontWeight: "800" }}>{copied ? "Copied" : "Copy"}</Text></TouchableOpacity></View><View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: THEME.colors.border, flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color: THEME.colors.textSecondary }}>Reward points</Text><Text style={{ color: THEME.colors.white, fontWeight: "900" }}>{status?.wallet_points || 0}</Text></View></View>
      <TouchableOpacity onPress={() => referralCode ? void Share.share({ message: `Start saving in gold with Taradas. Use my referral code ${referralCode}.` }) : undefined} disabled={!referralCode} style={{ backgroundColor: THEME.colors.goldPrimary, borderRadius: 16, paddingVertical: 16, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 9, marginBottom: 22 }}><Share2 size={19} color={THEME.colors.black} /><Text style={{ color: THEME.colors.black, fontSize: 15, fontWeight: "900" }}>SHARE REFERRAL CODE</Text></TouchableOpacity>

      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 20, padding: 19, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 22 }}><Text style={{ color: THEME.colors.white, fontSize: 17, fontWeight: "800", marginBottom: 6 }}>Referral used by you</Text>{appliedReferral ? <><Text style={{ color: THEME.colors.success, fontWeight: "800", marginTop: 8 }}>{appliedReferral.referral_code}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 5 }}>Status: {appliedReferral.status}</Text></> : <><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, lineHeight: 19, marginBottom: 14 }}>If someone referred you, enter their code once. It cannot be changed later.</Text><TextInput value={code} onChangeText={(value) => setCode(value.toUpperCase().replace(/\s/g, ""))} placeholder="Enter referral code" placeholderTextColor={THEME.colors.textMuted} autoCapitalize="characters" style={{ backgroundColor: THEME.colors.surface, borderRadius: 13, borderWidth: 1, borderColor: THEME.colors.border, color: THEME.colors.white, paddingHorizontal: 15, paddingVertical: 14, fontWeight: "800", letterSpacing: 1, marginBottom: 12 }} /><TouchableOpacity onPress={apply} disabled={applying} style={{ borderRadius: 13, paddingVertical: 14, alignItems: "center", backgroundColor: "rgba(212,175,55,0.14)", borderWidth: 1, borderColor: THEME.colors.goldPrimary }}>{applying ? <ActivityIndicator color={THEME.colors.goldPrimary} /> : <Text style={{ color: THEME.colors.goldPrimary, fontWeight: "900" }}>APPLY CODE</Text>}</TouchableOpacity></>}</View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 13 }}><Users size={19} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontSize: 17, fontWeight: "800" }}>Your referrals ({ownReferrals.length})</Text></View>
      {ownReferrals.length ? ownReferrals.map((entry, index) => <View key={`${entry.referred_user_id}-${index}`} style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 15, padding: 15, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 10, flexDirection: "row", justifyContent: "space-between" }}><View><Text style={{ color: THEME.colors.white, fontWeight: "700" }}>Referral {index + 1}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginTop: 4 }}>{entry.status}</Text></View><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "900" }}>{entry.points_awarded || 0} pts</Text></View>) : <Text style={{ color: THEME.colors.textSecondary, fontSize: 12 }}>No referral activity yet.</Text>}
    </>}
  </ScrollView>;
}



