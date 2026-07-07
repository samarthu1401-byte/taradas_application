import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Info, Settings } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import SipPaymentHistory from "../components/SipPaymentHistory";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import SchemeService from "../services/schemeService";
import { globalStyles, THEME } from "../styles/themeStyles";

interface SchemeDetailScreenProps {
  onBack: () => void;
}

export default function SchemeDetailScreen({
  onBack,
}: SchemeDetailScreenProps) {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const customerScheme = CustomerSchemeService.getCustomerSchemes().find(
    (x) => x._id === id,
  );

  if (!customerScheme) return null;

  const scheme = SchemeService.getSchemes().find(
    (x) => x._id === customerScheme.scheme_id,
  );

  if (!scheme) return null;

  const totalInvestment =
    customerScheme.total_installments * customerScheme.installment_amount;
  const pendingAmount = Math.max(
    totalInvestment - (customerScheme.total_paid_amount ?? 0),
    0,
  );
  const pendingInstallments = Math.ceil(
    pendingAmount / customerScheme.installment_amount,
  );

  const currentDate = new Date();
  const isPaymentWindowOpen = pendingInstallments > 0;
  const currentMonthName = currentDate.toLocaleString("default", {
    month: "long",
  });

  const accountDetails = {
    holder: STRINGS.home.userName,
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
      {/* Header */}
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
      {/* Main Balance Card */}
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
        <TouchableOpacity
          style={{
            position: "absolute",
            right: 0,
            top: 20,
            backgroundColor: "#241F12",
            padding: 8,
            borderRadius: 20,
          }}
        >
          <Settings size={20} color={THEME.colors.textDark} />
        </TouchableOpacity>
      </View>
      {/* Stats Grid */}
      <View style={[globalStyles.statsGrid, { marginBottom: 20 }]}>
        <View style={globalStyles.statCardHalf}>
          <Text style={globalStyles.statCardLabel}>
            {STRINGS.wallet.pendingDurations}
          </Text>
          <Text style={[globalStyles.statCardValue, { color: "#E6C66D" }]}>
            {pendingInstallments} Months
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
        {isPaymentWindowOpen ? (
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
            <Text style={globalStyles.paymentStatusText}>
              {STRINGS.wallet.paymentClosedMsg}
            </Text>
          </View>
        )}
      </View>
      <SipPaymentHistory customerSchemeId={customerScheme._id} />{" "}
    </ScrollView>
  );
}
