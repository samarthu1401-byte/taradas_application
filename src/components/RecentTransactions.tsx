import React, { useEffect, useState } from "react";
import { Text, View, TouchableOpacity } from "react-native";
import { TrendingUp, ChevronRight } from "lucide-react-native";
import { useRouter } from "expo-router";

import { globalStyles, THEME } from "../styles/themeStyles";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";

export default function RecentTransactions() {
  const router = useRouter();

  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const data = await CustomerSchemeService.loadTop10Transactions();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View style={globalStyles.txSectionContainer}>
      <View style={[globalStyles.sipHeaderRow, { marginBottom: 12 }]}>
        <Text style={globalStyles.cardLabel}>
          {STRINGS.home.recentTxTitle}
        </Text>

        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", gap: 2 }}
          activeOpacity={0.7}
          onPress={() => router.push("/transactions")}
        >
          <Text
            style={[
              globalStyles.cardLabel,
              { color: THEME.colors.goldPrimary },
            ]}
          >
            {STRINGS.common.viewAll}
          </Text>
          <ChevronRight
            size={16}
            color={THEME.colors.goldPrimary}
          />
        </TouchableOpacity>
      </View>

      <View style={globalStyles.txListWrapper}>
        {transactions.map((tx) => {
          const isCredit =
            tx.payment_status === "REFUND" ||
            tx.payment_status === "CREDIT";

          return (
            <TouchableOpacity
              key={tx._id}
              style={globalStyles.txRow}
              activeOpacity={0.7}
              onPress={() =>
                router.push({
                  pathname: "/wallet/transaction-detail",
                  params: {
                    id: tx._id,
                    schemeName: tx.scheme_name,
                    amount: tx.amount.toString(),
                    status: tx.payment_status,
                    date: tx.createdAt,
                    installmentsCovered:
                      tx.installments_covered?.toString(),
                    orderId: tx.razorpay_order_id,
                  },
                })
              }
            >
              <View style={globalStyles.txLeftSection}>
                <View style={globalStyles.txIconBox}>
                  <TrendingUp
                    size={18}
                    color={THEME.colors.goldPrimary}
                    strokeWidth={1.5}
                  />
                </View>

                <View>
                  <Text style={globalStyles.txTitle}>
                    {tx.scheme_name}
                  </Text>

                  <Text style={globalStyles.txDate}>
                    {new Date(tx.createdAt).toLocaleString("en-IN")}
                  </Text>
                </View>
              </View>

              <View style={globalStyles.txRightSection}>
                <Text
                  style={[
                    globalStyles.txAmountText,
                    {
                      color: isCredit
                        ? THEME.colors.success
                        : THEME.colors.error,
                    },
                  ]}
                >
                  ₹{tx.amount.toLocaleString("en-IN")}
                </Text>

                <Text style={globalStyles.historyUpcomingText}>
                  {tx.payment_status}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}