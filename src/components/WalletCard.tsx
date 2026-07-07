import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Plus, RefreshCw } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';

export default function WalletCard() {
  return (
    <View style={globalStyles.cardContainer}>
      <Text style={globalStyles.cardLabel}>WALLET BALANCE</Text>
      <Text style={globalStyles.balanceText}>₹12,450.00</Text>

      <View style={globalStyles.buttonRow}>
        <TouchableOpacity style={[globalStyles.btn, globalStyles.btnPrimary]}>
          <Plus size={16} color={THEME.colors.black} strokeWidth={2.5} />
          <Text style={globalStyles.btnPrimaryText}>Add Money</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[globalStyles.btn, globalStyles.btnSecondary]}>
          <RefreshCw size={14} color={THEME.colors.goldPrimary} strokeWidth={2} />
          <Text style={globalStyles.btnSecondaryText}>Withdraw</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
