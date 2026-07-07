import React from "react";
import { Text, View } from "react-native";
import { TrendingUp, TrendingDown } from "lucide-react-native";
import { globalStyles, THEME } from "../styles/themeStyles";

interface GoldRate {
  date: string;
  gold24K: number;
  gold22K: number;
  gold18K: number;
}

interface Props {
  goldRates: GoldRate[];
}

export default function RateHeaderSummary({ goldRates }: Props) {

  if (goldRates.length === 0) {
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
    <View style={globalStyles.headerContainer}>

      <View style={globalStyles.liveRateLabelRow}>
        <View style={globalStyles.liveDot} />
        <Text
          style={[
            globalStyles.cardLabel,
            { color: THEME.colors.success },
          ]}
        >
          LIVE RATE • TODAY
        </Text>
      </View>

      <Text
        style={[
          globalStyles.mainPrice,
          {
            fontSize: 42,
            color: THEME.colors.white,
          },
        ]}
      >
        ₹{today.gold24K.toLocaleString("en-IN")}
      </Text>

      <Text style={globalStyles.subPriceLabel}>
        Per gram · 24 Karat Gold
      </Text>

      <View
        style={[
          globalStyles.badgeRow,
          {
            marginTop: 10,
            marginBottom: 0,
          },
        ]}
      >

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
              color="#10B981"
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
                  ? "#10B981"
                  : "#EF4444",
              },
            ]}
          >
            ₹{Math.abs(difference).toFixed(2)} (
            {Math.abs(percentage).toFixed(2)}%)
          </Text>

        </View>

        <Text style={globalStyles.vsYesterdayText}>
          vs yesterday
        </Text>

      </View>

    </View>
  );
}