// import { Text, View } from "react-native";
// import { globalStyles } from "../../styles/themeStyles";

// export default function GoldRateTab() {
//   return (
//     <View
//       style={[
//         globalStyles.safeArea,
//         { justifyContent: "center", alignItems: "center" },
//       ]}
//     >
//       <Text style={{ color: "#FFF" }}>Gold Rate Screen Coming Soon</Text>
//     </View>
//   );
// }
import { StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import WalletScreen from "../../screens/WalletScreen";
import { globalStyles, THEME } from "../../styles/themeStyles";
import React from "react";

export default function GoldRateTab() {
  return (
    <SafeAreaView
      style={globalStyles.safeArea}
      edges={["top", "left", "right"]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={THEME.colors.background}
      />
      <WalletScreen />
    </SafeAreaView>
  );
}
