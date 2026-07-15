import React, { useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import SipActivePlanCard from "../components/SipActivePlanCard";
import SipExplorePlans from "../components/SipExplorePlans";
import { globalStyles, THEME } from "../styles/themeStyles";
import { useCustomerContext } from "../context/CustomerContext";

export default function SipScreen() {
  useCustomerContext();
  const scrollRef = useRef<ScrollView>(null);
  const [targetY, setTargetY] = useState(0);

  return (
    <ScrollView
      ref={scrollRef}
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={globalStyles.headerContainer}>
        <Text style={globalStyles.greetingText}>INVESTMENT</Text>
        <Text style={globalStyles.userNameText}>Gold Savings SIP</Text>
        <Text style={[globalStyles.sipSubtitle, { fontSize: 13, color: THEME.colors.goldMuted }]}>
          Save on your schedule and accumulate gold with every confirmed installment
        </Text>
      </View>

      <Text style={[globalStyles.cardLabel, { marginBottom: 12, paddingHorizontal: 20 }]}>
        YOUR ACTIVE PLAN
      </Text>

      {/* Pass the scroll function to the child */}
      <SipActivePlanCard 
        onExplorePress={() => scrollRef.current?.scrollTo({ y: targetY, animated: true })} 
      />

      {/* The onLayout event captures the exact scroll position */}
      <View onLayout={(event) => setTargetY(event.nativeEvent.layout.y)}>
        <SipExplorePlans />
      </View>
    </ScrollView>
  );
}
