import React from 'react';
import { View, Text } from 'react-native';
import { Crown } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';

export default function AuthHeader({ title, subtitle }: { title: string, subtitle: string }) {
  return (
    <View style={{ alignItems: 'center', marginBottom: 40, marginTop: 20 }}>
      <View style={globalStyles.logoCircle}>
        <Crown size={32} color={THEME.colors.goldPrimary} strokeWidth={1.5} />
      </View>
      <Text style={[globalStyles.brandText, { letterSpacing: 1, fontSize: 28 }]}>{title}</Text>
      <Text style={globalStyles.taglineText}>{subtitle}</Text>
    </View>
  );
}