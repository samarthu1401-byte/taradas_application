import React from "react";
import { Text, View } from "react-native";
import { TrendingUp, TrendingDown } from "lucide-react-native";
import { globalStyles, THEME } from "../styles/themeStyles";
import { STRINGS } from "../constants/strings";
import GoldRateService from "../services/goldRateService";
import { Skeleton } from "./ui/Skeleton";

interface GoldPriceCardProps {
  loading?: boolean;
}

export default function GoldPriceCard({ loading }: GoldPriceCardProps) {
  const goldRates = GoldRateService.getGoldRates();

  if (loading) {
    return (
      <View style={globalStyles.cardContainer}>
        <Skeleton width={100} height={12} style={{ marginBottom: 12 }} />
        <Skeleton width={180} height={32} style={{ marginBottom: 8 }} />
        <Skeleton width={140} height={12} style={{ marginBottom: 20 }} />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Skeleton width={80} height={24} borderRadius={12} />
          <Skeleton width={100} height={12} style={{ marginTop: 6 }} />
        </View>
      </View>
    );
  }

  if (!goldRates || goldRates.length === 0) {
    return (
      <View style={globalStyles.cardContainer}>
        <Text style={globalStyles.cardLabel}>TODAY&apos;S GOLD RATE</Text>
        <Text style={{ color: THEME.colors.textSecondary, marginTop: 10 }}>Gold rate is temporarily unavailable.</Text>
      </View>
    );
  }

  const today = goldRates[0];
  const yesterday = goldRates[1] ?? today;

  const difference = today.gold24K - yesterday.gold24K;
  const percentage =
    yesterday.gold24K === 0
      ? 0
      : (difference / yesterday.gold24K) * 100;

  const isUp = difference >= 0;

  return (
    <View style={globalStyles.cardContainer}>

      <Text style={globalStyles.cardLabel}>
        {STRINGS.home.liveRateLabel}
      </Text>

      <Text style={globalStyles.mainPrice}>
        ₹{today.gold24K.toLocaleString("en-IN")}
      </Text>

      <Text style={globalStyles.subPriceLabel}>
        Per gram • 24 Karat Gold
      </Text>

      <View style={globalStyles.badgeRow}>

        <View
          style={[
            globalStyles.trendingBadge,
            {
              backgroundColor: isUp
                ? "rgba(16,185,129,0.15)"
                : "rgba(239,68,68,0.15)",
            },
          ]}
        >

          {isUp ? (
            <TrendingUp
              size={14}
              color={THEME.colors.success}
            />
          ) : (
            <TrendingDown
              size={14}
              color="#EF4444"
            />
          )}

          <Text
            style={[
              globalStyles.trendingText,
              {
                color: isUp
                  ? THEME.colors.success
                  : "#EF4444",
              },
            ]}
          >
            ₹{Math.abs(difference).toFixed(2)} ({Math.abs(percentage).toFixed(2)}%)
          </Text>

        </View>

        <Text style={globalStyles.updatedText}>
          Updated Today
        </Text>

      </View>

    </View>
  );
}
