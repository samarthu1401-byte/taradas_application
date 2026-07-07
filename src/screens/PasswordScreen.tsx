import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import AuthBackButton from "../components/AuthBackButton";
import CustomInput from "../components/CustomInput";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles"; // Ensure THEME is imported

export default function PasswordScreen({
  onRegisterSuccess,
  email,
  onBack,
}: any) {
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const criteria = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One number", met: /\d/.test(password) },
    {
      label: "Passwords match",
      met: password === rePassword && password !== "",
    },
  ];

  const handleRegister = async () => {
    if (criteria.some((c) => !c.met)) {
      return Alert.alert(
        "Security Check",
        "Please ensure your password meets all requirements.",
      );
    }

    setIsLoading(true);
    try {
      await authService.registerWithCognito(email, password);
      onRegisterSuccess(password);
    } catch (error: any) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={globalStyles.password_container}>
      <AuthBackButton onPress={onBack} />

      <Text
        style={[
          globalStyles.sectionTitle,
          { marginBottom: 30, color: THEME.colors.goldPrimary },
        ]}
      >
        CREATE PASSWORD
      </Text>

      <CustomInput
        label="PASSWORD"
        value={password}
        onChangeText={setPassword}
        isPassword
        placeholder={""}
      />
      <CustomInput
        label="RE-ENTER PASSWORD"
        value={rePassword}
        onChangeText={setRePassword}
        isPassword
        placeholder={""}
      />

      {/* Aesthetic Criteria Box */}
      <View style={globalStyles.authCriteriaContainer}>
        {criteria.map((item, index) => (
          <Text
            key={index}
            style={[
              globalStyles.criterionText,
              {
                color: item.met ? THEME.colors.success : THEME.colors.textDark,
              },
            ]}
          >
            • {item.label}
          </Text>
        ))}
      </View>

      <TouchableOpacity
        style={[
          globalStyles.glowButton,
          { opacity: criteria.every((c) => c.met) ? 1 : 0.6 },
        ]}
        onPress={handleRegister}
        disabled={isLoading || !criteria.every((c) => c.met)}
      >
        {isLoading ? (
          <ActivityIndicator color={THEME.colors.background} />
        ) : (
          <Text style={globalStyles.glowButtonText}>COMPLETE REGISTRATION</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
