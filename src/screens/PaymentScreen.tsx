import { ArrowLeft, CalendarClock, Minus, Plus } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
    Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import PaymentService from "../services/paymentService";
import { useCustomerContext } from "../context/CustomerContext";
import { useRouter } from "expo-router";
import { globalStyles, paymentStyles, THEME } from "../styles/themeStyles";
import { indiaDateKey, indiaDisplayDate } from "../utils/indiaDate";

interface CustomerScheme {
  _id: string;
  scheme_name: string;
  installment_amount: number;
  total_installments: number;
  total_paid_amount: number;
  installments_paid: number;
  scheme_type: "DAILY" | "WEEKLY" | "MONTHLY";
  enrolled_date: string;
}

interface PaymentScreenProps {
  customerScheme: CustomerScheme;
  onBack: () => void;
}

export default function PaymentScreen({
  customerScheme,
  onBack,
}: PaymentScreenProps) {
  const [loading, setLoading] = useState(false);
  const { customer } = useCustomerContext();
  const router = useRouter();
  const content = STRINGS.paymentScreen;

  const baseAmount = customerScheme.installment_amount;
  const remainingInstallments = useMemo(() => {
    const paid = customerScheme.installments_paid ?? 0;
    return Math.max(0, customerScheme.total_installments - paid);
  }, [customerScheme.installments_paid, customerScheme.total_installments]);
  const [selectedInstallments, setSelectedInstallments] = useState(1);
  const payableInstallments = Math.min(Math.max(selectedInstallments, 1), Math.max(remainingInstallments, 1));
  const totalAmount = baseAmount * payableInstallments;
  const nextDueDate = new Date(customerScheme.enrolled_date);
  const paidCount = customerScheme.installments_paid ?? 0;
  if (customerScheme.scheme_type === "DAILY") nextDueDate.setDate(nextDueDate.getDate() + paidCount);
  if (customerScheme.scheme_type === "WEEKLY") nextDueDate.setDate(nextDueDate.getDate() + paidCount * 7);
  if (customerScheme.scheme_type === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + paidCount);
  nextDueDate.setHours(0, 0, 0, 0);
  const selectedDueDates = Array.from({ length: payableInstallments }, (_, offset) => {
    const date = new Date(customerScheme.enrolled_date);
    const scheduleIndex = paidCount + offset;
    if (customerScheme.scheme_type === "DAILY") date.setDate(date.getDate() + scheduleIndex);
    if (customerScheme.scheme_type === "WEEKLY") date.setDate(date.getDate() + scheduleIndex * 7);
    if (customerScheme.scheme_type === "MONTHLY") date.setMonth(date.getMonth() + scheduleIndex);
    return date;
  });

  const handlePay = async () => {
    try {
      setLoading(true);
      if (remainingInstallments <= 0) {
        Alert.alert("Scheme completed", "All installments for this scheme have already been paid.");
        return;
      }

      const order = await CustomerSchemeService.createGoldPayment(
        customerScheme._id,
        totalAmount,
        payableInstallments,
      );
      if (Platform.OS !== "web") {
        router.push({ pathname: "/wallet/razorpay-checkout", params: { order: JSON.stringify(order), customerSchemeId: customerScheme._id, installmentsCount: String(payableInstallments), customer: JSON.stringify(customer || {}) } });
        return;
      }
      const paymentResult = await PaymentService.openPayment(order, customer || {});

      if (!paymentResult.success) {
        const paymentError: any = paymentResult.error;
        router.push({ pathname: "/wallet/payment-result", params: { status: paymentResult.cancelled ? "cancelled" : "failed", customerSchemeId: customerScheme._id, orderId: order.orderId, message: paymentResult.cancelled ? "You closed checkout. No amount was charged." : paymentError?.description || paymentError?.message || "Payment could not be completed." } });
        return;
      }

      /**
       * Returns
       *
       * razorpay_payment_id
       * razorpay_order_id
       * razorpay_signature
       */

      router.push({ pathname: "/wallet/payment-result", params: { status: "processing", customerSchemeId: customerScheme._id, installmentsCount: String(payableInstallments), orderId: order.orderId, paymentId: paymentResult.payment.razorpay_payment_id } });
    } catch (err: any) {
      console.error(err);
      Alert.alert("Payment unavailable", err?.errors?.[0]?.message || err?.message || "Unable to initiate payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={paymentStyles.container}>
        <View
          style={[
            globalStyles.headerContainer,
            { flexDirection: "row", alignItems: "center", gap: 14 },
          ]}
        >
          <TouchableOpacity
            onPress={onBack}
            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          >
            <ArrowLeft color={THEME.colors.goldPrimary} size={24} />
          </TouchableOpacity>
          <Text style={[globalStyles.userNameText, { marginTop: 0 }]}>
            {content.headerTitle}
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={paymentStyles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={paymentStyles.label}>{content.schemeLabel}</Text>
          <Text style={paymentStyles.value}>{customerScheme.scheme_name}</Text>

          <Text style={paymentStyles.label}>{customerScheme.scheme_type} INSTALLMENT</Text>
          <Text style={paymentStyles.value}>
            ₹{baseAmount.toLocaleString()}
          </Text>

          <Text style={paymentStyles.label}>NEXT DUE DATE</Text>
          <Text style={paymentStyles.value}>{indiaDisplayDate(nextDueDate)}</Text>

          {remainingInstallments > 1 ? <View style={{ backgroundColor: "rgba(212,175,55,0.08)", borderWidth: 1, borderColor: "rgba(212,175,55,0.3)", borderRadius: 18, padding: 16, marginBottom: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <CalendarClock size={20} color={THEME.colors.goldPrimary} />
              <View style={{ flex: 1 }}><Text style={{ color: THEME.colors.white, fontSize: 15, fontWeight: "800" }}>{remainingInstallments} installments remaining</Text><Text style={{ color: THEME.colors.textSecondary, fontSize: 12, marginTop: 3 }}>Select how many installments to pay now, or pay all remaining at once.</Text></View>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, borderColor: THEME.colors.border, overflow: "hidden" }}>
                <TouchableOpacity onPress={() => setSelectedInstallments((count) => Math.max(1, count - 1))} style={{ width: 44, height: 42, alignItems: "center", justifyContent: "center" }}><Minus size={17} color={THEME.colors.goldPrimary} /></TouchableOpacity>
                <Text style={{ color: THEME.colors.white, minWidth: 42, textAlign: "center", fontSize: 16, fontWeight: "900" }}>{payableInstallments}</Text>
                <TouchableOpacity onPress={() => setSelectedInstallments((count) => Math.min(remainingInstallments, count + 1))} style={{ width: 44, height: 42, alignItems: "center", justifyContent: "center" }}><Plus size={17} color={THEME.colors.goldPrimary} /></TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => setSelectedInstallments(remainingInstallments)} style={{ borderRadius: 14, backgroundColor: THEME.colors.goldPrimary, paddingHorizontal: 16, paddingVertical: 13 }}><Text style={{ color: THEME.colors.black, fontSize: 11, fontWeight: "900" }}>PAY ALL ({remainingInstallments})</Text></TouchableOpacity>
            </View>
            <View style={{ marginTop: 14, paddingTop: 13, borderTopWidth: 1, borderTopColor: "rgba(212,175,55,0.2)" }}><Text style={{ color: THEME.colors.goldMuted, fontSize: 10, fontWeight: "900", letterSpacing: 1 }}>INSTALLMENT DATES</Text><Text style={{ color: THEME.colors.white, fontSize: 12, lineHeight: 19, marginTop: 6 }}>{selectedDueDates.map((date) => indiaDisplayDate(date)).join("  |  ")}</Text></View>
          </View> : null}

          <View style={paymentStyles.totalBox}>
            <Text style={{ color: THEME.colors.textDark }}>
              {content.totalLabel}
            </Text>
            <Text style={paymentStyles.totalValue}>
              ₹{totalAmount.toLocaleString()}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              globalStyles.button,
              {
                backgroundColor: THEME.colors.goldPrimary,
                paddingVertical: 18,
                opacity: loading || remainingInstallments <= 0 ? 0.6 : 1,
              },
            ]}
            onPress={handlePay}
            disabled={loading || remainingInstallments <= 0}
          >
            {loading ? (
              <ActivityIndicator color={THEME.colors.textDark ?? "#000"} />
            ) : (
              <Text
                style={{
                  fontWeight: "bold",
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                {content.payButton} ₹{totalAmount.toLocaleString()}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}



