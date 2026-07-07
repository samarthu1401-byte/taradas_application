import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AuthBackButton from "../components/AuthBackButton";
import AuthHeader from "../components/AuthHeader";
import CustomInput from "../components/CustomInput";
import { STRINGS } from "../constants/strings";
import { useSignupFlow } from "../hooks/useSignupFlow"; 
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";

export default function OtpScreen({
  onVerify,
  onBack,
  fullData,
}: {
  onVerify: () => void;
  onBack: () => void;
  fullData: any;
}) {
  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState("");
  
  // 1. Extract error and isLoading from your hook
  const { verifyAndSave, isLoading, error } = useSignupFlow(onVerify);

  const isValid = otp.length === 6;

  const handleVerify = async () => {
    try {
      // 2. Await the verification; if it fails, it throws an error
      await verifyAndSave(fullData, otp);
      
      // 3. Only reached if verifyAndSave succeeds
      onVerify();
    } catch (e) {
      // Error is already handled by the hook's Alert/State
      console.log("Verification failed");
    }
  };

  return (
    <ScrollView
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]}
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 20,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader title={STRINGS.auth.otpTitle} subtitle={STRINGS.auth.otpSub} />
      <AuthBackButton onPress={onBack} />

      <CustomInput
        label={STRINGS.auth.otpLabel}
        placeholder={STRINGS.auth.otpPlaceholder}
        value={otp}
        onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, "").slice(0, 6))}
        keyboardType="phone-pad"
      />

      {/* 4. Display inline error if it exists */}
      {error && (
        <Text style={{ color: 'red', textAlign: 'center', marginTop: 10 }}>
          {error}
        </Text>
      )}

      <View style={{ marginTop: 24 }}>
        <TouchableOpacity
          style={[
            globalStyles.glowButton,
            (!isValid || isLoading) && globalStyles.glowButtonDisabled,
          ]}
          activeOpacity={isValid ? 0.8 : 1}
          onPress={isValid ? handleVerify : undefined}
          disabled={!isValid || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={[globalStyles.glowButtonText, !isValid && globalStyles.glowButtonTextDisabled]}>
              {STRINGS.auth.verifyOtpBtn}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* ... Go Back View ... */}
    </ScrollView>
  );
}