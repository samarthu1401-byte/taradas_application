import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Info } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import SipPaymentHistory from "../components/SipPaymentHistory";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";
import { globalStyles, THEME } from "../styles/themeStyles";
import { useCustomerContext } from "../context/CustomerContext";
import { indiaDateKey, indiaDisplayDate } from "../utils/indiaDate";

interface SchemeDetailScreenProps {
  onBack: () => void;
}

export default function SchemeDetailScreen({
  onBack,
}: SchemeDetailScreenProps) {
  const router = useRouter();
  const { customer, refresh } = useCustomerContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [redeeming, setRedeeming] = useState(false);

  const customerScheme = CustomerSchemeService.getCustomerSchemes().find(
    (x) => x._id === id,
  );

  if (!customerScheme) return <View style={[globalStyles.safeArea, { alignItems: "center", justifyContent: "center", padding: 24 }]}><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "700" }}>Scheme unavailable</Text><TouchableOpacity onPress={onBack} style={{ marginTop: 16 }}><Text style={{ color: THEME.colors.goldPrimary }}>Go back</Text></TouchableOpacity></View>;

  const scheme = SchemeService.getSchemes().find(
    (x) => x._id === customerScheme.scheme_id,
  );

  if (!scheme) return <View style={[globalStyles.safeArea, { alignItems: "center", justifyContent: "center", padding: 24 }]}><Text style={{ color: THEME.colors.white, fontSize: 18, fontWeight: "700" }}>Scheme definition unavailable</Text><TouchableOpacity onPress={onBack} style={{ marginTop: 16 }}><Text style={{ color: THEME.colors.goldPrimary }}>Go back</Text></TouchableOpacity></View>;

  const totalInvestment =
    customerScheme.total_installments * customerScheme.installment_amount;
  const pendingAmount = Math.max(
    totalInvestment - (customerScheme.total_paid_amount ?? 0),
    0,
  );
  const pendingInstallments = Math.ceil(
    pendingAmount / customerScheme.installment_amount,
  );

  const nextDueDate = new Date(customerScheme.enrolled_date);
  const paidCount = customerScheme.installments_paid ?? 0;
  if (customerScheme.scheme_type === "DAILY") nextDueDate.setDate(nextDueDate.getDate() + paidCount);
  if (customerScheme.scheme_type === "WEEKLY") nextDueDate.setDate(nextDueDate.getDate() + paidCount * 7);
  if (customerScheme.scheme_type === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + paidCount);
  nextDueDate.setHours(0, 0, 0, 0);
  const isPaymentWindowOpen = pendingInstallments > 0 && indiaDateKey(nextDueDate) <= indiaDateKey();
  const requestRedemption = () => Alert.alert("Redeem accumulated gold?", `Submit ${(customerScheme.total_gold_grams || 0).toFixed(4)}g for administrator approval.`, [
    { text: "Cancel", style: "cancel" },
    { text: "Submit Request", onPress: async () => { setRedeeming(true); try { await CustomerSchemeService.redeemCustomerScheme(customerScheme._id); await refresh(); Alert.alert("Request submitted", "Your redemption is now awaiting administrator approval."); } catch (cause: any) { Alert.alert("Unable to redeem", cause?.errors?.[0]?.message || cause?.message || "Please try again."); } finally { setRedeeming(false); } } },
  ]);

  const accountDetails = {
    holder: customer?.name || "Customer",
    id: customerScheme._id,
    gold: `${(customerScheme.total_gold_grams ?? 0).toFixed(5)} Grams`,
    start: new Date(customerScheme.enrolled_date).toLocaleDateString("en-IN"),
    end: new Date(customerScheme.maturity_date).toLocaleDateString("en-IN"),
  };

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
            justifyContent: "space-between",
            marginBottom: 4,
          },
        ]}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.7}>
            <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
          </TouchableOpacity>
          <Text
            style={[globalStyles.userNameText, { fontSize: 20, marginTop: 0 }]}
          >
            {STRINGS.wallet.schemeBreakdown}
          </Text>
        </View>
      </View>
      <View style={[globalStyles.detailHeaderBox, { position: "relative" }]}>
        <Text style={[globalStyles.greetingText, { letterSpacing: 1 }]}>
          {scheme.scheme_name.toUpperCase()}
        </Text>
        <Text style={globalStyles.detailMainValue}>
          ₹{(customerScheme.total_paid_amount ?? 0).toLocaleString("en-IN")}
        </Text>
        <Text style={[globalStyles.sipSubtitle, { marginTop: 4 }]}>
          {STRINGS.wallet.totalAccumulated}
        </Text>
      </View>
      {/* Stats Grid */}
      <View style={[globalStyles.statsGrid, { marginBottom: 20 }]}>
        <View style={globalStyles.statCardHalf}>
          <Text style={globalStyles.statCardLabel}>
            {STRINGS.wallet.pendingDurations}
          </Text>
          <Text style={[globalStyles.statCardValue, { color: "#E6C66D" }]}>
            {pendingInstallments} installments
          </Text>
        </View>
        <View style={globalStyles.statCardHalf}>
          <Text style={globalStyles.statCardLabel}>
            {STRINGS.wallet.nextInstallment}
          </Text>
          <Text style={globalStyles.statCardValue}>
            {STRINGS.common.currencySymbol}
            {customerScheme.installment_amount.toLocaleString("en-IN")}
          </Text>
        </View>
      </View>
      {/* Account Details Ledger */}
      <View
        style={[
          globalStyles.infoCard,
          { paddingVertical: 12, marginBottom: 24 },
        ]}
      >
        <Text style={[globalStyles.infoSectionTitle, { marginTop: 8 }]}>
          {STRINGS.wallet.schemeDetailsTitle}
        </Text>
        <View style={[globalStyles.detailRow, { paddingVertical: 12 }]}>
          <Text style={globalStyles.detailRowLabel}>
            {STRINGS.wallet.schemeHolder}
          </Text>
          <Text style={globalStyles.detailRowValue}>
            {accountDetails.holder}
          </Text>
        </View>
        <View style={[globalStyles.detailRow, { paddingVertical: 12 }]}>
          <Text style={globalStyles.detailRowLabel}>
            {STRINGS.wallet.schemeId}
          </Text>
          <Text style={globalStyles.detailRowValue}>{customerScheme._id}</Text>
        </View>
        <View style={[globalStyles.detailRow, { paddingVertical: 12 }]}>
          <Text style={globalStyles.detailRowLabel}>
            {STRINGS.wallet.goldAccumulated}
          </Text>
          <Text
            style={[
              globalStyles.detailRowValue,
              { color: THEME.colors.goldPrimary },
            ]}
          >
            {accountDetails.gold}
          </Text>
        </View>
        <View style={[globalStyles.detailRow, { paddingVertical: 12 }]}>
          <Text style={globalStyles.detailRowLabel}>
            {STRINGS.wallet.startDate}
          </Text>
          <Text style={globalStyles.detailRowValue}>
            {accountDetails.start}
          </Text>
        </View>
        <View
          style={[
            globalStyles.detailRow,
            { paddingVertical: 12, borderBottomWidth: 0 },
          ]}
        >
          <Text style={globalStyles.detailRowLabel}>
            {STRINGS.wallet.maturityDate}
          </Text>
          <Text style={globalStyles.detailRowValue}>{accountDetails.end}</Text>
        </View>
      </View>
      {/* Dynamic Payment Block */}
      <View style={{ marginBottom: 24 }}>
        {customerScheme.status === "MATURED" ? (
          <TouchableOpacity style={[globalStyles.payNowButtonLarge, { marginBottom: 0 }]} disabled={redeeming} onPress={requestRedemption}>{redeeming ? <ActivityIndicator color="#171208" /> : <Text style={globalStyles.payNowButtonTextLarge}>REQUEST GOLD REDEMPTION</Text>}</TouchableOpacity>
        ) : customerScheme.status === "REDEMPTION_PENDING" ? (
          <View style={[globalStyles.paymentStatusBanner, { marginBottom: 0 }]}><Info size={20} color={THEME.colors.goldPrimary} /><Text style={globalStyles.paymentStatusText}>Redemption request pending administrator approval.</Text></View>
        ) : customerScheme.status === "REDEEMED" ? (
          <View style={[globalStyles.paymentStatusBanner, { marginBottom: 0 }]}><Info size={20} color={THEME.colors.success} /><Text style={globalStyles.paymentStatusText}>Gold redemption approved and completed.</Text></View>
        ) : isPaymentWindowOpen ? (
          <View>
            <TouchableOpacity
              style={[globalStyles.payNowButtonLarge, { marginBottom: 0 }]}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/wallet/payment-screen",
                  params: { scheme: JSON.stringify(customerScheme) },
                })
              }
            >
              <Text style={globalStyles.payNowButtonTextLarge}>
                {STRINGS.wallet.payInstallmentBtn}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[globalStyles.paymentStatusBanner, { marginBottom: 0 }]}>
            <Info size={20} color={THEME.colors.goldPrimary} />
            <Text style={globalStyles.paymentStatusText}>{pendingInstallments === 0 ? STRINGS.wallet.paymentClosedMsg : `Next installment due on ${indiaDisplayDate(nextDueDate)}`}</Text>
          </View>
        )}
      </View>
      <SipPaymentHistory customerSchemeId={customerScheme._id} />
    </ScrollView>
  );
}
