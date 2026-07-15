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
      />
    </SafeAreaView>
  );
}
