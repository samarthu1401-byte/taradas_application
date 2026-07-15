import { AlertTriangle, ArrowLeft } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { THEME } from "../styles/themeStyles";

export default function RouteErrorState({ title = "Page unavailable", message = "The required information is missing or no longer valid.", onBack }: { title?: string; message?: string; onBack: () => void }) {
  return <View style={{ flex: 1, backgroundColor: THEME.colors.background, alignItems: "center", justifyContent: "center", padding: 28 }}><View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(248,113,113,0.1)", alignItems: "center", justifyContent: "center", marginBottom: 18 }}><AlertTriangle size={30} color={THEME.colors.danger} /></View><Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "800", textAlign: "center" }}>{title}</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 9, marginBottom: 22 }}>{message}</Text><TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 14, borderWidth: 1, borderColor: THEME.colors.border, paddingHorizontal: 18, paddingVertical: 13 }}><ArrowLeft size={17} color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800" }}>GO BACK</Text></TouchableOpacity></View>;
}
