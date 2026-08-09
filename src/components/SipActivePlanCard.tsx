import { AlertCircle, ArrowRight, CalendarDays, ChevronRight, Wallet } from "lucide-react-native";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";
import { THEME } from "../styles/themeStyles";
import { indiaDateKey, indiaDisplayDate } from "../utils/indiaDate";

export default function SipActivePlanCard({ onExplorePress }: { onExplorePress: () => void }) {
  const router = useRouter();
  const customerSchemes = CustomerSchemeService.getActiveSchemes();
  if (!customerSchemes.length) return <View style={{ marginHorizontal: 20, borderRadius: 22, borderWidth: 1, borderColor: THEME.colors.border, backgroundColor: THEME.colors.cardBg, padding: 26, alignItems: "center", marginBottom: 26 }}><View style={{ width: 58, height: 58, borderRadius: 20, backgroundColor: "rgba(212,175,55,0.12)", alignItems: "center", justifyContent: "center" }}><Wallet size={27} color={THEME.colors.goldPrimary} /></View><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "900", marginTop: 16 }}>Choose your first gold plan</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 7 }}>Select a schedule and lock your preferred gold karat during enrollment.</Text><TouchableOpacity onPress={onExplorePress} style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: THEME.colors.goldPrimary, borderRadius: 15, paddingHorizontal: 18, paddingVertical: 13, marginTop: 18 }}><Text style={{ color: THEME.colors.black, fontWeight: "900", fontSize: 11 }}>EXPLORE PLANS</Text><ArrowRight size={16} color={THEME.colors.black} /></TouchableOpacity></View>;

  return <View style={{ marginBottom: 26 }}>{customerSchemes.map((customerScheme) => {
    const scheme = SchemeService.getSchemes().find((item) => item._id === customerScheme.scheme_id);
    if (!scheme) return null;
    const paid = customerScheme.installments_paid || 0;
    const progress = customerScheme.total_installments ? Math.min(100, paid / customerScheme.total_installments * 100) : 0;
    const nextDue = new Date(customerScheme.enrolled_date);
    if (customerScheme.scheme_type === "DAILY") nextDue.setDate(nextDue.getDate() + paid);
    if (customerScheme.scheme_type === "WEEKLY") nextDue.setDate(nextDue.getDate() + paid * 7);
    if (customerScheme.scheme_type === "MONTHLY") nextDue.setMonth(nextDue.getMonth() + paid);
    const due = paid < customerScheme.total_installments && indiaDateKey(nextDue) <= indiaDateKey();
    return <TouchableOpacity key={customerScheme._id} activeOpacity={0.88} onPress={() => router.push({ pathname: "/wallet/scheme-detail", params: { id: customerScheme._id } })} style={{ marginBottom: 14, borderRadius: 19, backgroundColor: THEME.colors.cardBg, borderWidth: 1, borderColor: due ? "rgba(239,68,68,0.4)" : THEME.colors.border, padding: 18, overflow: "hidden" }}>
      <View style={{ position: "absolute", width: 140, height: 140, borderRadius: 70, backgroundColor: "rgba(212,175,55,0.06)", right: -40, top: -55 }} />
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: THEME.colors.white, fontSize: 19, fontWeight: "900", lineHeight: 25 }}>{scheme.scheme_name}</Text>
          <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, fontWeight: "600", marginTop: 4 }}>{customerScheme.scheme_type} | 24K Hallmark Gold</Text>
        </View>
        <View style={{ borderRadius: 12, backgroundColor: due ? "rgba(239,68,68,0.14)" : "rgba(16,185,129,0.14)", paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: due ? "rgba(239,68,68,0.3)" : "rgba(16,185,129,0.3)", flexShrink: 0 }}>
          <Text style={{ color: due ? THEME.colors.danger : THEME.colors.success, fontSize: 10, fontWeight: "900" }}>{due ? "PAYMENT DUE" : "ON TRACK"}</Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 18, backgroundColor: THEME.colors.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: THEME.colors.border }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 }}>ADVANCE PAID</Text>
          <Text style={{ color: THEME.colors.white, fontSize: 15, fontWeight: "900", marginTop: 4 }}>{"\u20B9"}{Number(customerScheme.total_paid_amount || 0).toLocaleString("en-IN")}</Text>
        </View>
        <View style={{ width: 1, height: 30, backgroundColor: THEME.colors.border, marginHorizontal: 8 }} />
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 }}>GOLD CREDITED</Text>
          <Text style={{ color: THEME.colors.goldLight, fontSize: 15, fontWeight: "900", marginTop: 4 }}>{Number(customerScheme.total_gold_grams || 0).toFixed(4)}g</Text>
        </View>
        <View style={{ width: 1, height: 30, backgroundColor: THEME.colors.border, marginHorizontal: 8 }} />
        <View style={{ flex: 1, alignItems: "flex-end" }}>
          <Text style={{ color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 }}>INSTALLMENT</Text>
          <Text style={{ color: THEME.colors.white, fontSize: 15, fontWeight: "900", marginTop: 4 }}>{"\u20B9"}{customerScheme.installment_amount.toLocaleString("en-IN")}</Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 18 }}><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, fontWeight: "600" }}>{paid} of {customerScheme.total_installments} confirmed</Text><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "900" }}>{progress.toFixed(1)}%</Text></View>
      <View style={{ height: 7, borderRadius: 4, overflow: "hidden", backgroundColor: THEME.colors.borderDark, marginTop: 8 }}><View style={{ height: "100%", width: `${Math.max(progress, paid ? 2 : 0)}%`, backgroundColor: THEME.colors.goldPrimary }} /></View>

      <View style={{ flexDirection: "row", alignItems: "center", borderTopWidth: 1, borderTopColor: THEME.colors.borderDark, marginTop: 18, paddingTop: 14, gap: 8 }}>
        {due ? <AlertCircle size={17} color={THEME.colors.danger} style={{ flexShrink: 0 }} /> : <CalendarDays size={17} color={THEME.colors.goldPrimary} style={{ flexShrink: 0 }} />}
        <Text style={{ color: due ? THEME.colors.danger : THEME.colors.textSecondary, fontSize: 12, flex: 1, fontWeight: "600" }}>{due ? `Oldest payment due ${indiaDisplayDate(nextDue)}` : `Next payment ${indiaDisplayDate(nextDue)}`}</Text>
        <Text style={{ color: THEME.colors.goldPrimary, fontSize: 11, fontWeight: "900", flexShrink: 0 }}>{due ? "PAY NOW" : "VIEW PLAN"}</Text>
        <ChevronRight size={17} color={THEME.colors.goldPrimary} style={{ flexShrink: 0 }} />
      </View>
    </TouchableOpacity>;
  })}</View>;
}







