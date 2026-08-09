import { useRouter } from "expo-router";
import { ArrowLeft, Award, Gem, ShieldCheck } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { THEME } from "../styles/themeStyles";

const highlights = [
  { value: "60+", label: "Years" },
  { value: "50K+", label: "Happy Families" },
  { value: "1000+", label: "Designs" },
  { value: "100%", label: "Hallmarked" },
];

export default function AboutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return <ScrollView style={{ flex: 1, backgroundColor: THEME.colors.background }} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 44 }} showsVerticalScrollIndicator={false}>
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 28 }}><TouchableOpacity onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: THEME.colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: THEME.colors.border }}><ArrowLeft size={20} color={THEME.colors.white} /></TouchableOpacity><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "800", marginLeft: 14 }}>About us</Text></View>
    <View style={{ backgroundColor: THEME.colors.surface, borderRadius: 26, padding: 24, borderWidth: 1, borderColor: THEME.colors.goldDark, overflow: "hidden", marginBottom: 18 }}><View style={{ position: "absolute", width: 190, height: 190, borderRadius: 95, backgroundColor: "rgba(212,175,55,0.08)", right: -60, top: -60 }} /><View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: "rgba(212,175,55,0.14)", alignItems: "center", justifyContent: "center", marginBottom: 18 }}><Gem size={28} color={THEME.colors.goldPrimary} /></View><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "900", letterSpacing: 1.4, marginBottom: 8 }}>SINCE 1965</Text><Text style={{ color: THEME.colors.white, fontSize: 27, fontWeight: "900", lineHeight: 34 }}>Our Legacy of Trust</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 14, lineHeight: 23, marginTop: 14 }}>Founded in 1965, Taradas Jewellers has been Davangere&apos;s most trusted name in gold and diamond jewellery for over 60 years. Our commitment to purity, craftsmanship, and fair pricing has made us the preferred jeweller for generations of families.</Text></View>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>{highlights.map((item) => <View key={item.label} style={{ width: "48%", flexGrow: 1, backgroundColor: THEME.colors.cardBg, borderRadius: 18, paddingVertical: 20, paddingHorizontal: 16, borderWidth: 1, borderColor: THEME.colors.border }}><Text style={{ color: THEME.colors.goldPrimary, fontSize: 24, fontWeight: "900" }}>{item.value}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 5 }}>{item.label}</Text></View>)}</View>
    <View style={{ backgroundColor: THEME.colors.cardBg, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: THEME.colors.border }}><View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}><ShieldCheck size={21} color="#34D399" /><Text style={{ color: THEME.colors.white, fontSize: 17, fontWeight: "800" }}>Purity you can verify</Text></View><Text style={{ color: THEME.colors.textSecondary, fontSize: 14, lineHeight: 23 }}>Every piece of jewellery at Taradas is BIS hallmarked with HUID verification, ensuring you get exactly the purity you pay for. We believe in complete transparency—from gold rate to making charges.</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 17, paddingTop: 16, borderTopWidth: 1, borderTopColor: THEME.colors.border }}><Award size={18} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "800" }}>CRAFTSMANSHIP · PURITY · FAIR PRICING</Text></View></View>
  </ScrollView>;
}




