import { useRouter } from "expo-router";
import { CheckCircle2, ChevronRight, Clock3, Wallet, XCircle } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import { useCustomerContext } from "../context/CustomerContext";
import { globalStyles, THEME } from "../styles/themeStyles";
import { Skeleton } from "./ui/Skeleton";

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
  const { customer, loading: customerLoading } = useCustomerContext();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await CustomerSchemeService.loadTop10Transactions();
      setTransactions(data || []);
    } catch (err) {
      console.error("Failed to load transactions", err);
      setError("Unable to load recent transactions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (customerLoading) return;
    if (!customer) {
      setTransactions([]);
      setLoading(false);
      return;
    }
    void loadTransactions();
  }, [customer, customerLoading, loadTransactions]);

  if (loading) {
    return (
      <View style={globalStyles.txSectionContainer}>
        <View style={[globalStyles.sipHeaderRow, { marginBottom: 12 }]}>
          <Skeleton width={120} height={12} />
        </View>
        <View style={globalStyles.txListWrapper}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={[globalStyles.txRow, { borderBottomWidth: i === 3 ? 0 : 1 }]}>
              <View style={globalStyles.txLeftSection}>
                <Skeleton width={40} height={40} borderRadius={20} />
                <View>
                  <Skeleton width={120} height={14} style={{ marginBottom: 4 }} />
                  <Skeleton width={80} height={10} />
                </View>
              </View>
              <View style={globalStyles.txRightSection}>
                <Skeleton width={60} height={14} style={{ marginBottom: 4 }} />
                <Skeleton width={50} height={10} />
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (error) return <View style={[globalStyles.txSectionContainer, { padding: 20, alignItems: "center" }]}><Text style={{ color: THEME.colors.error, marginBottom: 12 }}>{error}</Text><TouchableOpacity onPress={() => void loadTransactions()}><Text style={{ color: THEME.colors.goldPrimary, fontWeight: "800" }}>RETRY</Text></TouchableOpacity></View>;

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

          <TouchableOpacity style={globalStyles.createButton} onPress={() => router.push("/(tabs)/sip")}>
            <Text style={globalStyles.createButtonText}>
              Create First Scheme
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={globalStyles.txListWrapper}>
          {transactions.map((tx) => {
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
    </View>
  );
}
