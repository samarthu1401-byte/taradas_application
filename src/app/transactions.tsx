import React from 'react';
import { StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AllTransactionsScreen from '../screens/AllTransactionsScreen';
import { globalStyles, THEME } from '../styles/themeStyles';

export default function TransactionsRoute() {
  const router = useRouter();

  return (
    <SafeAreaView 
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]} 
      edges={['top', 'left', 'right']}
    >
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
      
      <AllTransactionsScreen 
        onBack={() => router.back()} 
        onTransactionPress={(tx) => {
          router.push({
            pathname: '/wallet/transaction-detail',
            params: { 
              id: tx.id, title: tx.title, date: tx.date, 
              amount: tx.amount, status: tx.status, mode: tx.mode, gold: tx.gold 
            }
          })
        }}
      />
    </SafeAreaView>
  );
}