import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";

import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";

import { STRINGS } from "../constants/strings";
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";
import { Skeleton } from "./ui/Skeleton";

interface GoldSipCardProps {
  loading?: boolean;
}

export default function GoldSipCard({ loading }: GoldSipCardProps) {
  const router = useRouter();

  const customerSchemes = CustomerSchemeService.getCustomerSchemes();

  if (loading) {
    return (
      <View style={{ marginBottom: 24 }}>
        <Skeleton width={120} height={12} style={{ marginBottom: 16, marginLeft: 2 }} />
        <View style={globalStyles.cardContainer}>
          <View style={[globalStyles.sipHeaderRow, { marginBottom: 20 }]}>
            <Skeleton width={150} height={16} />
            <Skeleton width={20} height={20} borderRadius={10} />
          </View>
          <View style={globalStyles.sipStatsRow}>
            <View style={{ flex: 1 }}><Skeleton width={60} height={10} style={{ marginBottom: 6 }} /><Skeleton width={80} height={16} /></View>
            <View style={{ flex: 1 }}><Skeleton width={60} height={10} style={{ marginBottom: 6 }} /><Skeleton width={80} height={16} /></View>
            <View style={{ flex: 1 }}><Skeleton width={60} height={10} style={{ marginBottom: 6 }} /><Skeleton width={80} height={16} /></View>
          </View>
        </View>
      </View>
    );
  }

  if (customerSchemes.length === 0) {
    return null;
  }

  return (
    <View style={{ marginBottom: 24 }}>
      {/* Heading */}
      <Text
        style={[
          globalStyles.cardLabel,
          {
            marginBottom: 16,
            marginLeft: 2,
          },
        ]}
      >
        ACTIVE SCHEMES
      </Text>

      {customerSchemes.map((customerScheme) => {
        const scheme = SchemeService.getSchemes().find(
          (x) => x._id === customerScheme.scheme_id,
        );

        if (!scheme) return null;

        return (
          <TouchableOpacity
            key={customerScheme._id}
            style={[globalStyles.cardContainer, { marginBottom: 16 }]}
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
            {/* Existing Card Content */}

            <View style={globalStyles.sipHeaderRow}>
              <Text style={globalStyles.sipTitle}>{scheme.scheme_name}</Text>

              <ChevronRight size={20} color={THEME.colors.goldPrimary} />
            </View>

            <View style={globalStyles.sipStatsRow}>
              <View>
                <Text style={globalStyles.sipStatLabel}>
                  {STRINGS.home.invested}
                </Text>

                <Text style={globalStyles.sipStatValue}>
                  ₹
                  {(customerScheme.total_paid_amount ?? 0).toLocaleString(
                    "en-IN",
                  )}
                </Text>
              </View>

              <View>
                <Text style={globalStyles.sipStatLabel}>
                  {STRINGS.home.goldEarned}
                </Text>

                <Text style={globalStyles.sipStatValue}>
                  {(customerScheme.total_gold_grams ?? 0).toFixed(3)}g
                </Text>
              </View>

              <View>
                <Text style={globalStyles.sipStatLabel}>
                  {customerScheme.scheme_type} PLAN
                </Text>

                <Text style={globalStyles.sipStatValue}>
                  ₹{customerScheme.installment_amount.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
