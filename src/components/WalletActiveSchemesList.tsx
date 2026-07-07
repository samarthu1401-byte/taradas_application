import { useRouter } from "expo-router";
import { ChevronRight } from "lucide-react-native";
import { Text, TouchableOpacity, View } from "react-native";
import { schemes } from "../data/schemes"; // referencing schemes.js data source
import { globalStyles, THEME } from "../styles/themeStyles";

export default function WalletActiveSchemesList() {
  const router = useRouter();

  // Mapping dynamic layout details cleanly over our structured configuration data source[cite: 2]
  const enrolledSchemes = [
    { ...schemes[0], progress: "Month 7 of 11", currentInvested: "₹35,000" }, // Gold Savings Scheme[cite: 2]
  ];

  return (
    <View style={globalStyles.walletListWrapper}>
      <Text style={[globalStyles.cardLabel, { marginBottom: 12 }]}>
        YOUR ACTIVE SCHEMES
      </Text>

      {enrolledSchemes.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={globalStyles.schemeRowClickable}
          activeOpacity={0.8}
          onPress={() =>
            router.push({
              pathname: "/wallet/scheme-detail",
              // FIXED: Explicitly cast parameters to string objects to satisfy Expo Router's navigation engine
              params: {
                id: item.id.toString(),
                name: item.name,
                total: item.currentInvested,
              },
            })
          }
        >
          <View style={globalStyles.schemeRowLeft}>
            <View style={globalStyles.schemeIconAvatar}>
              <Text style={globalStyles.schemeIconText}>{item.icon}</Text>
            </View>
            <View>
              <Text style={globalStyles.schemeTitleText}>{item.name}</Text>
              <Text style={globalStyles.schemeProgressText}>
                {item.progress}
              </Text>
            </View>
          </View>

          <ChevronRight size={18} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>
      ))}
    </View>
  );
}
