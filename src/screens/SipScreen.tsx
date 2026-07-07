import { ScrollView, Text, View } from "react-native";
import SipActivePlanCard from "../components/SipActivePlanCard";
import SipExplorePlans from "../components/SipExplorePlans";
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";

export default function SipScreen() {
  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Screen Header Frame */}
      <View style={globalStyles.headerContainer}>
        <Text style={globalStyles.greetingText}>INVESTMENT</Text>
        <Text style={globalStyles.userNameText}>Gold Savings SIP</Text>
        <Text
          style={[
            globalStyles.sipSubtitle,
            { fontSize: 13, color: THEME.colors.goldMuted },
          ]}
        >
          Save monthly, accumulate gold, earn bonuses
        </Text>
      </View>

      {/* Modular Layout Content Blocks */}
      <Text style={[globalStyles.cardLabel, { marginBottom: 12 }]}>
        YOUR ACTIVE PLAN
      </Text>
      <SipActivePlanCard />
      {/* <SipPaymentHistory /> */}

      {/* <Text style={[globalStyles.cardLabel, { marginBottom: 12 }]}>
        PAY JUNE INSTALMENT
      </Text>
      <SipCheckoutSelector /> */}

      <SipExplorePlans />
    </ScrollView>
  );
}
