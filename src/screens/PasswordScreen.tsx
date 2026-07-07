// src/screens/PasswordScreen.tsx
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import CustomInput from "../components/CustomInput";
import { globalStyles } from "../styles/themeStyles";
// Add this at the very top of the file
import AuthBackButton from "../components/AuthBackButton";
import { authService } from "../services/authService";
import React from "react";

export default function PasswordScreen({
  onRegisterSuccess,
  email,
  onBack,
}: {
onRegisterSuccess: (pwd: string) => void; // Required
  email: string;
  onBack: () => void; // Add this
}) {
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Criteria validation
  const isValidLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const isMatch = password === rePassword && password !== "";

  const handleRegister = async () => {
    if (!isValidLength || !hasUpperCase || !hasNumber) {
      return Alert.alert("Weak Password", "Please meet all security criteria.");
    }
    if (!isMatch) {
      return Alert.alert("Mismatch", "Passwords do not match.");
    }

    setIsLoading(true);
    try {
      // Trigger Amplify Registration
      // authService.registerWithCognito is your existing service function
      await authService.registerWithCognito(email, password);
      onRegisterSuccess(password);
    } catch (error: any) {
      Alert.alert("Registration Failed", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={globalStyles.container}>
      <AuthBackButton onPress={onBack} />
      <Text style={globalStyles.sectionTitle}>CREATE PASSWORD</Text>

      <CustomInput
        label="PASSWORD"
        value={password}
        onChangeText={setPassword}
        placeholder=""
        isPassword
      />
      <CustomInput
        label="RE-ENTER PASSWORD"
        value={rePassword}
        placeholder=""
        onChangeText={setRePassword}
        isPassword
      />

      <View style={{ marginVertical: 20 }}>
        <Text style={{ color: isValidLength ? "green" : "red" }}>
          • At least 8 characters
        </Text>
        <Text style={{ color: hasUpperCase ? "green" : "red" }}>
          • One uppercase letter
        </Text>
        <Text style={{ color: hasNumber ? "green" : "red" }}>• One number</Text>
        <Text style={{ color: isMatch ? "green" : "red" }}>
          • Passwords match
        </Text>
      </View>

      <TouchableOpacity
        style={globalStyles.glowButton}
        onPress={handleRegister}
        disabled={isLoading || !isMatch}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={globalStyles.glowButtonText}>REGISTER</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
