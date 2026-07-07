import React from 'react';
import { StatusBar } from 'react-native';
// 1. Change the import from 'react-native' to this library:
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '../../screens/HomeScreen';
import { globalStyles, THEME } from '../../styles/themeStyles';

export default function HomeTab() {
  return (
    // 2. Add edges prop so it handles the top notch but lets the tab bar layout sit naturally at the bottom
    <SafeAreaView style={globalStyles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
      <HomeScreen />
    </SafeAreaView>
  );
}