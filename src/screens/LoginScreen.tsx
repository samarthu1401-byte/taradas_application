import React, { useState } from "react";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { Check } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AuthHeader from "../components/AuthHeader";
import CustomInput from "../components/CustomInput";
import { STRINGS } from "../constants/strings";
import { globalStyles, THEME } from "../styles/themeStyles";
import { authService } from "../services/authService";

export default function LoginScreen({
  onLogin,
  onNavigateSignup,
  onNavigateForgot,
}: {
  onLogin: (result: { isSignedIn: boolean; username: string; nextStep: { signInStep: string } }) => void;
  onNavigateSignup: () => void;
  onNavigateForgot: (customerId: string) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const [customerId, setCustomerId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (!acceptedLegal) {
      setErrorMessage("Accept the Terms & Conditions and Privacy Policy to continue.");
      return;
    }
    setErrorMessage("");
    setLoading(true);
    try {
      const result: any = await authService.signInUser(customerId, password);
      onLogin(result);
    } catch (error: any) {
      switch (error.name) {
        case "UserNotFoundException":
          setErrorMessage("No account found with this customer ID.");
          break;
        case "NotAuthorizedException":
          setErrorMessage("Incorrect customer ID or password.");
          break;
        case "LimitExceededException":
          setErrorMessage("Too many attempts. Please try again later.");
          break;
        case "PasswordResetRequiredException":
          setErrorMessage("Password reset is required. Use Forgot Password.");
          break;
        case "UserNotConfirmedException":
          setErrorMessage("This customer account is not confirmed yet.");
          break;
        default:
          setErrorMessage(error?.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => { if (errorMessage) setErrorMessage(""); };

  const handleForgotPassword = async () => {
    Keyboard.dismiss();
    if (!customerId.trim()) {
      setErrorMessage("Enter your customer ID first.");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      await onNavigateForgot(customerId);
    } catch (cause: any) {
      setErrorMessage(cause?.message || "Unable to start password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={insets.top}
    >
      <ScrollView
        style={{ backgroundColor: THEME.colors.background }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: 18,
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 28,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        automaticallyAdjustKeyboardInsets
      >
      <View style={globalStyles.authCard}>
        <AuthHeader title={STRINGS.auth.loginTitle} subtitle={STRINGS.auth.loginSub} />

        <View style={globalStyles.authMetaRow}>
          <View style={globalStyles.secondaryPill}>
            <Text style={globalStyles.secondaryPillText}>Secure Sign In</Text>
          </View>
        </View>

        <Text style={globalStyles.authHintText}>
          Sign in using the customer ID provided when your account was created.
        </Text>

        <CustomInput
          label="Customer ID"
          placeholder="CUS1234ABCD"
          value={customerId}
          onChangeText={(val) => { setCustomerId(val); clearError(); }}
        />
        <CustomInput
          label={STRINGS.auth.passLabel}
          placeholder={STRINGS.auth.passPlaceholder}
          value={password}
          onChangeText={(val) => { setPassword(val); clearError(); }}
          isPassword
          returnKeyType="done"
          onSubmitEditing={() => void handleLogin()}
        />

        {errorMessage ? (
          <Text style={{ color: THEME.colors.error, marginBottom: 16, textAlign: "center", fontWeight: "600" }}>
            {errorMessage}
          </Text>
        ) : null}

        <TouchableOpacity
          onPress={handleForgotPassword}
          activeOpacity={0.7}
          style={{ alignSelf: "flex-end", marginBottom: 18 }}
        >
          <Text
            style={[
              globalStyles.infoText,
              { color: THEME.colors.goldPrimary, fontWeight: "600" },
            ]}
          >
            {STRINGS.auth.forgotPass}
          </Text>
        </TouchableOpacity>

        <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 18 }}>
          <TouchableOpacity onPress={() => { setAcceptedLegal((value) => !value); clearError(); }} accessibilityRole="checkbox" accessibilityState={{ checked: acceptedLegal }} style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: acceptedLegal ? THEME.colors.goldPrimary : THEME.colors.border, backgroundColor: acceptedLegal ? THEME.colors.goldPrimary : "transparent", alignItems: "center", justifyContent: "center", marginRight: 10, marginTop: 1 }}>
            {acceptedLegal ? <Check size={15} color={THEME.colors.black} strokeWidth={3} /> : null}
          </TouchableOpacity>
          <Text style={{ flex: 1, color: THEME.colors.textSecondary, fontSize: 12, lineHeight: 19 }}>
            I agree to the <Text onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/terms-and-conditions")} style={{ color: THEME.colors.goldPrimary, fontWeight: "800", textDecorationLine: "underline" }}>Terms & Conditions</Text> and <Text onPress={() => void WebBrowser.openBrowserAsync("https://taradas-jewellers.vercel.app/privacy-policy")} style={{ color: THEME.colors.goldPrimary, fontWeight: "800", textDecorationLine: "underline" }}>Privacy Policy</Text>.
          </Text>
        </View>

        <TouchableOpacity
          style={[globalStyles.glowButton, (loading || !acceptedLegal) && globalStyles.glowButtonDisabled]}
          activeOpacity={0.8}
          onPress={handleLogin}
          disabled={loading || !acceptedLegal}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={globalStyles.glowButtonText}>
              {STRINGS.auth.loginBtn}
            </Text>
          )}
        </TouchableOpacity>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}



