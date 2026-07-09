import { useRouter } from "expo-router";
import { ArrowLeft, TrendingUp, Wallet } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { STRINGS } from "../constants/strings";
import UserSchemeService from "../services/customerSchemeService"; // Adjusted to your service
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

interface AllTransactionsScreenProps {
  onBack: () => void;
}

export default function AllTransactionsScreen({
  onBack,
}: AllTransactionsScreenProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllTransactions();
  }, []);

  const loadAllTransactions = async () => {
    try {
      setLoading(true);
      const data = await UserSchemeService.loadAllTransactions();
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
        style={{
          flex: 1,
          backgroundColor: THEME.colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator color={THEME.colors.goldPrimary} size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={[
          globalStyles.headerContainer,
          {
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            marginBottom: 20,
          },
        ]}
      >
        <TouchableOpacity onPress={onBack} activeOpacity={0.7}>
          <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>
        <Text
          style={[globalStyles.userNameText, { fontSize: 20, marginTop: 0 }]}
        >
          {STRINGS.home.allTransactionsTitle}
        </Text>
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
            Your transaction history will appear here once you start.
          </Text>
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
                      {tx.scheme_name || "Scheme Transaction"}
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
                    {isCredit ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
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
    </ScrollView>
  );
}
