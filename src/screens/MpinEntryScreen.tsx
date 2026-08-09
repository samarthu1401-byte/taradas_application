import { ArrowLeft, ShieldCheck, Fingerprint } from "lucide-react-native";
import React, { useRef, useState, useEffect } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";
import { globalStyles, THEME } from "../styles/themeStyles";
import BiometricService, { isUserCancelError } from "../services/biometricService";

type MpinEntryProps = {
  title: string;
  subtitle: string;
  actionLabel: string;
  onSubmit: (mpin: string) => Promise<void>;
  onUsePassword?: () => void | Promise<void>;
  confirmEntry?: boolean;
  onBack?: () => void;
  biometricAllowed?: boolean;
  onBiometricSuccess?: () => void | Promise<void>;
};

export default function MpinEntryScreen({ title, subtitle, actionLabel, onSubmit, onUsePassword, confirmEntry = false, onBack, biometricAllowed = false, onBiometricSuccess }: MpinEntryProps) {
  const [mpin, setMpin] = useState("");
  const [firstMpin, setFirstMpin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    void (async () => {
      const available = biometricAllowed && await BiometricService.isEnabled();
      setBiometricsAvailable(available);
    })();
  }, [biometricAllowed]);

  const handleBiometricAuth = async () => {
    try {
      setLoading(true);
      setError("");
      if (onBiometricSuccess) {
        await onBiometricSuccess();
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (cause: any) {
      if (isUserCancelError(cause)) {
        setError("");
        return;
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(cause?.message || "Biometric unlock failed. Use your MPIN instead.");
    } finally {
      setLoading(false);
    }
  };

  const handleMpinChange = (value: string) => {
    const cleanValue = value.replace(/\D/g, "").slice(0, 6);
    if (cleanValue.length > mpin.length) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setMpin(cleanValue);
    if (error) setError("");
  };

  const submit = async () => {
    if (!/^[0-9]{6}$/.test(mpin)) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Enter your 6-digit MPIN.");
      inputRef.current?.focus();
      return;
    }
    if (confirmEntry && !firstMpin) {
      setFirstMpin(mpin);
      setMpin("");
      setError("");
      inputRef.current?.focus();
      return;
    }
    if (confirmEntry && mpin !== firstMpin) {
      setFirstMpin("");
      setMpin("");
      setError("MPINs did not match. Create it again.");
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onSubmit(mpin);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (cause: any) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setMpin("");
      const errorMsg = cause?.errors?.[0]?.message || cause?.message || (confirmEntry ? "Unable to set up MPIN. Please try again." : "MPIN verification failed.");
      setError(errorMsg);
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (confirmEntry && firstMpin) {
      setFirstMpin("");
      setMpin("");
      setError("");
      inputRef.current?.focus();
      return;
    }
    if (onBack) {
      onBack();
    }
  };

  const showBackButton = Boolean(onBack || (confirmEntry && firstMpin));

  return (
    <View style={[globalStyles.rootContainer, { justifyContent: "center", padding: 20 }]}>
      <View style={globalStyles.authCard}>
        {showBackButton ? (
          <TouchableOpacity onPress={handleBack} style={{ alignSelf: "flex-start", padding: 6, marginLeft: -6, marginBottom: 14 }}>
            <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
          </TouchableOpacity>
        ) : null}
        <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "rgba(212,175,55,0.12)", alignItems: "center", justifyContent: "center", marginBottom: 16 }}><ShieldCheck size={23} color={THEME.colors.goldPrimary} /></View>
        <Text style={[globalStyles.userNameText, { fontSize: 24, marginBottom: 8 }]}>{confirmEntry && firstMpin ? "Confirm MPIN" : title}</Text>
        <Text style={[globalStyles.infoText, { marginBottom: 24 }]}>{confirmEntry && firstMpin ? "Re-enter the same 6 digits to confirm." : subtitle}</Text>

        <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()} style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, marginBottom: 18 }} accessibilityLabel="Enter 6 digit MPIN">
          {Array.from({ length: 6 }).map((_, index) => {
            const filled = index < mpin.length;
            const active = focused && index === Math.min(mpin.length, 5);
            return <View key={index} style={{ flex: 1, height: 58, maxWidth: 52, borderRadius: 14, borderWidth: active ? 2 : 1, borderColor: active || filled ? THEME.colors.goldPrimary : THEME.colors.border, backgroundColor: filled ? "rgba(212,175,55,0.12)" : THEME.colors.cardBg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: THEME.colors.goldPrimary, fontSize: 22, fontWeight: "800" }}>{filled ? "\u25CF" : ""}</Text>
            </View>;
          })}
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          value={mpin}
          onChangeText={handleMpinChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          secureTextEntry
          maxLength={6}
          autoFocus
          style={{ position: "absolute", width: 1, height: 1, opacity: 0.01 }}
        />

        <Text style={{ color: THEME.colors.error, textAlign: "center", minHeight: 20, marginBottom: 8 }}>{error}</Text>

        <View style={{ flexDirection: "row", gap: 12 }}>
          <TouchableOpacity
            style={[globalStyles.glowButton, { flex: 1 }, loading && globalStyles.glowButtonDisabled]}
            disabled={loading}
            onPress={submit}
          >
            {loading ? <ActivityIndicator color={THEME.colors.black} /> : <Text style={globalStyles.glowButtonText}>{confirmEntry && !firstMpin ? "CONTINUE" : actionLabel}</Text>}
          </TouchableOpacity>

          {biometricsAvailable && !confirmEntry && (
            <TouchableOpacity
              onPress={handleBiometricAuth}
              style={[globalStyles.glowButton, { width: 56, backgroundColor: "transparent", borderWidth: 1, borderColor: THEME.colors.goldPrimary }]}
            >
              <Fingerprint size={24} color={THEME.colors.goldPrimary} />
            </TouchableOpacity>
          )}
        </View>

        {onUsePassword ? <TouchableOpacity onPress={() => void onUsePassword()} style={{ marginTop: 18 }}><Text style={[globalStyles.infoText, { color: THEME.colors.goldPrimary, textAlign: "center" }]}>Forgot MPIN? Reset using password</Text></TouchableOpacity> : null}
      </View>
    </View>
  );
}


