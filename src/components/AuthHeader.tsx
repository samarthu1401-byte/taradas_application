import React from 'react';
import { View, Text } from 'react-native';
import { Crown, Sparkles } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';

export default function AuthHeader({ title, subtitle }: { title: string, subtitle: string }) {
  return (
    <View style={{ alignItems: 'center', marginBottom: 28, marginTop: 8 }}>
      <View style={globalStyles.logoCircle}>
        <Crown size={28} color={THEME.colors.goldPrimary} strokeWidth={1.5} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Sparkles size={14} color={THEME.colors.goldPrimary} />
        <Text style={[globalStyles.brandText, { letterSpacing: 1, fontSize: 28 }]}>{title}</Text>
        <Sparkles size={14} color={THEME.colors.goldPrimary} />
      </View>
      <Text style={[globalStyles.taglineText, { maxWidth: 280 }]}>{subtitle}</Text>
    </View>
  );
}
