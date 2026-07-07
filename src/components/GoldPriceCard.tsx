import React from "react";
import { Text, View } from "react-native";
import { TrendingUp, TrendingDown } from "lucide-react-native";
import { globalStyles, THEME } from "../styles/themeStyles";
import { STRINGS } from "../constants/strings";
import GoldRateService from "../services/goldRateService";

export default function GoldPriceCard() {

  const goldRates = GoldRateService.getGoldRates();

  if (!goldRates || goldRates.length === 0) {
    return null;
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