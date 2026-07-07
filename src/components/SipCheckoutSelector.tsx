import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Smartphone, CreditCard, Landmark } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';

// (METHODS mock array stays exactly the same)
const METHODS = [
  { id: 'upi', title: 'UPI', sub: 'GPay, PhonePe, Paytm', icon: Smartphone },
  { id: 'card', title: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'net', title: 'Net Banking', sub: 'All major banks', icon: Landmark },
];

export default function SipCheckoutSelector() {
  const [selectedId, setSelectedId] = useState('upi');

  return (
    <View style={globalStyles.cardContainer}>
      <View style={globalStyles.checkoutHeaderRow}>
        <Text style={globalStyles.sipTitle}>Due: June 1, 2026</Text>
        <Text style={globalStyles.checkoutAmount}>{STRINGS.common.currencySymbol}5,000</Text>
      </View>
      <Text style={globalStyles.sipSubtitle}>Gold Savings Plan · Month 8</Text>

      <Text style={globalStyles.checkoutSectionLabel}>{STRINGS.sip.choosePaymentLabel}</Text>

      {METHODS.map((method) => {
        const Icon = method.icon;
        const isSelected = selectedId === method.id;
        return (
          <TouchableOpacity 
            key={method.id} 
            style={[globalStyles.methodRow, isSelected && globalStyles.methodRowSelected]}
            onPress={() => setSelectedId(method.id)}
            activeOpacity={0.8}
          >
            <View style={globalStyles.methodLeft}>
              <View style={globalStyles.methodIconBox}>
                <Icon size={18} color={THEME.colors.goldPrimary} strokeWidth={1.5} />
              </View>
              <View>
                <Text style={globalStyles.methodTitle}>{method.title}</Text>
                <Text style={globalStyles.methodSubtitle}>{method.sub}</Text>
              </View>
            </View>

            <View style={[globalStyles.radioOuter, isSelected && globalStyles.radioOuterSelected]}>
              {isSelected && <View style={globalStyles.radioInner} />}
            </View>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity style={globalStyles.ctaButtonLarge} activeOpacity={0.9}>
        <Text style={globalStyles.ctaButtonTextLarge}>
          {STRINGS.common.payNowPrefix}{STRINGS.common.currencySymbol}5,000{STRINGS.common.payNowSuffix}
        </Text>
      </TouchableOpacity>
    </View>
  );
}