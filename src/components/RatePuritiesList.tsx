import React from "react";
import { Text, View } from "react-native";
import { Triangle } from "lucide-react-native";
import { globalStyles } from "../styles/themeStyles";

interface GoldRate {
  date: string;
  gold24K: number;
  gold22K: number;
  gold18K: number;
}

interface Props {
  goldRates: GoldRate[];
}

export default function RatePuritiesList({ goldRates }: Props) {

  if (goldRates.length === 0) return null;

  const today = goldRates[0];
  const yesterday = goldRates[1] ?? today;

  const createItem = (
    karat: string,
    subtitle: string,
    todayPrice: number,
    yesterdayPrice: number
  ) => {

    const diff = todayPrice - yesterdayPrice;
    const percentage = (diff / yesterdayPrice) * 100;

    return {
      karat,
      subtitle,
      price: todayPrice,
      diff,
      percentage,
      isUp: diff >= 0,
    };
  };

  const purityData = [
    createItem(
      "24 Karat",
      "999.9 Purity",
      today.gold24K,
      yesterday.gold24K
    ),

    createItem(
      "22 Karat",
      "916 Purity · BIS Hallmark",
      today.gold22K,
      yesterday.gold22K
    ),

    createItem(
      "18 Karat",
      "750 Purity",
      today.gold18K,
      yesterday.gold18K
    ),
  ];

  return (
    <View style={{ marginBottom: 24 }}>

      <Text style={[globalStyles.cardLabel, { marginBottom: 12 }]}>
        ALL RATES — PER GRAM
      </Text>

      {purityData.map((item) => (

        <View key={item.karat} style={globalStyles.purityRow}>

          <View style={globalStyles.purityLeft}>
            <Text style={globalStyles.purityTitle}>
              {item.karat}
            </Text>

            <Text style={globalStyles.puritySubtitle}>
              {item.subtitle}
            </Text>
          </View>

          <View style={globalStyles.purityRight}>

            <Text style={globalStyles.purityPrice}>
              ₹{item.price.toLocaleString("en-IN")}
            </Text>

            <View style={globalStyles.trendIndicatorRow}>

              {item.isUp ? (
                <Triangle
                  size={8}
                  color="#10B981"
                  fill="#10B981"
                />
              ) : (
                <Triangle
                  size={8}
                  color="#F87171"
                  fill="#F87171"
                  style={{
                    transform: [{ rotate: "180deg" }],
                  }}
                />
              )}

              <Text
                style={[
                  globalStyles.trendIndicatorText,
                  {
                    color: item.isUp
                      ? "#10B981"
                      : "#F87171",
                  },
                ]}
              >
                ₹{Math.abs(item.diff).toFixed(2)} (
                {Math.abs(item.percentage).toFixed(2)}%)
              </Text>

            </View>

          </View>

        </View>

      ))}

    </View>
  );
}