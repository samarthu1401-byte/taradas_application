import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { CheckCircle2, Circle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { globalStyles, THEME } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';
import AuthHeader from '../components/AuthHeader';
import CustomInput from '../components/CustomInput';

export default function ResetPasswordScreen({ onResetSuccess }: { onResetSuccess: () => void }) {
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // The strict validation engine
  const conditions = [
    { label: 'At least 12 characters long', met: password.length >= 12 },
    { label: 'Contains an uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Contains a lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Contains a number', met: /[0-9]/.test(password) },
    { label: 'Contains a special character (@, $, !, etc.)', met: /[^A-Za-z0-9]/.test(password) },
    { label: 'Passwords match', met: password !== '' && password === confirmPassword },
  ];

  // The button is only enabled if EVERY condition is true
  const allConditionsMet = conditions.every(c => c.met);

  return (
    <ScrollView 
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]}
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }}
      keyboardShouldPersistTaps="handled"
    >
      <AuthHeader title={STRINGS.auth.resetTitle} subtitle={STRINGS.auth.resetSub} />

      <CustomInput 
        label={STRINGS.auth.newPassLabel} 
        placeholder={STRINGS.auth.newPassPlaceholder} 
        value={password} 
        onChangeText={setPassword} 
        isPassword 
      />

      <View style={globalStyles.validationContainer}>
        {conditions.map((condition, index) => (
          <View key={index} style={[globalStyles.validationRow, index === conditions.length - 1 && { marginBottom: 0 }]}>
            {condition.met ? (
              <CheckCircle2 size={16} color={THEME.colors.success} />
            ) : (
              <Circle size={16} color={THEME.colors.textDark} />
            )}
            <Text style={[globalStyles.validationText, { color: condition.met ? THEME.colors.success : THEME.colors.textDark }]}>
              {condition.label}
            </Text>
          </View>
        ))}
      </View>

      <CustomInput 
        label={STRINGS.auth.confirmPassLabel} 
        placeholder={STRINGS.auth.confirmPassPlaceholder} 
        value={confirmPassword} 
        onChangeText={setConfirmPassword} 
        isPassword 
      />

      <View style={{ marginTop: 24 }}>
        <TouchableOpacity 
          style={[globalStyles.glowButton, !allConditionsMet && globalStyles.glowButtonDisabled]} 
          activeOpacity={allConditionsMet ? 0.8 : 1} 
          onPress={allConditionsMet ? onResetSuccess : undefined}
        >
          <Text style={[globalStyles.glowButtonText, !allConditionsMet && globalStyles.glowButtonTextDisabled]}>
            {STRINGS.auth.resetBtn}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}