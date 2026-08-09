import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import GoldRateScreen from '../../screens/GoldRateScreen';
import { globalStyles } from '../../styles/themeStyles';
import ThemedStatusBar from '../../components/ThemedStatusBar';

export default function GoldRateTab() {
  return (
    <SafeAreaView style={globalStyles.safeArea} edges={['top', 'left', 'right']}>
      <ThemedStatusBar />
      <GoldRateScreen />
    </SafeAreaView>
  );
}
