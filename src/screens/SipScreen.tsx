import { CalendarClock, Coins, Layers3, Sparkles } from "lucide-react-native";
import React, { useRef, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import SipActivePlanCard from "../components/SipActivePlanCard";
import SipExplorePlans from "../components/SipExplorePlans";
import { useCustomerContext } from "../context/CustomerContext";
import CustomerSchemeService from "../services/customerSchemeService";
import { globalStyles, THEME } from "../styles/themeStyles";
import { indiaDateKey } from "../utils/indiaDate";

function isDue(scheme: ReturnType<typeof CustomerSchemeService.getActiveSchemes>[number]) {
  const due = new Date(scheme.enrolled_date);
  const paid = scheme.installments_paid || 0;
  if (scheme.scheme_type === "DAILY") due.setDate(due.getDate() + paid);
  if (scheme.scheme_type === "WEEKLY") due.setDate(due.getDate() + paid * 7);
  if (scheme.scheme_type === "MONTHLY") due.setMonth(due.getMonth() + paid);
  return indiaDateKey(due) <= indiaDateKey() && paid < scheme.total_installments;
}

export default function SipScreen() {
  const { loading, refresh } = useCustomerContext();
  const scrollRef = useRef<ScrollView>(null);
  const [targetY, setTargetY] = useState(0);
  const active = CustomerSchemeService.getActiveSchemes();
  const gold = active.reduce((sum, scheme) => sum + Number(scheme.total_gold_grams || 0), 0);
  const advancePaid = active.reduce((sum, scheme) => sum + Number(scheme.total_paid_amount || 0), 0);
  const duePlans = active.filter(isDue).length;

  return <ScrollView ref={scrollRef} style={globalStyles.scrollView} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 44 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} tintColor={THEME.colors.goldPrimary} colors={[THEME.colors.goldPrimary]} />} showsVerticalScrollIndicator={false}>
    <View style={{ borderRadius: 28, backgroundColor: THEME.colors.surface, borderWidth: 1, borderColor: THEME.colors.border, padding: 22, overflow: "hidden", marginBottom: 24 }}>
      <View style={{ position: "absolute", width: 180, height: 180, borderRadius: 90, backgroundColor: "rgba(212,175,55,0.07)", right: -55, top: -80 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Sparkles size={16} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.goldPrimary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8 }}>GOLD PRE-BOOKING</Text></View>
      <Text style={{ color: THEME.colors.white, fontSize: 27, fontWeight: "900", marginTop: 10 }}>Your gold plans</Text>
      <Text style={{ color: THEME.colors.textSecondary, fontSize: 13, lineHeight: 20, marginTop: 7, maxWidth: 310 }}>Track every plan, clear due payments and compare available schedules in one place.</Text>
      <View style={{ flexDirection: "row", gap: 9, marginTop: 20 }}>
        <View style={{ flex: 1, backgroundColor: THEME.colors.cardBg, borderRadius: 16, padding: 13 }}><Layers3 size={15} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "900", marginTop: 8 }}>{active.length}</Text><Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", marginTop: 3 }}>ACTIVE PLANS</Text></View>
        <View style={{ flex: 1, backgroundColor: THEME.colors.cardBg, borderRadius: 16, padding: 13 }}><Coins size={15} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "900", marginTop: 8 }}>{gold.toFixed(3)}g</Text><Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", marginTop: 3 }}>GOLD CREDITED</Text></View>
        <View style={{ flex: 1, backgroundColor: duePlans ? "rgba(239,68,68,0.09)" : THEME.colors.cardBg, borderRadius: 16, padding: 13 }}><CalendarClock size={15} color={duePlans ? THEME.colors.danger : THEME.colors.success} /><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "900", marginTop: 8 }}>{duePlans}</Text><Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", marginTop: 3 }}>PLANS DUE</Text></View>
      </View>
      <Text style={{ color: THEME.colors.goldMuted, fontSize: 11, marginTop: 15 }}>Total advance paid  <Text style={{ color: THEME.colors.goldLight, fontWeight: "900" }}>₹{advancePaid.toLocaleString("en-IN")}</Text></Text>
    </View>

    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 }}><View><Text style={{ color: THEME.colors.goldPrimary, fontSize: 10, fontWeight: "900", letterSpacing: 1.4 }}>YOUR PORTFOLIO</Text><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "900", marginTop: 5 }}>Active plans</Text></View><Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>{active.length} enrolled</Text></View>
    <SipActivePlanCard onExplorePress={() => scrollRef.current?.scrollTo({ y: targetY, animated: true })} />
    <View onLayout={(event) => setTargetY(event.nativeEvent.layout.y)}><SipExplorePlans /></View>
  </ScrollView>;
}






