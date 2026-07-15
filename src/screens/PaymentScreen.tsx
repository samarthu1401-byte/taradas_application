import { ArrowLeft } from "lucide-react-native";
import React, { useState } from "react";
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
  const totalAmount = baseAmount;
  const nextDueDate = new Date(customerScheme.enrolled_date);
  const paidCount = customerScheme.installments_paid ?? 0;
  if (customerScheme.scheme_type === "DAILY") nextDueDate.setDate(nextDueDate.getDate() + paidCount);
  if (customerScheme.scheme_type === "WEEKLY") nextDueDate.setDate(nextDueDate.getDate() + paidCount * 7);
  if (customerScheme.scheme_type === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + paidCount);
  nextDueDate.setHours(0, 0, 0, 0);
  const dueNow = indiaDateKey(nextDueDate) <= indiaDateKey();

  const handlePay = async () => {
    try {
      setLoading(true);
      if (!dueNow) {
        Alert.alert("Installment not due", `The next installment is due on ${indiaDisplayDate(nextDueDate)}.`);
        return;
      }

      const order = await CustomerSchemeService.createGoldPayment(
        customerScheme._id,
        totalAmount,
      );
      if (Platform.OS !== "web") {
        router.push({ pathname: "/wallet/razorpay-checkout", params: { order: JSON.stringify(order), customerSchemeId: customerScheme._id, customer: JSON.stringify(customer || {}) } });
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

      router.push({ pathname: "/wallet/payment-result", params: { status: "processing", customerSchemeId: customerScheme._id, orderId: order.orderId, paymentId: paymentResult.payment.razorpay_payment_id } });
    } catch (err) {
      console.error(err);
      Alert.alert("Payment Failed", "Unable to initiate payment.");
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
                opacity: loading || !dueNow ? 0.6 : 1,
              },
            ]}
            onPress={handlePay}
            disabled={loading || !dueNow}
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
