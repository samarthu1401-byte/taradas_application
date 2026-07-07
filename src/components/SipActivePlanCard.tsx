import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";

import { STRINGS } from "../constants/strings";
import { globalStyles } from "../styles/themeStyles";
import React from "react";

export default function SipActivePlanCard() {
  const router = useRouter();

  const customerSchemes =
    CustomerSchemeService.getCustomerSchemes();

  if (customerSchemes.length === 0) {
    return null;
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

        const progressPercent = Math.round(
          (customerScheme.installments_paid /
            customerScheme.total_installments) *
            100
        );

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
                  {STRINGS.sip.monthly}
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
                Month {customerScheme.installments_paid} of{" "}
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
                    width: `${progressPercent}%`,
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