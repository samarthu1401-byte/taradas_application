import { useRouter } from "expo-router";
import { CheckCircle2, Clock, XCircle } from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

import CustomerSchemeService from "../services/customerSchemeService";
import { globalStyles, THEME } from "../styles/themeStyles";
interface Transaction {
  _id: string;
  customer_scheme_id: string;
  customer_id: string;
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  amount: number;
  payment_status: string;
  installments_covered: number;
  createdAt: string;
  updatedAt: string;
  scheme_name?: string;
}

interface Props {
  customerSchemeId: string;
}

export default function SipPaymentHistory({ customerSchemeId }: Props) {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await CustomerSchemeService.loadSchemeTransactions(customerSchemeId);

      setTransactions(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load payment history.");
    } finally {
      setLoading(false);
    }
  }, [customerSchemeId]);
  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);
  if (loading) {
    return (
      <View style={globalStyles.txSectionContainer}>
        <Text style={globalStyles.cardLabel}>PAYMENT HISTORY</Text>

        <View
          style={{
            paddingVertical: 24,
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="small" color={THEME.colors.goldPrimary} />
        </View>
      </View>
    );
  }
  if (error) return <View style={globalStyles.txSectionContainer}><Text style={globalStyles.cardLabel}>PAYMENT HISTORY</Text><Text style={{ color: THEME.colors.error, textAlign: "center", marginTop: 20 }}>{error}</Text><TouchableOpacity onPress={() => void loadTransactions()}><Text style={{ color: THEME.colors.goldPrimary, textAlign: "center", marginTop: 12, fontWeight: "800" }}>RETRY</Text></TouchableOpacity></View>;
  if (!loading && transactions.length === 0) {
    return (
      <View style={globalStyles.txSectionContainer}>
        <Text style={globalStyles.cardLabel}>PAYMENT HISTORY</Text>

        <Text
          style={{
            color: THEME.colors.textSecondary,
            textAlign: "center",
            marginTop: 20,
          }}
        >
          No transactions found.
        </Text>
      </View>
    );
  } else {
    return (
      <View style={globalStyles.txSectionContainer}>
        <Text style={globalStyles.cardLabel}>PAYMENT HISTORY</Text>

        <View style={[globalStyles.txListWrapper, { marginTop: 12 }]}>
          {transactions.map((tx) => {
            const isSuccess = tx.payment_status === "SUCCESS";
            const isFailed = tx.payment_status === "FAILED";

            const Icon = isSuccess ? CheckCircle2 : isFailed ? XCircle : Clock;

            const iconColor = isSuccess
              ? "#34D399"
              : isFailed
                ? "#EF4444"
                : "#E6C66D";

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
                      paymentId: tx.razorpay_payment_id || "",
                    },
                  })
                }
              >
                <View style={globalStyles.txLeftSection}>
                  <View
                    style={[
                      globalStyles.historyStatusContainer,
                      {
                        backgroundColor: THEME.colors.surface,
                      },
                    ]}
                  >
                    <Icon size={16} color={iconColor} strokeWidth={2.5} />
                  </View>

                  <View>
                    <Text style={globalStyles.txTitle}>{tx.scheme_name}</Text>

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
                        color: THEME.colors.white,
                      },
                    ]}
                  >
                    ₹{tx.amount.toLocaleString("en-IN")}
                  </Text>

                  <Text
                    style={
                      isSuccess
                        ? globalStyles.historyPaidText
                        : globalStyles.historyUpcomingText
                    }
                  >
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
}




