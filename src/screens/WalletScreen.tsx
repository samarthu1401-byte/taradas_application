import { useRouter } from "expo-router";
import { Archive, ChevronRight, Coins, ShieldCheck, User } from "lucide-react-native";
import React from "react";
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CustomerSchemeService from "../services/customerSchemeService";
import { THEME } from "../styles/themeStyles";
import { useCustomerContext } from "../context/CustomerContext";

const money = (value = 0) => `₹${value.toLocaleString("en-IN")}`;
const date = (value?: string) => value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

export default function WalletScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { error, loading, refresh } = useCustomerContext();
  const user = CustomerSchemeService.getUser();
  const schemes = CustomerSchemeService.getActiveSchemes();
  const completedSchemes = CustomerSchemeService.getCompletedSchemes();

  if (loading && !user) return <View style={{ flex: 1, backgroundColor: THEME.colors.background, alignItems: "center", justifyContent: "center" }}><Text style={{ color: THEME.colors.textSecondary }}>Loading wallet...</Text></View>;
  if (!user) return <View style={{ flex: 1, backgroundColor: THEME.colors.background, alignItems: "center", justifyContent: "center", padding: 24 }}><Text style={{ color: THEME.colors.error, textAlign: "center", marginBottom: 14 }}>{error || "Wallet information is unavailable."}</Text><TouchableOpacity onPress={() => void refresh()}><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800" }}>RETRY</Text></TouchableOpacity></View>;

  const allUserSchemes = [...schemes, ...completedSchemes];
  const karatTotals = allUserSchemes.reduce<Record<string, number>>((acc, curr) => {
    const carat = curr.gold_carat || "24K";
    acc[carat] = (acc[carat] || 0) + (curr.total_gold_grams || 0);
    return acc;
  }, { "24K": 0, "22K": 0, "18K": 0 });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: insets.top + 18, paddingBottom: insets.bottom + 44 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} tintColor={THEME.colors.goldPrimary} colors={[THEME.colors.goldPrimary]} />} showsVerticalScrollIndicator={false}>
      <Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "800", letterSpacing: 1.5, marginBottom: 7 }}>DIGITAL GOLD</Text>
      <Text style={{ color: THEME.colors.white, fontSize: 28, fontWeight: "800", marginBottom: 20 }}>My wallet</Text>

      <View style={{ backgroundColor: THEME.colors.surface, borderRadius: 25, overflow: "hidden", borderWidth: 1, borderColor: THEME.colors.goldDark, shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8, marginBottom: 20 }}>
        <View style={{ position: "absolute", width: 240, height: 240, borderRadius: 120, backgroundColor: "rgba(212,175,55,0.08)", right: -70, top: -55 }} />
        <View style={{ padding: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: "rgba(212,175,55,0.14)", alignItems: "center", justifyContent: "center", marginRight: 13, borderWidth: 1, borderColor: "rgba(212,175,55,0.4)" }}><User size={28} color={THEME.colors.goldPrimary} /></View>
            <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "800" }}>{user.name}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 4 }}>{user.phoneNumber}</Text><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "700", marginTop: 3 }}>{user.customerId}</Text></View>
            <TouchableOpacity onPress={() => router.push("/(tabs)/profile")} style={{ backgroundColor: "rgba(212,175,55,0.12)", borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9, flexDirection: "row", alignItems: "center" }}><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "800" }}>Details</Text><ChevronRight size={14} color={THEME.colors.goldPrimary} /></TouchableOpacity>
          </View>
        </View>
        <View style={{ height: 1, backgroundColor: "rgba(212,175,55,0.2)" }} />
        <View style={{ flexDirection: "row", padding: 20 }}>
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Gold savings</Text><Text style={{ color: THEME.colors.white, fontSize: 19, fontWeight: "900", marginTop: 7 }}>{user.statistics.overall.goldAccumulated.toFixed(4)}g</Text></View>
          <View style={{ flex: 1, alignItems: "center" }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Advance paid</Text><Text style={{ color: THEME.colors.white, fontSize: 19, fontWeight: "900", marginTop: 7 }}>{money(user.statistics.overall.totalInvested)}</Text></View>
          <View style={{ flex: 1, alignItems: "flex-end" }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Gold schemes</Text><Text style={{ color: THEME.colors.white, fontSize: 19, fontWeight: "900", marginTop: 7 }}>{schemes.length}</Text></View>
        </View>
      </View>

      {/* Karat Gold Portfolio Breakdown Card */}
      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 24 }}>
        <Text style={{ color: THEME.colors.goldPrimary, fontSize: 11, fontWeight: "800", letterSpacing: 1.2, marginBottom: 14 }}>GOLD HOLDINGS BY KARAT</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          {["24K", "22K", "18K"].map((carat) => (
            <View key={carat} style={{ flex: 1, alignItems: "center", paddingVertical: 10, paddingHorizontal: 6, backgroundColor: THEME.colors.surface, borderRadius: 14, borderWidth: 1, borderColor: THEME.colors.borderDark, marginHorizontal: 4 }}>
              <Text style={{ color: THEME.colors.goldPrimary, fontSize: 13, fontWeight: "900" }}>{carat}</Text>
              <Text style={{ color: THEME.colors.white, fontSize: 14, fontWeight: "800", marginTop: 4 }}>{(karatTotals[carat] || 0).toFixed(4)}g</Text>
              <Text style={{ color: THEME.colors.textMuted, fontSize: 10, marginTop: 2 }}>{carat === "24K" ? "Pure Gold" : carat === "22K" ? "Standard" : "Jewelry"}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}><Text style={{ color: THEME.colors.white, fontSize: 19, fontWeight: "800" }}>My gold wallets</Text><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800" }}>{schemes.length} active</Text></View>
      {schemes.map((scheme) => {
        const paid = scheme.installments_paid || 0;
        const total = scheme.total_installments || 0;
        const exact = total ? (paid / total) * 100 : 0;
        const visible = paid > 0 ? Math.max(exact, 4) : 0;
        const hasBonus = paid >= total || (scheme as any).bonus_applied;
        const caratLabel = scheme.gold_carat || "24K";
        return <TouchableOpacity key={scheme._id} activeOpacity={0.85} onPress={() => router.push({ pathname: "/wallet/scheme-detail", params: { id: scheme._id } })} style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 19, padding: 18, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}><View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: "rgba(212,175,55,0.12)", alignItems: "center", justifyContent: "center", marginRight: 12 }}><Coins size={21} color={THEME.colors.goldPrimary} /></View><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "800" }}>{scheme.scheme_name} · {caratLabel} Gold</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>{scheme.scheme_type} gold wallet</Text></View><ChevronRight size={19} color={THEME.colors.goldPrimary} /></View>
          <View style={{ flexDirection: "row", marginBottom: 15 }}><View style={{ flex: 1 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Installment</Text><Text style={{ color: THEME.colors.white, fontWeight: "800", marginTop: 5 }}>{money(scheme.installment_amount)}</Text></View><View style={{ flex: 1, alignItems: "center" }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Started</Text><Text style={{ color: THEME.colors.white, fontWeight: "700", marginTop: 5, fontSize: 12 }}>{date(scheme.enrolled_date)}</Text></View><View style={{ flex: 1, alignItems: "flex-end" }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Gold earned</Text><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800", marginTop: 5 }}>{(scheme.total_gold_grams || 0).toFixed(4)}g</Text></View></View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>{paid} of {total} installments</Text><Text style={{ color: THEME.colors.goldPrimary, fontSize: 11, fontWeight: "800" }}>{Math.round(exact)}%</Text></View>
          <View style={{ height: 7, borderRadius: 4, backgroundColor: THEME.colors.border, overflow: "hidden" }}><View style={{ width: `${Math.min(visible, 100)}%`, height: "100%", borderRadius: 4, backgroundColor: THEME.colors.goldPrimary }} /></View>
          {hasBonus ? (
            <View style={{ backgroundColor: "rgba(16,185,129,0.10)", borderRadius: 12, padding: 10, borderWidth: 1, borderColor: "rgba(16,185,129,0.25)", marginTop: 14 }}>
              <Text style={{ color: THEME.colors.success, fontSize: 12, fontWeight: "900" }}>✨ Bonus Gold Credited!</Text>
              <Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginTop: 3 }}>₹1,000 scheme completion bonus converted to {caratLabel} Gold & added to your wallet balance.</Text>
            </View>
          ) : (
            <View style={{ backgroundColor: "rgba(212,175,55,0.07)", borderRadius: 12, padding: 10, borderWidth: 1, borderColor: "rgba(212,175,55,0.2)", marginTop: 14 }}>
              <Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "900" }}>🎁 ₹1,000 Bonus Gold on Final Installment</Text>
              <Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginTop: 3 }}>Complete all {total} installments ({Math.max(0, total - paid)} remaining) to unlock ₹1,000 bonus gold.</Text>
            </View>
          )}
        </TouchableOpacity>;
      })}

      {completedSchemes.length > 0 ? <View style={{ marginTop: 14, marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}><Archive size={18} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontSize: 17, fontWeight: "800" }}>Completed and redemption history</Text></View>
        {completedSchemes.map((scheme) => <TouchableOpacity key={scheme._id} onPress={() => router.push({ pathname: "/wallet/scheme-detail", params: { id: scheme._id } })} style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 17, padding: 16, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 10, flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontWeight: "800" }}>{scheme.scheme_name} · {scheme.gold_carat}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 5 }}>{scheme.status.replace(/_/g, " ")} · {(scheme.total_gold_grams || 0).toFixed(4)}g</Text></View><ChevronRight size={18} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>)}
      </View> : null}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8, marginBottom: 12 }}><ShieldCheck size={18} color="#34D399" /><Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "800" }}>Secure gold account</Text></View>
      <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 18, padding: 17, borderWidth: 1, borderColor: THEME.colors.border }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, lineHeight: 19 }}>Gold is allocated after payment confirmation. Aadhaar and PAN details remain protected and cannot be edited from the app.</Text></View>
    </ScrollView>
  );
}



