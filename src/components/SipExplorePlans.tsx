import { ChevronRight, Coins } from "lucide-react-native";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import SchemeService from "../services/schemeService";
import { THEME } from "../styles/themeStyles";

const filters = ["ALL", "DAILY", "WEEKLY", "MONTHLY"];

export default function SipExplorePlans() {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const plans = useMemo(
    () => SchemeService.getSchemes().filter((plan) => filter === "ALL" || plan.scheme_type === filter),
    [filter]
  );

  return (
    <View style={{ marginBottom: 42 }}>
      <View style={{ marginBottom: 14 }}>
        <Text style={{ color: THEME.colors.goldPrimary, fontSize: 10, fontWeight: "900", letterSpacing: 1.4 }}>
          AVAILABLE TO ENROLL
        </Text>
        <Text style={{ color: THEME.colors.white, fontSize: 21, fontWeight: "900", marginTop: 5 }}>
          Compare gold plans
        </Text>
        <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 6 }}>
          All gold accumulated is strictly 24K Hallmark Pure Gold.
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 9, marginBottom: 16 }}
      >
        {filters.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setFilter(item)}
            style={{
              borderRadius: 14,
              paddingHorizontal: 15,
              paddingVertical: 10,
              backgroundColor: filter === item ? THEME.colors.goldPrimary : THEME.colors.cardBg,
              borderWidth: 1,
              borderColor: filter === item ? THEME.colors.goldPrimary : THEME.colors.border,
            }}
          >
            <Text
              style={{
                color: filter === item ? THEME.colors.black : THEME.colors.textSecondary,
                fontSize: 10,
                fontWeight: "900",
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {plans.map((plan) => {
        const totalAmount = plan.installment_amount * plan.total_installments;
        return (
          <TouchableOpacity
            key={plan._id}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: "/wallet/scheme-info",
                params: { scheme: JSON.stringify(plan) },
              })
            }
            style={{
              backgroundColor: THEME.colors.cardBg,
              borderRadius: 19,
              padding: 18,
              borderWidth: 1,
              borderColor: THEME.colors.border,
              marginBottom: 14,
            }}
          >
            {/* Header row - identical to WalletScreen card header */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
              <View
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  backgroundColor: "rgba(212,175,55,0.12)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Coins size={21} color={THEME.colors.goldPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: THEME.colors.white, fontSize: 16, fontWeight: "800" }}>
                  {plan.scheme_name} · 24K Pure Gold
                </Text>
                <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>
                  {plan.scheme_type} gold plan · {plan.total_installments} Installments
                </Text>
              </View>
              <ChevronRight size={19} color={THEME.colors.goldPrimary} />
            </View>

            {/* 3-column stats row - identical to WalletScreen stats row */}
            <View style={{ flexDirection: "row", marginBottom: 15 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Installment</Text>
                <Text style={{ color: THEME.colors.white, fontWeight: "800", marginTop: 5 }}>
                  ₹{plan.installment_amount.toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Duration</Text>
                <Text style={{ color: THEME.colors.white, fontWeight: "700", marginTop: 5, fontSize: 12 }}>
                  {plan.duration_months || 12} Months
                </Text>
              </View>
              <View style={{ flex: 1, alignItems: "flex-end" }}>
                <Text style={{ color: THEME.colors.textSecondary, fontSize: 11 }}>Total Pay</Text>
                <Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800", marginTop: 5 }}>
                  ₹{totalAmount.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>

            {/* Bonus banner box - identical to WalletScreen bonus box */}
            <View
              style={{
                backgroundColor: "rgba(212,175,55,0.07)",
                borderRadius: 12,
                padding: 10,
                borderWidth: 1,
                borderColor: "rgba(212,175,55,0.2)",
                marginTop: 4,
              }}
            >
              <Text style={{ color: THEME.colors.goldPrimary, fontSize: 12, fontWeight: "900" }}>
                🎁 ₹1,000 Bonus Gold on 12th Installment
              </Text>
              <Text style={{ color: THEME.colors.textSecondary, fontSize: 11, marginTop: 3 }}>
                Complete 12 installments to earn ₹1,000 bonus gold credited to your wallet balance.
              </Text>
            </View>

            {/* CTA action bar */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderTopWidth: 1,
                borderTopColor: THEME.colors.borderDark,
                marginTop: 14,
                paddingTop: 12,
              }}
            >
              <Text style={{ color: THEME.colors.textSecondary, fontSize: 12, fontWeight: "600" }}>
                Lock 24K Hallmark Gold Rate
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Text style={{ color: THEME.colors.goldPrimary, fontSize: 11, fontWeight: "900" }}>
                  ENROLL NOW
                </Text>
                <ChevronRight size={16} color={THEME.colors.goldPrimary} />
              </View>
            </View>
          </TouchableOpacity>
        );
      })}

      {!plans.length ? (
        <View
          style={{
            marginHorizontal: 18,
            borderRadius: 18,
            padding: 22,
            backgroundColor: THEME.colors.cardBg,
            alignItems: "center",
          }}
        >
          <Text style={{ color: THEME.colors.textSecondary }}>
            No {filter.toLowerCase()} plans are currently available.
          </Text>
        </View>
      ) : null}
    </View>
  );
}
