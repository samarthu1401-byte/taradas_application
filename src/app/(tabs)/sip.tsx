import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SipScreen from '../../screens/SipScreen';
import { globalStyles, THEME } from '../../styles/themeStyles';

export default function SipTab() {
  return (
    <SafeAreaView style={globalStyles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
      <SipScreen />
    </SafeAreaView>
  );
}