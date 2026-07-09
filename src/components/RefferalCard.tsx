import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { accountStyles } from '../styles/themeStyles';

export default function ReferralCard() {
  return (
    <View style={accountStyles.referralCard}>
      <Text style={accountStyles.referralTitle}>Refer a Friend & Earn ₹500!</Text>
      <Text style={accountStyles.referralDesc}>Get ₹500 worth of gold credited upon their plan maturity.</Text>
      <TouchableOpacity style={accountStyles.referralButton}>
        <Text style={accountStyles.referralBtnText}>Share Referral Link</Text>
      </TouchableOpacity>
    </View>
  );
}