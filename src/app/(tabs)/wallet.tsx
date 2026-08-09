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
import { SafeAreaView } from "react-native-safe-area-context";
import WalletScreen from "../../screens/WalletScreen";
import { globalStyles } from "../../styles/themeStyles";
import React from "react";
import ThemedStatusBar from "../../components/ThemedStatusBar";

export default function GoldRateTab() {
  return (
    <SafeAreaView
      style={globalStyles.safeArea}
      edges={["top", "left", "right"]}
    >
      <ThemedStatusBar />
      <WalletScreen />
    </SafeAreaView>
  );
}
