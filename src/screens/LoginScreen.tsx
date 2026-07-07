import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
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
  onLogin: () => void;
  onNavigateSignup: () => void;
  onNavigateForgot: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    setErrorMessage("");
    setLoading(true);
    try {
      // Direct use of email and password
      await authService.signInUser(email, password);
      onLogin();
    } catch (error: any) {
      switch (error.name) {
        case "UserNotFoundException":
          setErrorMessage("No account found with this email.");
          break;
        case "NotAuthorizedException":
          setErrorMessage("Incorrect email or password.");
          break;
        case "LimitExceededException":
          setErrorMessage("Too many attempts. Please try again later.");
          break;
        default:
          setErrorMessage("Login failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => { if (errorMessage) setErrorMessage(""); };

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
      <AuthHeader title={STRINGS.auth.loginTitle} subtitle={STRINGS.auth.loginSub} />

      <CustomInput
        label={STRINGS.auth.emailLabel} // Ensure your strings match this
        placeholder={STRINGS.auth.emailPlaceholder}
        value={email}
        onChangeText={(val) => { setEmail(val); clearError(); }}
        keyboardType="email-address"
      />
      <CustomInput
        label={STRINGS.auth.passLabel}
        placeholder={STRINGS.auth.passPlaceholder}
        value={password}
        onChangeText={(val) => { setPassword(val); clearError(); }}
        isPassword
      />

      {errorMessage ? (
        <Text style={{ color: 'red', marginBottom: 16, textAlign: 'center' }}>
          {errorMessage}
        </Text>
      ) : null}

      
      <TouchableOpacity
        onPress={onNavigateForgot}
        activeOpacity={0.7}
        style={{ alignSelf: "flex-end", marginBottom: 32 }}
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

      <TouchableOpacity
        style={globalStyles.glowButton}
        activeOpacity={0.8}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={globalStyles.glowButtonText}>
            {STRINGS.auth.loginBtn}
          </Text>
        )}
      </TouchableOpacity>

      <View style={globalStyles.orDividerContainer}>
        <View style={globalStyles.orDividerLine} />
        <Text style={globalStyles.orText}>{STRINGS.auth.or}</Text>
        <View style={globalStyles.orDividerLine} />
      </View>

      <TouchableOpacity
        style={globalStyles.outlineButton}
        activeOpacity={0.7}
        onPress={onNavigateSignup}
      >
        <Text style={globalStyles.outlineButtonText}>
          {STRINGS.auth.createNewBtn}
        </Text>
      </TouchableOpacity>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: "auto",
        }}
      >
        <Text style={globalStyles.infoText}>{STRINGS.auth.newTo}</Text>
        <TouchableOpacity activeOpacity={0.7} onPress={onNavigateSignup}>
          <Text
            style={[
              globalStyles.infoText,
              { color: THEME.colors.goldPrimary, fontWeight: "600" },
            ]}
          >
            {STRINGS.auth.registerNow}
          </Text>
        </TouchableOpacity>
      </View>
        
    </ScrollView>
  );
}