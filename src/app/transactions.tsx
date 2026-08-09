import React from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import AllTransactionsScreen from '../screens/AllTransactionsScreen';
import { globalStyles, THEME } from '../styles/themeStyles';
import ThemedStatusBar from '../components/ThemedStatusBar';

export default function TransactionsRoute() {
  const router = useRouter();

  return (
    <SafeAreaView 
      style={[globalStyles.safeArea, { backgroundColor: THEME.colors.background }]} 
      edges={['top', 'left', 'right']}
    >
      <ThemedStatusBar />
      
      <AllTransactionsScreen 
        onBack={() => router.back()} 
      />
    </SafeAreaView>
  );
}
