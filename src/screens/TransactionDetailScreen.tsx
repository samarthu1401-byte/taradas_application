import { ArrowLeft, CheckCircle2, Clock, Download, XCircle } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useCustomerContext } from "../context/CustomerContext";
import { sharePaymentReceipt } from "../services/receiptService";
import { globalStyles, THEME } from "../styles/themeStyles";

interface TransactionDetailProps {
  id: string;
  schemeName: string;
  date: string;
  amount: string;
  status: string;
  orderId: string;
  installmentsCovered: string;
  paymentId?: string;
  onBack: () => void;
}

export default function TransactionDetailScreen({
  id,
  schemeName,
  date,
  amount,
  status,
  orderId,
  installmentsCovered,
  paymentId,
  onBack,
}: TransactionDetailProps) {
  const { customer } = useCustomerContext();
  const [generating, setGenerating] = useState(false);
  const isSuccess = status === "SUCCESS";
  const isFailed = status === "FAILED" || status === "ABANDONED";

  const StatusIcon = isSuccess ? CheckCircle2 : isFailed ? XCircle : Clock;

  const statusColor = isSuccess ? "#34D399" : isFailed ? "#EF4444" : "#E6C66D";

  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          globalStyles.headerContainer,
          {
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
          },
        ]}
      >
        <TouchableOpacity onPress={onBack} activeOpacity={0.7}>
          <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>

        <Text
          style={[globalStyles.userNameText, { fontSize: 20, marginTop: 0 }]}
        >
          Transaction Receipt
        </Text>
      </View>

      <View
        style={[
          globalStyles.detailHeaderBox,
          {
            borderBottomWidth: 0,
            alignItems: "center",
          },
        ]}
      >
        <StatusIcon
          size={48}
          color={statusColor}
          style={{ marginBottom: 12 }}
        />

        <Text style={globalStyles.detailMainValue}>
          ₹{Number(amount).toLocaleString("en-IN")}
        </Text>

        <Text
          style={[
            globalStyles.historyPaidText,
            {
              fontSize: 14,
              marginTop: 8,
              color: statusColor,
            },
          ]}
        >
          {status}
        </Text>
      </View>

      <View style={globalStyles.infoCard}>
        <Text style={globalStyles.infoSectionTitle}>TRANSACTION DETAILS</Text>

        <View style={globalStyles.detailRow}>
          <Text style={globalStyles.detailRowLabel}>Scheme</Text>
          <Text style={globalStyles.detailRowValue}>{schemeName}</Text>
        </View>

        <View style={globalStyles.detailRow}>
          <Text style={globalStyles.detailRowLabel}>Transaction ID</Text>
          <Text style={globalStyles.detailRowValue}>{id}</Text>
        </View>

        <View style={globalStyles.detailRow}>
          <Text style={globalStyles.detailRowLabel}>Razorpay Order ID</Text>
          <Text style={globalStyles.detailRowValue}>{orderId}</Text>
        </View>

        <View style={globalStyles.detailRow}>
          <Text style={globalStyles.detailRowLabel}>Date & Time</Text>
          <Text style={globalStyles.detailRowValue}>
            {new Date(date).toLocaleString("en-IN")}
          </Text>
        </View>

        <View style={globalStyles.detailRow}>
          <Text style={globalStyles.detailRowLabel}>Installments Covered</Text>
          <Text style={globalStyles.detailRowValue}>{installmentsCovered}</Text>
        </View>

        <View
          style={[
            globalStyles.detailRow,
            {
              borderBottomWidth: 0,
            },
          ]}
        >
          <Text style={globalStyles.detailRowLabel}>Status</Text>

          <Text
            style={[
              globalStyles.detailRowValue,
              {
                color: statusColor,
                fontWeight: "600",
              },
            ]}
          >
            {status}
          </Text>
        </View>
      </View>
      {isSuccess ? <TouchableOpacity
        activeOpacity={0.82}
        disabled={generating}
        onPress={async () => {
          setGenerating(true);
          try {
            await sharePaymentReceipt({ transactionId: id, orderId, schemeName, customerName: customer?.name || "Customer", customerId: customer?.customerId || "", amount: Number(amount), date, installmentsCovered: Number(installmentsCovered || 1), paymentId });
          } catch (cause: any) {
            Alert.alert("Receipt unavailable", cause?.message || "Please try again.");
          } finally { setGenerating(false); }
        }}
        style={{ marginTop: 18, minHeight: 54, borderRadius: 16, backgroundColor: THEME.colors.goldPrimary, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 }}
      >{generating ? <ActivityIndicator color={THEME.colors.black} /> : <Download size={18} color={THEME.colors.black} />}<Text style={{ color: THEME.colors.black, fontWeight: "900", letterSpacing: 1 }}>GENERATE & SHARE RECEIPT</Text></TouchableOpacity> : null}
    </ScrollView>
  );
}






