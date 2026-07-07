import React from 'react';
import { Text, View } from 'react-native';
import { globalStyles } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';

export default function WalletStatsSummary() {
  return (
    <View style={globalStyles.statsGrid}>
      <View style={globalStyles.statCardHalf}>
        <Text style={globalStyles.statCardLabel}>{STRINGS.wallet.totalInvested}</Text>
        <Text style={globalStyles.statCardValue}>{STRINGS.common.currencySymbol}35,000</Text>
      </View>
      
      <View style={globalStyles.statCardHalf}>
        <Text style={globalStyles.statCardLabel}>{STRINGS.wallet.paymentsMade}</Text>
        <Text style={globalStyles.statCardValue}>7 Installments</Text>
      </View>
    </View>
  );
}