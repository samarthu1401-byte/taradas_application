import React from 'react';
// 1. Change the import from 'react-native' to this library:
import { SafeAreaView } from 'react-native-safe-area-context';
import HomeScreen from '../../screens/HomeScreen';
import { globalStyles } from '../../styles/themeStyles';
import ThemedStatusBar from '../../components/ThemedStatusBar';

export default function HomeTab() {
  return (
    // 2. Add edges prop so it handles the top notch but lets the tab bar layout sit naturally at the bottom
    <SafeAreaView style={globalStyles.safeArea} edges={['top', 'left', 'right']}>
      <ThemedStatusBar />
      <HomeScreen />
    </SafeAreaView>
  );
}
