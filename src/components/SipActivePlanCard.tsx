import React from "react";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import { ArrowRight, Wallet } from "lucide-react-native";
import { STRINGS } from "../constants/strings";
import { globalStyles, THEME, emptyStateStyles } from "../styles/themeStyles";
import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";

interface SipActivePlanCardProps {
  onExplorePress: () => void;
}

export default function SipActivePlanCard({ onExplorePress }: SipActivePlanCardProps) {
  const router = useRouter();
  const customerSchemes = CustomerSchemeService.getActiveSchemes();

  if (customerSchemes.length === 0) {
    return (
      <View style={emptyStateStyles.container}>
        <Wallet size={48} color={THEME.colors.goldPrimary} strokeWidth={1} style={{ marginBottom: 15 }} />
        <Text style={emptyStateStyles.title}>Start your first gold scheme today!</Text>
        <Text style={emptyStateStyles.subtitle}>You can explore our gold savings schemes below.</Text>
        
        <TouchableOpacity style={emptyStateStyles.button} onPress={onExplorePress}>
          <Text style={emptyStateStyles.buttonText}>Explore Schemes</Text>
          <ArrowRight size={16} color={THEME.colors.background} />
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <>
      {customerSchemes.map((customerScheme) => {

        const scheme = SchemeService
          .getSchemes()
          .find(
            (s) => s._id === customerScheme.scheme_id
          );

        if (!scheme) return null;

        const exactProgress =
          (customerScheme.installments_paid / customerScheme.total_installments) * 100;
        const progressPercent = Math.round(exactProgress);
        const visibleProgress = customerScheme.installments_paid > 0
          ? Math.max(exactProgress, 4)
          : 0;

        return (
          <TouchableOpacity
            key={customerScheme._id}
            style={globalStyles.cardContainer}
            activeOpacity={0.9}
            onPress={() =>
              router.push({
                pathname: "/wallet/scheme-detail",
                params: {
                  id: customerScheme._id,
                },
              })
            }
          >
            <View style={globalStyles.sipHeaderRow}>
              <View>
                <Text style={globalStyles.sipTitle}>
                  {scheme.scheme_name}
                </Text>

                <Text style={globalStyles.sipSubtitle}>
                  {customerScheme.status}
                </Text>
              </View>

              <View style={globalStyles.sipBadgeActive}>
                <View style={globalStyles.sipBadgeDot} />
                <Text style={globalStyles.sipBadgeTextActive}>
                  {STRINGS.common.active}
                </Text>
              </View>
            </View>

            <View style={globalStyles.sipGridContainer}>
              <View style={globalStyles.sipGridBox}>
                <Text style={globalStyles.sipGridLabel}>
                  {customerScheme.scheme_type}
                </Text>

                <Text style={globalStyles.sipGridValue}>
                  ₹
                  {customerScheme.installment_amount.toLocaleString(
                    "en-IN"
                  )}
                </Text>

                <Text style={globalStyles.sipGridSub}>
                  {STRINGS.sip.sipAmountText}
                </Text>
              </View>

              <View style={globalStyles.sipGridBox}>
                <Text style={globalStyles.sipGridLabel}>
                  {STRINGS.sip.accumulated}
                </Text>

                <Text style={globalStyles.sipGridValue}>
                  {(
                    customerScheme.total_gold_grams ?? 0
                  ).toFixed(3)}
                  g
                </Text>

                <Text style={globalStyles.sipGridSub}>
                  {STRINGS.sip.ofGoldText}
                </Text>
              </View>

              <View style={globalStyles.sipGridBox}>
                <Text style={globalStyles.sipGridLabel}>
                  {STRINGS.sip.duration}
                </Text>

                <Text style={globalStyles.sipGridValue}>
                  {scheme.duration_months} mo
                </Text>

                <Text style={globalStyles.sipGridSub}>
                  {STRINGS.sip.freeMonthText}
                </Text>
              </View>
            </View>

            <View style={globalStyles.progressLabelRow}>
              <Text style={globalStyles.progressLabel}>
                Installment {customerScheme.installments_paid} of{" "}
                {customerScheme.total_installments}
              </Text>

              <Text
                style={[
                  globalStyles.progressLabel,
                  { color: "#E6C66D" },
                ]}
              >
                {progressPercent}% {STRINGS.sip.completeText}
              </Text>
            </View>

            <View style={globalStyles.progressBarBg}>
              <View
                style={[
                  globalStyles.progressBarFill,
                  {
                    width: `${Math.min(visibleProgress, 100)}%`,
                  },
                ]}
              />
            </View>

            <Text style={globalStyles.sipNextPaymentText}>
              {STRINGS.sip.nextPayment} ₹
              {customerScheme.installment_amount.toLocaleString(
                "en-IN"
              )}
            </Text>
          </TouchableOpacity>
        );
      })}
    </>
  );
}
