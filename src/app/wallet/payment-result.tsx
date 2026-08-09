import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, ChevronRight, CircleX, Clock3, House, RefreshCw, ShieldCheck } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCustomerContext } from "../../context/CustomerContext";
import CustomerSchemeService from "../../services/customerSchemeService";
import { registerThemedStyles, THEME } from "../../styles/themeStyles";
import ThemedStatusBar from "../../components/ThemedStatusBar";

type ResultStatus = "processing" | "success" | "failed" | "cancelled";

export default function PaymentResultRoute() {
  const router = useRouter();
  const { refresh } = useCustomerContext();
  const params = useLocalSearchParams<{ status?: ResultStatus; customerSchemeId?: string; installmentsCount?: string; message?: string; paymentId?: string; orderId?: string }>();
  const initialStatus: ResultStatus = ["processing", "success", "failed", "cancelled"].includes(String(params.status)) ? params.status as ResultStatus : "failed";
  const [status, setStatus] = useState<ResultStatus>(initialStatus);
  const [timedOut, setTimedOut] = useState(false);
  const [pollVersion, setPollVersion] = useState(0);

  useEffect(() => {
    if (status !== "processing" || !params.customerSchemeId || !params.orderId) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    setTimedOut(false);

    const checkSettlement = async () => {
      try {
        const transactions = await CustomerSchemeService.loadSchemeTransactions(params.customerSchemeId!);
        const transaction = transactions.find((item: any) => item.razorpay_order_id === params.orderId);
        if (transaction?.payment_status === "SUCCESS") {
          await refresh();
          if (!stopped) setStatus("success");
          return;
        }
        if (transaction?.payment_status === "FAILED") {
          if (!stopped) setStatus("failed");
          return;
        }
      } catch {
        // Keep checking while Razorpay and the webhook finish processing.
      }
      attempts += 1;
      if (!stopped && attempts < 45) timer = setTimeout(checkSettlement, 2000);
      else if (!stopped) setTimedOut(true);
    };

    void checkSettlement();
    return () => { stopped = true; if (timer) clearTimeout(timer); };
  }, [params.customerSchemeId, params.orderId, pollVersion, refresh, status]);

  const successful = status === "success";
  const processing = status === "processing";
  const title = successful ? "Payment successful" : processing ? (timedOut ? "Confirmation delayed" : "Confirming payment") : status === "cancelled" ? "Payment cancelled" : "Payment failed";
  const message = successful
    ? `${Number(params.installmentsCount || 1)} advance payment${Number(params.installmentsCount || 1) > 1 ? "s were" : " was"} confirmed and the gold allocation is updated.`
    : processing
      ? timedOut ? "Razorpay received the payment, but confirmation is taking longer than expected. It will update automatically after the webhook completes." : "Please wait while we verify the payment and credit gold to your scheme."
      : params.message || "No amount was credited to your gold savings.";

  const viewScheme = () => params.customerSchemeId
    ? router.replace({ pathname: "/wallet/scheme-detail", params: { id: params.customerSchemeId } })
    : router.replace("/(tabs)/wallet");

  return <SafeAreaView style={styles.safeArea} edges={["top", "bottom", "left", "right"]}>
    <ThemedStatusBar />
    <View style={styles.content}>
      <View style={[styles.resultCard, successful ? styles.successCard : processing ? styles.processingCard : styles.failureCard]}>
        <View style={[styles.iconHalo, successful ? styles.successHalo : processing ? styles.processingHalo : styles.failureHalo]}>
          {successful ? <Check size={52} strokeWidth={2.6} color={THEME.colors.success} /> : processing ? (timedOut ? <Clock3 size={48} color={THEME.colors.goldPrimary} /> : <ActivityIndicator size="large" color={THEME.colors.goldPrimary} />) : <CircleX size={52} strokeWidth={2.2} color={THEME.colors.danger} />}
        </View>
        <Text style={styles.eyebrow}>{successful ? "PAYMENT CONFIRMED" : processing ? "SECURE VERIFICATION" : "PAYMENT NOT COMPLETED"}</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {params.paymentId ? <View style={styles.referenceBox}><Text style={styles.referenceLabel}>PAYMENT REFERENCE</Text><Text style={styles.referenceValue}>{params.paymentId}</Text></View> : null}
        <View style={styles.securityRow}><ShieldCheck size={16} color={THEME.colors.goldPrimary} /><Text style={styles.securityText}>{successful ? "Gold allocation confirmed" : processing ? "Do not make another payment for this installment" : "No installment was credited"}</Text></View>
      </View>

      <View style={styles.actions}>
        {successful ? <TouchableOpacity style={styles.primaryButton} activeOpacity={0.84} onPress={viewScheme}><Text style={styles.primaryText}>VIEW UPDATED PLAN</Text><ChevronRight size={19} color={THEME.colors.black} /></TouchableOpacity> : processing && timedOut ? <TouchableOpacity style={styles.primaryButton} activeOpacity={0.84} onPress={() => setPollVersion((value) => value + 1)}><RefreshCw size={18} color={THEME.colors.black} /><Text style={styles.primaryText}>CHECK PAYMENT STATUS</Text></TouchableOpacity> : !processing ? <TouchableOpacity style={styles.primaryButton} activeOpacity={0.84} onPress={() => router.back()}><RefreshCw size={18} color={THEME.colors.black} /><Text style={styles.primaryText}>TRY AGAIN</Text></TouchableOpacity> : null}
        <TouchableOpacity style={styles.secondaryButton} activeOpacity={0.76} onPress={() => router.replace("/(tabs)")}><House size={17} color={THEME.colors.goldPrimary} /><Text style={styles.secondaryText}>BACK TO HOME</Text></TouchableOpacity>
      </View>
    </View>
  </SafeAreaView>;
}

const styles = registerThemedStyles(StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: THEME.colors.background },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 28 },
  resultCard: { borderRadius: 28, borderWidth: 1, paddingHorizontal: 22, paddingVertical: 32, alignItems: "center", backgroundColor: "#151209" },
  successCard: { borderColor: "rgba(16,185,129,0.38)" },
  processingCard: { borderColor: "rgba(212,175,55,0.42)" },
  failureCard: { borderColor: "rgba(248,113,113,0.38)" },
  iconHalo: { width: 104, height: 104, borderRadius: 52, alignItems: "center", justifyContent: "center", marginBottom: 24, borderWidth: 1 },
  successHalo: { backgroundColor: "rgba(16,185,129,0.10)", borderColor: "rgba(16,185,129,0.30)" },
  processingHalo: { backgroundColor: "rgba(212,175,55,0.10)", borderColor: "rgba(212,175,55,0.30)" },
  failureHalo: { backgroundColor: "rgba(248,113,113,0.10)", borderColor: "rgba(248,113,113,0.30)" },
  eyebrow: { color: THEME.colors.goldPrimary, fontSize: 10, fontWeight: "800", letterSpacing: 2.1, marginBottom: 10 },
  title: { color: THEME.colors.white, fontSize: 27, fontWeight: "800", textAlign: "center" },
  message: { color: THEME.colors.textSecondary, fontSize: 14, lineHeight: 21, textAlign: "center", marginTop: 12, maxWidth: 310 },
  referenceBox: { width: "100%", backgroundColor: THEME.colors.cardBg, borderRadius: 14, borderWidth: 1, borderColor: THEME.colors.borderDark, padding: 14, marginTop: 24 },
  referenceLabel: { color: THEME.colors.textMuted, fontSize: 9, fontWeight: "800", letterSpacing: 1.5 },
  referenceValue: { color: THEME.colors.goldLight, fontSize: 12, fontWeight: "700", marginTop: 7 },
  securityRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 22 },
  securityText: { color: THEME.colors.goldMuted, fontSize: 12, flex: 1 },
  actions: { marginTop: 22, gap: 12 },
  primaryButton: { minHeight: 54, borderRadius: 16, backgroundColor: THEME.colors.goldPrimary, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  primaryText: { color: THEME.colors.black, fontSize: 12, fontWeight: "900", letterSpacing: 1.1 },
  secondaryButton: { minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: THEME.colors.border, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
  secondaryText: { color: THEME.colors.goldPrimary, fontSize: 11, fontWeight: "800", letterSpacing: 1 },
}));



