import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import WalletCard from '../components/WalletCard';
import WalletStatsSummary from '../components/WalletStatsSummary';
import WalletActiveSchemesList from '../components/WalletActiveSchemesList';
import { globalStyles } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';

export default function WalletScreen() {
  return (
    <ScrollView style={globalStyles.scrollView} contentContainerStyle={globalStyles.contentContainer} showsVerticalScrollIndicator={false}>
      <View style={globalStyles.headerContainer}>
        <Text style={globalStyles.greetingText}>{STRINGS.wallet.headerTop}</Text>
        <Text style={globalStyles.userNameText}>{STRINGS.wallet.headerMain}</Text>
      </View>

      <WalletCard />
      <WalletStatsSummary />
      <WalletActiveSchemesList />
    </ScrollView>
  );
}