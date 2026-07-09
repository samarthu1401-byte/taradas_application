import React from "react";
import { ScrollView, Text } from "react-native";

import AccountHeader from "../components/AccountHeader";
import PortfolioSummary from "../components/PortfolioSummary";
import ReferralCard from "../components/RefferalCard";

import CustomerSchemeService from "../services/customerSchemeService";

import { accountStyles } from "../styles/themeStyles";

export default function WalletScreen() {
  const user = CustomerSchemeService.getUser();

  if (!user) {
    return (
      <ScrollView style={accountStyles.screenContainer}>
        <Text style={accountStyles.pageTitle}>MY ACCOUNT</Text>
        <Text
          style={{
            color: "white",
            textAlign: "center",
            marginTop: 40,
          }}
        >
          User data not available.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={accountStyles.screenContainer}>
      <Text style={accountStyles.pageTitle}>MY ACCOUNT</Text>

      <AccountHeader
        user={{
          name: user.name,
          customerId: user.userId,
          pan: user.pancardNo ? "**********" : "-",
          phone: user.phoneNumber,
        }}
      />

      {/* Active Plans */}
      <Text style={accountStyles.sectionTitle}>Currently Active</Text>

      <PortfolioSummary
        stats={{
          gold: user.statistics.active.goldAccumulated.toFixed(3),
          plans: user.statistics.active.plans,
          invested:
            user.statistics.active.totalInvested.toLocaleString("en-IN"),
        }}
      />

      {/* Inactive / Matured Plans */}
      <Text style={accountStyles.sectionTitle}>Completed / Matured Plans</Text>

      <PortfolioSummary
        stats={{
          gold: user.statistics.inactive.goldAccumulated.toFixed(3),
          plans: user.statistics.inactive.plans,
          invested:
            user.statistics.inactive.totalInvested.toLocaleString("en-IN"),
        }}
      />

      <ReferralCard />
    </ScrollView>
  );
}
