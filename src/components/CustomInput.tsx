import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';

interface CustomInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  prefix?: string;
  isPassword?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  editable?: boolean; // Add this line
  returnKeyType?: 'done' | 'next' | 'go' | 'send';
  onSubmitEditing?: () => void;
}

export default function CustomInput({ label, placeholder, value, onChangeText, prefix, isPassword, keyboardType = 'default', editable = true, returnKeyType, onSubmitEditing }: CustomInputProps) {
  const [isSecure, setIsSecure] = useState(isPassword);

  return (
    <View style={globalStyles.inputWrapper}>
      <Text style={globalStyles.inputLabel}>{label}</Text>
      <View style={globalStyles.inputContainer}>
        {prefix && <Text style={globalStyles.inputPrefix}>{prefix}</Text>}
        
        <TextInput
          style={globalStyles.inputText}
          placeholder={placeholder}
          placeholderTextColor={THEME.colors.textDark}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={isSecure}
          keyboardType={keyboardType}
          autoCapitalize="none"
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
        />

        {isPassword && (
          <TouchableOpacity onPress={() => setIsSecure(!isSecure)} activeOpacity={0.7} style={{ padding: 4 }}>
            {isSecure ? (
              <Eye size={20} color={THEME.colors.textDark} />
            ) : (
              <EyeOff size={20} color={THEME.colors.goldPrimary} />
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
