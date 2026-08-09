import { useRouter } from "expo-router";
import { ArrowLeft, CheckCircle2, Clock3, Wallet, XCircle } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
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
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadAllTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await UserSchemeService.loadAllTransactions();
      setTransactions(data || []);
    } catch (err) {
      console.error("Failed to load transactions", err);
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAllTransactions();
  }, [loadAllTransactions]);

  if (loading && transactions.length === 0) {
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

  if (error) return <View style={{ flex: 1, backgroundColor: THEME.colors.background, justifyContent: "center", alignItems: "center", padding: 24 }}><Text style={{ color: THEME.colors.error, marginBottom: 14 }}>{error}</Text><TouchableOpacity onPress={() => void loadAllTransactions()}><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800" }}>RETRY</Text></TouchableOpacity></View>;

  const visibleTransactions = statusFilter === "ALL" ? transactions : transactions.filter((item) => item.payment_status === statusFilter);

  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      refreshControl={<RefreshControl refreshing={loading && transactions.length > 0} onRefresh={() => void loadAllTransactions()} tintColor={THEME.colors.goldPrimary} colors={[THEME.colors.goldPrimary]} />}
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }} contentContainerStyle={{ gap: 8 }}>{["ALL", "SUCCESS", "FAILED", "PENDING", "ABANDONED"].map((status) => <TouchableOpacity key={status} onPress={() => setStatusFilter(status)} style={{ borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: statusFilter === status ? THEME.colors.goldPrimary : THEME.colors.surface, borderWidth: 1, borderColor: statusFilter === status ? THEME.colors.goldPrimary : THEME.colors.border }}><Text style={{ color: statusFilter === status ? THEME.colors.black : THEME.colors.textSecondary, fontSize: 11, fontWeight: "800" }}>{status}</Text></TouchableOpacity>)}</ScrollView>

      {visibleTransactions.length === 0 ? (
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
          {visibleTransactions.map((tx) => {
            const isPositive = ["SUCCESS", "PAID", "CREDIT", "REFUND"].includes(tx.payment_status);
            const isFailed = tx.payment_status === "FAILED" || tx.payment_status === "ABANDONED";
            const StatusIcon = isPositive ? CheckCircle2 : isFailed ? XCircle : Clock3;
            const statusColor = isPositive ? THEME.colors.success : isFailed ? THEME.colors.error : THEME.colors.goldPrimary;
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
                    <StatusIcon
                      size={18}
                      color={statusColor}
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
                        color: isPositive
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
    </ScrollView>
  );
}




