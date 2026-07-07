import { ScrollView, Text, View } from "react-native";
import GoldPriceCard from "../components/GoldPriceCard";
import GoldSipCard from "../components/GoldSipCard";
import RecentTransactions from "../components/RecentTransactions";
import WalletCard from "../components/WalletCard";
import { STRINGS } from "../constants/strings";
import { globalStyles } from "../styles/themeStyles";
import React from "react";

export default function HomeScreen() {
  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={globalStyles.headerContainer}>
        <Text style={globalStyles.greetingText}>{STRINGS.home.greeting}</Text>
        <Text style={globalStyles.userNameText}>{STRINGS.home.userName}</Text>
      </View>

      <GoldPriceCard />
      <WalletCard />
      {/* <QuickActions /> */}
      <GoldSipCard />
      <RecentTransactions />
    </ScrollView>
  );
}
