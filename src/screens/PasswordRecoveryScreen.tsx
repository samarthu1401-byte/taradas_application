import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AuthHeader from "../components/AuthHeader";
import CustomInput from "../components/CustomInput";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";

const validPassword = (value: string) => value.length >= 12 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);

export default function PasswordRecoveryScreen({ mode, customerId, onDone, onBack, onResend }: { mode: "reset" | "new-password"; customerId: string; onDone: () => void; onBack: () => void; onResend?: () => Promise<void> }) {
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendMessage, setResendMessage] = useState("");
  const ready = validPassword(password) && password === confirm && (mode === "new-password" || code.trim().length > 0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const resend = async () => {
    if (!onResend || resendSeconds > 0) return;
    setError("");
    setResendMessage("");
    try {
      await onResend();
      setResendSeconds(30);
      setResendMessage("A new reset code was sent.");
    } catch (cause: any) {
      setError(cause?.message || "Unable to resend the code.");
    }
  };

  const submit = async () => {
    if (!ready) return;
    setLoading(true);
    setError("");
    try {
      if (mode === "new-password") await authService.completeNewPassword(password);
      else await authService.confirmPasswordReset(customerId, code, password);
      onDone();
    } catch (cause: any) {
      setError(cause?.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  };

  return <ScrollView style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 18, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }} keyboardShouldPersistTaps="handled">
    <View style={globalStyles.authCard}>
      <AuthHeader title={mode === "reset" ? "Reset password" : "Create your password"} subtitle={mode === "reset" ? "Enter the reset code sent by Cognito." : "Set a permanent password for your account."} />
      {mode === "reset" && <CustomInput label="RESET CODE" placeholder="Enter code" value={code} onChangeText={setCode} keyboardType="default" />}
      {mode === "reset" && onResend ? <View style={{ alignItems: "flex-end", marginTop: -8, marginBottom: 14 }}><TouchableOpacity onPress={() => void resend()} disabled={resendSeconds > 0}><Text style={{ color: resendSeconds > 0 ? THEME.colors.textMuted : THEME.colors.goldPrimary, fontWeight: "700", fontSize: 12 }}>{resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend reset code"}</Text></TouchableOpacity>{resendMessage ? <Text style={{ color: THEME.colors.success, fontSize: 11, marginTop: 6 }}>{resendMessage}</Text> : null}</View> : null}
      <CustomInput label="NEW PASSWORD" placeholder="12+ characters" value={password} onChangeText={setPassword} isPassword />
      <CustomInput label="CONFIRM PASSWORD" placeholder="Re-enter password" value={confirm} onChangeText={setConfirm} isPassword />
      <Text style={[globalStyles.infoText, { marginBottom: 16 }]}>Use 12+ characters with upper- and lowercase letters, a number, and a symbol.</Text>
      {error ? <Text style={{ color: THEME.colors.error, marginBottom: 12, textAlign: "center" }}>{error}</Text> : null}
      <TouchableOpacity style={[globalStyles.glowButton, (!ready || loading) && globalStyles.glowButtonDisabled]} disabled={!ready || loading} onPress={submit}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={globalStyles.glowButtonText}>SAVE PASSWORD</Text>}
      </TouchableOpacity>
      <TouchableOpacity onPress={onBack} style={{ marginTop: 18, alignSelf: "center" }}><Text style={[globalStyles.infoText, { color: THEME.colors.goldPrimary }]}>Back to sign in</Text></TouchableOpacity>
    </View>
  </ScrollView>;
}
