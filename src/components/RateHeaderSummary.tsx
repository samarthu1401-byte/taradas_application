import { TrendingDown, TrendingUp } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import { THEME } from "../styles/themeStyles";

interface GoldRate { date: string; gold24K: number; gold22K: number; gold18K: number; }

export default function RateHeaderSummary({ goldRates }: { goldRates: GoldRate[] }) {
  if (!goldRates.length) return null;
  const today = goldRates[0];
  const previous = goldRates[1] || today;
  const difference = today.gold24K - previous.gold24K;
  const percentage = previous.gold24K ? (difference / previous.gold24K) * 100 : 0;
  const positive = difference >= 0;
  const rates = [["24K", today.gold24K, "99.9% pure"], ["22K", today.gold22K, "91.6% pure"], ["18K", today.gold18K, "75.0% pure"]] as const;

  return <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 22, padding: 20, borderWidth: 1, borderColor: THEME.colors.border, marginBottom: 18 }}>
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#34D399" }} /><Text style={{ color: "#34D399", fontSize: 11, fontWeight: "900", letterSpacing: 1 }}>{"TODAY'S GOLD RATE"}</Text></View>
      <Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>{new Date(today.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</Text>
    </View>
    <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 8 }}><Text style={{ color: THEME.colors.white, fontSize: 38, fontWeight: "900" }}>₹{today.gold24K.toLocaleString("en-IN")}</Text><Text style={{ color: THEME.colors.textSecondary, marginBottom: 6, marginLeft: 7 }}>/ gram</Text></View>
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>{positive ? <TrendingUp size={15} color="#34D399" /> : <TrendingDown size={15} color="#F87171" />}<Text style={{ color: positive ? "#34D399" : "#F87171", marginLeft: 6, fontSize: 12, fontWeight: "800" }}>{positive ? "+" : "-"}₹{Math.abs(difference).toFixed(2)} ({Math.abs(percentage).toFixed(2)}%)</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginLeft: 7 }}>vs previous rate</Text></View>
    <View style={{ flexDirection: "row", gap: 8 }}>{rates.map(([karat, value, purity]) => <View key={karat} style={{ flex: 1, backgroundColor: THEME.colors.surface, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 10, borderWidth: 1, borderColor: karat === "24K" ? "rgba(212,175,55,0.55)" : THEME.colors.border }}><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "900" }}>{karat}</Text><Text style={{ color: THEME.colors.white, fontSize: 14, fontWeight: "800", marginTop: 6 }}>₹{Math.round(value).toLocaleString("en-IN")}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 9, marginTop: 4 }}>{purity}</Text></View>)}</View>
    <Text style={{ color: THEME.colors.textSecondary, fontSize: 10, lineHeight: 16, marginTop: 14 }}>Indicative market rate per gram. Final gold allocation uses the confirmed transaction rate.</Text>
  </View>;
}



