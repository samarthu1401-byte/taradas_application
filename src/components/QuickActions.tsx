import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Coins, TrendingUp, BookOpen, HelpCircle } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';

export default function QuickActions() {
  const actions = [
    { id: 1, icon: Coins, label: STRINGS.home.quickActions.buyGold },
    { id: 2, icon: TrendingUp, label: STRINGS.home.quickActions.digitalSip },
    { id: 3, icon: BookOpen, label: STRINGS.home.quickActions.passbook },
    { id: 4, icon: HelpCircle, label: STRINGS.home.quickActions.help },
  ];
  return (
    <View style={globalStyles.quickActionRow}>
      {actions.map((item) => {
        const IconComponent = item.icon;
        return (
          <TouchableOpacity key={item.id} style={globalStyles.quickActionItem} activeOpacity={0.7}>
            <View style={globalStyles.quickActionCircle}>
              <IconComponent size={20} color={THEME.colors.goldPrimary} strokeWidth={1.5} />
            </View>
            <Text style={globalStyles.quickActionLabel}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};