import { useRouter } from "expo-router";
import { ChevronRight, TrendingUp, Wallet } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import { globalStyles, THEME } from "../styles/themeStyles";

interface Transaction {
  _id: string;
  scheme_name?: string;
  amount: number;
  payment_status: string;
  installments_covered: number;
  createdAt: string;
  razorpay_order_id: string;
}

export default function RecentTransactions() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await CustomerSchemeService.loadTop10Transactions();
      setTransactions(data || []);
    } catch (err) {
      console.error("Failed to load transactions", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          globalStyles.txSectionContainer,
          { alignItems: "center", padding: 20 },
        ]}
      >
        <ActivityIndicator color={THEME.colors.goldPrimary} />
      </View>
    );
  }

  return (
    <View style={globalStyles.txSectionContainer}>
      <View style={[globalStyles.sipHeaderRow, { marginBottom: 12 }]}>
        <Text style={globalStyles.cardLabel}>{STRINGS.home.recentTxTitle}</Text>

        {transactions.length > 0 && (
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
            <ChevronRight size={16} color={THEME.colors.goldPrimary} />
          </TouchableOpacity>
        )}
      </View>
      {transactions.length === 0 ? (
        <View style={globalStyles.emptyStateContainer}>
          <Wallet
            size={48}
            color={THEME.colors.goldPrimary}
            strokeWidth={1.5}
          />

          <Text style={globalStyles.emptyStateText}>No transactions yet</Text>

          <Text style={globalStyles.emptyStateSubText}>
            Create your first scheme to start building your savings.
          </Text>

          <TouchableOpacity style={globalStyles.createButton}>
            <Text style={globalStyles.createButtonText}>
              Create First Scheme
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={globalStyles.txListWrapper}>
          {transactions.map((tx) => {
            const isCredit =
              tx.payment_status === "REFUND" || tx.payment_status === "CREDIT";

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
                      date: tx.createdAt,
                      amount: tx.amount.toString(),
                      status: tx.payment_status,
                      orderId: tx.razorpay_order_id,
                      installmentsCovered: tx.installments_covered?.toString(),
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
                      {tx.scheme_name || "Unknown Scheme"}
                    </Text>
                    <Text style={globalStyles.txDate}>
                      {new Date(tx.createdAt).toLocaleDateString("en-IN")}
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
      )}
    </View>
  );
}
