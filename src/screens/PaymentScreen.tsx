import { ArrowLeft } from "lucide-react-native";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import PaymentService from "../services/paymentService";
import { globalStyles, paymentStyles, THEME } from "../styles/themeStyles";

interface CustomerScheme {
  _id: string;
  scheme_name: string;
  installment_amount: number;
  total_installments: number;
  total_paid_amount: number;
}

interface PaymentScreenProps {
  customerScheme: CustomerScheme;
  onBack: () => void;
}

export default function PaymentScreen({
  customerScheme,
  onBack,
}: PaymentScreenProps) {
  const [months, setMonths] = useState(1);
  const [loading, setLoading] = useState(false);
  const content = STRINGS.paymentScreen;

  const baseAmount = customerScheme.installment_amount;
  const totalInvestment =
    customerScheme.total_installments * customerScheme.installment_amount;

  const pendingAmount = Math.max(
    totalInvestment - (customerScheme.total_paid_amount ?? 0),
    0,
  );

  const maxMonths = Math.ceil(pendingAmount / baseAmount);
  const totalAmount = baseAmount * months;

  const handlePay = async () => {
    try {
      setLoading(true);
      if (totalAmount > pendingAmount) {
        Alert.alert(
          "Invalid Amount",
          `You can pay a maximum of ₹${pendingAmount.toLocaleString("en-IN")}.`,
        );
        return;
      }

      const order = await CustomerSchemeService.createGoldPayment(
        customerScheme._id,
        totalAmount,
      );
      console.log("1st passed ");
      console.log(order);

      const paymentResult = await PaymentService.openPayment(order);
      console.log("2nd passed");

      if (!paymentResult.success) {
        Alert.alert("Payment Cancelled", "Payment was cancelled.");
        return;
      }

      console.log(paymentResult.payment);

      /**
       * Returns
       *
       * razorpay_payment_id
       * razorpay_order_id
       * razorpay_signature
       */

      Alert.alert(
        "Payment Successful",
        paymentResult.payment.razorpay_payment_id,
      );

      // Next Step
      // await CustomerSchemeService.verifyPayment(...)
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

          <Text style={paymentStyles.label}>{content.amountLabel}</Text>
          <Text style={paymentStyles.value}>
            ₹{baseAmount.toLocaleString()}
          </Text>

          <Text style={paymentStyles.label}>{content.counterLabel}</Text>
          <View style={paymentStyles.counterRow}>
            <TouchableOpacity
              style={paymentStyles.counterBtn}
              onPress={() => setMonths(Math.max(1, months - 1))}
              disabled={loading}
            >
              <Text style={paymentStyles.counterText}>-</Text>
            </TouchableOpacity>

            <Text style={paymentStyles.monthsText}>{months} Month(s)</Text>

            <TouchableOpacity
              style={[
                paymentStyles.counterBtn,
                {
                  opacity: loading || months >= maxMonths ? 0.5 : 1,
                },
              ]}
              onPress={() => {
                if (months < maxMonths) {
                  setMonths(months + 1);
                }
              }}
              disabled={loading || months >= maxMonths}
            >
              <Text style={paymentStyles.counterText}>+</Text>
            </TouchableOpacity>
          </View>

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
                opacity: loading ? 0.6 : 1,
              },
            ]}
            onPress={handlePay}
            disabled={loading}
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
