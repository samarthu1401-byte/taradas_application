import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import RateHeaderSummary from '../components/RateHeaderSummary';
import RateCalculator from '../components/RateCalculator';
import { globalStyles, THEME } from '../styles/themeStyles';
import GoldRateService from "../services/goldRateService";
import { useCustomerContext } from "../context/CustomerContext";


export default function GoldRateScreen() {
      const { loading, error, refresh } = useCustomerContext();
      const goldRates = GoldRateService.getGoldRates();

  if (loading && goldRates.length === 0) {
    return <View style={[globalStyles.safeArea, { alignItems: "center", justifyContent: "center" }]}><ActivityIndicator color={THEME.colors.goldPrimary} /><Text style={{ color: THEME.colors.textSecondary, marginTop: 12 }}>Loading today’s gold rates…</Text></View>;
  }

  if (goldRates.length === 0) {
    return <View style={[globalStyles.safeArea, { padding: 24, alignItems: "center", justifyContent: "center" }]}><Text style={{ color: THEME.colors.white, fontSize: 20, fontWeight: "700", marginBottom: 8 }}>Gold rates are updating</Text><Text style={{ color: THEME.colors.textSecondary, textAlign: "center", lineHeight: 20, marginBottom: 20 }}>{error || "Today’s market rate is not available yet."}</Text><TouchableOpacity style={globalStyles.glowButton} onPress={() => void refresh()}><Text style={globalStyles.glowButtonText}>REFRESH RATES</Text></TouchableOpacity></View>;
  }

  return (
    <ScrollView 
      style={globalStyles.scrollView} 
      contentContainerStyle={globalStyles.contentContainer}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} tintColor={THEME.colors.goldPrimary} colors={[THEME.colors.goldPrimary]} />}
      showsVerticalScrollIndicator={false}
    >
       <RateHeaderSummary goldRates={goldRates} />
            <RateCalculator goldRates={goldRates} />
    </ScrollView>
  );
}
