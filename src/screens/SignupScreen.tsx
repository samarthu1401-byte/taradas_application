import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AuthHeader from "../components/AuthHeader";
import CustomInput from "../components/CustomInput";
import { STRINGS } from "../constants/strings";
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";

interface SignupScreenProps {
  onNavigateLogin: () => void;
  onNext: (data: any) => void;
}

export default function SignupScreen({
  onNavigateLogin,
  onNext,
}: SignupScreenProps) {
  const insets = useSafeAreaInsets();
  const [isLoading, setIsLoading] = useState(false);

  // Form States (Password removed)
  const [name, setName] = useState("");
  const [phoneNumber, setPhone] = useState("+91");
  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [dobDate, setDobDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPin] = useState("");
  const [pancardNo, setPan] = useState("");
  const [aadharcardNo, setAadhaar] = useState("");
  const handlePhoneChange = (text: string) => {
    // Prevent removing +91 prefix
    if (!text.startsWith("+91")) {
      setPhone("+91");
      return;
    }
    setPhone(text);
  };

  const handleSignUpSubmit = async () => {
    // Basic validation
    if (!email || !aadharcardNo || !pancardNo || !name) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }

    setIsLoading(true);

    // Map data to the flow controller
    const allData = {
      name,
      email,
      phoneNumber,
      dob,
      address,
      city,
      pincode,
      pancardNo,
      aadharcardNo, // Redacted per privacy protocol
    };

    // Proceed to Step 2 (Password Screen)
    onNext(allData);
    setIsLoading(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={globalStyles.safeArea}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 40,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AuthHeader
          title={STRINGS.auth.signupTitle}
          subtitle={STRINGS.auth.signupSub}
        />

        <Text style={globalStyles.sectionTitle}>ACCOUNT DETAILS</Text>
        <CustomInput
          label={STRINGS.auth.nameLabel}
          placeholder={STRINGS.auth.namePlaceholder}
          value={name}
          onChangeText={setName}
        />
        <CustomInput
          label={STRINGS.auth.emailLabel}
          placeholder={STRINGS.auth.emailPlaceholder}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <CustomInput
          label={STRINGS.auth.phoneLabel}
          placeholder={STRINGS.auth.phonePlaceholder}
          value={phoneNumber}
          onChangeText={handlePhoneChange}
          keyboardType="phone-pad"
        />

        <View style={globalStyles.dividerLine} />

        <Text style={globalStyles.sectionTitle}>PERSONAL INFO</Text>

        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
          <CustomInput
            label={STRINGS.auth.dobLabel}
            placeholder="YYYY-MM-DD"
            value={dob}
            onChangeText={() => {}}
            editable={false}
          />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={dobDate}
            mode="date"
            onValueChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                setDobDate(selectedDate);
                setDob(selectedDate.toISOString().split("T")[0]);
              }
            }}
            onDismiss={() => setShowDatePicker(false)}
          />
        )}

        <CustomInput
          label={STRINGS.auth.addressLabel}
          placeholder={STRINGS.auth.addressPlaceholder}
          value={address}
          onChangeText={setAddress}
        />

        <View style={globalStyles.rowSideBySide}>
          <View style={globalStyles.flex1}>
            <CustomInput
              label={STRINGS.auth.cityLabel}
              placeholder={STRINGS.auth.cityPlaceholder}
              value={city}
              onChangeText={setCity}
            />
          </View>
          <View style={globalStyles.flex1}>
            <CustomInput
              label={STRINGS.auth.pinLabel}
              placeholder={STRINGS.auth.pinPlaceholder}
              value={pincode}
              onChangeText={setPin}
              keyboardType="phone-pad"
            />
          </View>
        </View>

        <View style={globalStyles.dividerLine} />

        <Text style={globalStyles.sectionTitle}>KYC VERIFICATION</Text>
        <CustomInput
          label={STRINGS.auth.panLabel}
          placeholder={STRINGS.auth.panPlaceholder}
          value={pancardNo}
          onChangeText={(t) => setPan(t.toUpperCase())}
        />
        <CustomInput
          label={STRINGS.auth.aadhaarLabel}
          placeholder={STRINGS.auth.aadhaarPlaceholder}
          value={aadharcardNo}
          onChangeText={setAadhaar}
          keyboardType="phone-pad"
        />

        <TouchableOpacity
          style={[
            globalStyles.glowButton,
            isLoading && globalStyles.glowButtonDisabled,
          ]}
          onPress={handleSignUpSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={THEME.colors.goldPrimary} />
          ) : (
            <Text style={globalStyles.glowButtonText}>
              {STRINGS.auth.signupBtn}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={globalStyles.footerContainer}
          onPress={onNavigateLogin}
        >
          <Text style={globalStyles.infoText}>
            {STRINGS.auth.alreadyReg}{" "}
            <Text style={{ color: THEME.colors.goldPrimary }}>
              {STRINGS.welcome.signIn}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
