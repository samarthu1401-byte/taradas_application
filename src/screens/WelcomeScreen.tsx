import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STRINGS } from "../constants/strings";
import { globalStyles, THEME } from "../styles/themeStyles";
import { Crown } from "lucide-react-native";

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onSignIn: () => void;
}

export default function WelcomeScreen({
  onGetStarted,
  onSignIn,
}: WelcomeScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        globalStyles.safeArea,
        {
          backgroundColor: THEME.colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View style={globalStyles.splashContainer}>
        {/* Top Section: Branding */}
        <View style={{ alignItems: "center", marginTop: "20%" }}>
          <View style={globalStyles.logoCircle}>
            <Crown
              size={32}
              color={THEME.colors.goldPrimary}
              strokeWidth={1.5}
            />
          </View>

          <Text style={globalStyles.brandText}>{STRINGS.welcome.brand}</Text>
          <Text style={globalStyles.subBrandText}>
            {STRINGS.welcome.subBrand}
          </Text>
          <Text style={globalStyles.estText}>{STRINGS.welcome.est}</Text>

          <View style={globalStyles.dividerLine} />

          <Text style={globalStyles.taglineText}>
            {STRINGS.welcome.tagline1}
          </Text>
          <Text style={globalStyles.taglineText}>
            {STRINGS.welcome.tagline2}
          </Text>
        </View>

        {/* Bottom Section: Actions */}
        <View style={{ width: "100%", alignItems: "center" }}>
          <TouchableOpacity
            style={globalStyles.glowButton}
            activeOpacity={0.8}
            onPress={onGetStarted}
          >
            <Text style={globalStyles.glowButtonText}>
              {STRINGS.welcome.getStarted}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onSignIn}
            style={{ flexDirection: "row" }}
          >
            <Text style={[globalStyles.infoText, { marginBottom: 0 }]}>
              {STRINGS.welcome.alreadyMember}
            </Text>
            <Text
              style={[
                globalStyles.infoText,
                {
                  color: THEME.colors.goldPrimary,
                  fontWeight: "600",
                  marginBottom: 0,
                },
              ]}
            >
              {STRINGS.welcome.signIn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
