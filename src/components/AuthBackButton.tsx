import React from "react";
import { Text, TouchableOpacity } from "react-native";
import { THEME } from "../styles/themeStyles";

export default function AuthBackButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ padding: 10, marginBottom: 20 }}>
      <Text style={{ color: THEME.colors.goldPrimary, fontSize: 16 }}>{"<"} Back</Text>
    </TouchableOpacity>
  );
}
