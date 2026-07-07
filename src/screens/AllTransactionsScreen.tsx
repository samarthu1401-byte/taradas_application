import React from 'react';
import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { ArrowLeft, TrendingUp, Gift, CreditCard } from 'lucide-react-native';
import { globalStyles, THEME } from '../styles/themeStyles';
import { STRINGS } from '../constants/strings';

// Extended mock data to simulate a long history
const FULL_HISTORY = [
  { id: 'TXN-839201A', title: 'Gold SIP — May', date: 'May 1, 2026 · 9:00 AM', amount: '-₹5,000', sub: '+0.67g gold', type: 'debit', icon: TrendingUp, status: 'Paid', mode: 'UPI', gold: '0.67g' },
  { id: 'TXN-REF992', title: 'Referral Bonus', date: 'Apr 28, 2026 · 11:23 AM', amount: '+₹500', sub: 'Wallet credit', type: 'credit', icon: Gift, status: 'Paid', mode: 'System', gold: 'N/A' },
  { id: 'TXN-TOP441', title: 'Wallet Top-up', date: 'Apr 20, 2026 · 3:45 PM', amount: '+₹10,000', sub: 'UPI payment', type: 'credit', icon: CreditCard, status: 'Paid', mode: 'UPI', gold: 'N/A' },
  { id: 'TXN-839201B', title: 'Gold SIP — Apr', date: 'Apr 1, 2026 · 9:05 AM', amount: '-₹5,000', sub: '+0.68g gold', type: 'debit', icon: TrendingUp, status: 'Paid', mode: 'Card', gold: '0.68g' },
  { id: 'TXN-839201C', title: 'Gold SIP — Mar', date: 'Mar 1, 2026 · 9:10 AM', amount: '-₹5,000', sub: '+0.66g gold', type: 'debit', icon: TrendingUp, status: 'Paid', mode: 'Net Banking', gold: '0.66g' },
];

interface AllTransactionsScreenProps {
  onBack: () => void;
  onTransactionPress: (tx: any) => void;
}

export default function AllTransactionsScreen({ onBack, onTransactionPress }: AllTransactionsScreenProps) {
  return (
    <ScrollView 
      style={globalStyles.scrollView} 
      contentContainerStyle={globalStyles.contentContainer} 
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[globalStyles.headerContainer, { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 }]}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.7}>
          <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>
        <Text style={[globalStyles.userNameText, { fontSize: 20, marginTop: 0 }]}>
          {STRINGS.home.allTransactionsTitle}
        </Text>
      </View>

      <View style={globalStyles.txListWrapper}>
        {FULL_HISTORY.map((tx) => {
          const Icon = tx.icon;
          const isCredit = tx.type === 'credit';
          
          return (
            <TouchableOpacity 
              key={tx.id} 
              style={[globalStyles.txRow, { paddingVertical: 18 }]} // Slightly taller for full screen list
              activeOpacity={0.7}
              onPress={() => onTransactionPress(tx)}
            >
              <View style={globalStyles.txLeftSection}>
                <View style={globalStyles.txIconBox}>
                  <Icon size={18} color={THEME.colors.goldPrimary} strokeWidth={1.5} />
                </View>
                <View>
                  <Text style={globalStyles.txTitle}>{tx.title}</Text>
                  <Text style={globalStyles.txDate}>{tx.date}</Text>
                </View>
              </View>

              <View style={globalStyles.txRightSection}>
                <Text style={[globalStyles.txAmountText, { color: isCredit ? THEME.colors.success : THEME.colors.error }]}>
                  {tx.amount}
                </Text>
                <Text style={globalStyles.historyUpcomingText}>{tx.sub}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}