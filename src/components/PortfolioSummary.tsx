import React from "react";
import { Text, View } from "react-native";
import { accountStyles, THEME } from "../styles/themeStyles";
export default function PortfolioSummary({
  stats,
  title,
}: {
  stats: any;
  title?: string;
}) {
  return (
    <View>
      {title && (
        <Text style={{ color: THEME.colors.textDark, marginBottom: 8 }}>
          {title}
        </Text>
      )}
      <View style={accountStyles.grid}>
        <View style={accountStyles.box}>
          <Text style={accountStyles.label}>Gold (g)</Text>
          <Text style={accountStyles.value}>{stats.gold}</Text>
        </View>
        <View style={accountStyles.box}>
          <Text style={accountStyles.label}>Plans</Text>
          <Text style={accountStyles.value}>{stats.plans}</Text>
        </View>
        <View style={accountStyles.box}>
          <Text style={accountStyles.label}>Invested</Text>
          <Text style={accountStyles.value}>₹{stats.invested}</Text>
        </View>
      </View>
    </View>
  );
}
