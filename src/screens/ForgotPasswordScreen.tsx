import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { globalStyles, THEME } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';
import AuthHeader from '../components/AuthHeader';
import CustomInput from '../components/CustomInput';

interface ForgotPasswordScreenProps {
  onSendOtp: () => void;
  onBackToLogin: () => void;
}

export default function ForgotPasswordScreen({ onSendOtp, onBackToLogin }: ForgotPasswordScreenProps) {
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('');

  return (
    <ScrollView 
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]}
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader title={STRINGS.auth.forgotTitle} subtitle={STRINGS.auth.forgotSub} />

      <CustomInput 
        label={STRINGS.auth.phoneLabel} 
        placeholder={STRINGS.auth.phonePlaceholder} 
        value={phone} 
        onChangeText={setPhone} 
        prefix="IN" 
        keyboardType="phone-pad" 
      />

      <View style={{ marginTop: 24 }}>
        <TouchableOpacity style={globalStyles.glowButton} activeOpacity={0.8} onPress={onSendOtp}>
          <Text style={globalStyles.glowButtonText}>{STRINGS.auth.sendOtpBtn}</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 'auto' }}>
        <TouchableOpacity activeOpacity={0.7} onPress={onBackToLogin}>
          <Text style={[globalStyles.infoText, { color: THEME.colors.goldPrimary, fontWeight: '600' }]}>
            {STRINGS.auth.backToLogin}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}