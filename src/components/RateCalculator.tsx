import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AlertCircle } from "lucide-react-native";
import { globalStyles, THEME } from "../styles/themeStyles";
import { STRINGS } from "../constants/strings";

interface GoldRate {
  gold24K: number;
  gold22K: number;
  gold18K: number;
}

interface Props {
  goldRates: GoldRate[];
}

export default function RateCalculator({ goldRates }: Props) {

  const [weight, setWeight] = useState("");
  const [purity, setPurity] = useState<"24K" | "22K" | "18K">("24K");

  if (goldRates.length === 0) {
    return null;
  }

  const today = goldRates[0];
  const rate = purity === "24K" ? today.gold24K : purity === "18K" ? today.gold18K : today.gold22K;

  const value = weight
    ? parseFloat(weight) * rate
    : 0;

  return (

    <View
      style={[
        globalStyles.cardContainer,
        {
          marginBottom: 30,
        },
      ]}
    >

      <View
        style={[
          globalStyles.liveRateLabelRow,
          {
            marginBottom: 14,
          },
        ]}
      >

        <AlertCircle
          size={16}
          color={THEME.colors.goldPrimary}
        />

        <Text style={globalStyles.sipTitle}>
          {STRINGS.goldRate.calculatorTitle}
        </Text>

      </View>

      {/* Weight */}

      <View style={globalStyles.calcInputRow}>

        <View
          style={[
            globalStyles.calcInputContainer,
            {
              flex: 1,
            },
          ]}
        >

          <TextInput
            style={globalStyles.calcInput}
            placeholder={STRINGS.goldRate.weightPlaceholder}
            placeholderTextColor="#544D3F"
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
          />

        </View>

      </View>

      {/* Purity Selector */}

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 16,
          marginBottom: 16,
        }}
      >

        {(["24K", "22K", "18K"] as const).map((item) => (

          <TouchableOpacity
            key={item}
            onPress={() => setPurity(item)}
            style={{
              flex: 1,
              marginHorizontal: 4,
              paddingVertical: 10,
              borderRadius: 10,
              alignItems: "center",
              backgroundColor:
                purity === item
                  ? THEME.colors.goldPrimary
                  : THEME.colors.surface,
            }}
          >

            <Text
              style={{
                color:
                  purity === item
                    ? THEME.colors.black
                    : THEME.colors.white,
                fontWeight: "700",
              }}
            >
              {item}
            </Text>

          </TouchableOpacity>

        ))}

      </View>

      {/* Current Rate */}

      <Text
        style={{
          color: "#BDBDBD",
          textAlign: "center",
          marginBottom: 12,
          fontSize: 13,
        }}
      >
        Current Rate : ₹{rate.toLocaleString("en-IN")} / gram
      </Text>

      {/* Result */}

      <View style={globalStyles.calcDisplayFrame}>

        <Text
          style={[
            globalStyles.mainPrice,
            {
              fontSize: 32,
              color: THEME.colors.goldPrimary,
              marginVertical: 0,
            },
          ]}
        >
          ₹{Math.round(value).toLocaleString("en-IN")}
        </Text>

        <Text style={globalStyles.calcDisplayLabel}>
          Estimated Gold Value
        </Text>

      </View>

    </View>

  );
}



