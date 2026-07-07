import { useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { STRINGS } from "../constants/strings";
import SchemeService from "../services/schemeService";
import { globalStyles, THEME } from "../styles/themeStyles";

// Mock data matching your UI screenshot

export default function SipExplorePlans() {
  const plans = SchemeService.getSchemes();

  const router = useRouter();
  console.log("i got plans ");
  console.log(plans);

  return (
    <View style={{ marginBottom: 40 }}>
      <Text style={[globalStyles.cardLabel, { marginBottom: 16 }]}>
        {STRINGS.sip.explorePlansLabel}
      </Text>

      {plans.map((plan) => (
        <TouchableOpacity
          key={plan._id}
          style={[globalStyles.cardContainer, { padding: 20 }]}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: "/wallet/scheme-info",
              params: {
                scheme: JSON.stringify(plan),
              },
            })
          }
        >
          <View style={globalStyles.sipHeaderRow}>
            <Text style={globalStyles.sipTitle}>{plan.scheme_name}</Text>
            {/* Custom styled badge for POPULAR / 24 Months */}
            <View
              style={[
                globalStyles.trendingBadge,
                { backgroundColor: "#3A321E", borderColor: "#4A422E" },
              ]}
            >
              <Text
                style={[
                  globalStyles.trendingText,
                  { color: THEME.colors.goldPrimary },
                ]}
              >
                {plan.duration_months} Months
              </Text>
            </View>
          </View>

          <Text style={[globalStyles.sipSubtitle, { marginBottom: 16 }]}>
            ₹{plan.installment_amount.toLocaleString("en-IN")} /{" "}
            {plan.scheme_type}
          </Text>

          {/* Map through the specific benefits of the plan */}

          {plan.key_features
            .slice(0, 3)
            .map((feature: string, index: number) => (
              <View
                key={index}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                <Check
                  size={16}
                  color={THEME.colors.goldPrimary}
                  strokeWidth={2.5}
                />

                <Text
                  style={{
                    color: THEME.colors.textDark,
                    fontSize: 13,
                    flex: 1,
                  }}
                >
                  {feature}
                </Text>
              </View>
            ))}
        </TouchableOpacity>
      ))}

      {/* Primary Call to Action Button */}
      <TouchableOpacity style={globalStyles.ctaButtonLarge} activeOpacity={0.9}>
        <Text style={globalStyles.ctaButtonTextLarge}>
          {STRINGS.sip.startNewPlanBtn}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
