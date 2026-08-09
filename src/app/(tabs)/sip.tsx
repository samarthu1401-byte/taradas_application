import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import SipScreen from '../../screens/SipScreen';
import { globalStyles } from '../../styles/themeStyles';
import ThemedStatusBar from '../../components/ThemedStatusBar';

export default function SipTab() {
  return (
    <SafeAreaView style={globalStyles.safeArea} edges={['top', 'left', 'right']}>
      <ThemedStatusBar />
      <SipScreen />
    </SafeAreaView>
  );
}
