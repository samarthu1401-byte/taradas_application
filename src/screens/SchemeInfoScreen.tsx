import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { STRINGS } from "../constants/strings";
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";

export default function SchemeInfoScreen() {
  const router = useRouter();

  const { scheme } = useLocalSearchParams<{ scheme: string }>();

  const selectedScheme = typeof scheme === "string" ? JSON.parse(scheme) : null;

  if (!selectedScheme) {
    return null;
  }
  const content = STRINGS.schemeInfo;

  const handleEnroll = () => {
    router.push({
      pathname: "/wallet/scheme-enroll",
      params: {
        scheme: JSON.stringify(selectedScheme),
      },
    });
  };

  return (
    <ScrollView
      style={[
        globalStyles.scrollView,
        { backgroundColor: THEME.colors.background },
      ]}
      contentContainerStyle={[
        globalStyles.contentContainer,
        { paddingBottom: 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={[
          globalStyles.headerContainer,
          {
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            marginBottom: 24,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={22} color={THEME.colors.goldPrimary} />
        </TouchableOpacity>
        <Text
          style={[globalStyles.userNameText, { fontSize: 20, marginTop: 0 }]}
        >
          {content.headerTitle}
        </Text>
      </View>

      {/* Hero Scheme Title */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <ShieldCheck
          color={THEME.colors.goldPrimary}
          size={32}
          strokeWidth={1.5}
        />
        <Text style={[globalStyles.sipTitle, { fontSize: 24, flex: 1 }]}>
          {selectedScheme.scheme_name}
        </Text>
      </View>

      {/* About Section */}
      <Text style={globalStyles.infoSectionTitle}>{content.aboutTitle}</Text>
      <Text style={[globalStyles.infoText, { fontSize: 15, lineHeight: 24 }]}>
        {selectedScheme.description}
      </Text>

      {/* NO-BRAINER EXAMPLE BOX */}
      <View style={globalStyles.exampleBox}>
        <Text
          style={[
            globalStyles.infoSectionTitle,
            { color: THEME.colors.white, marginBottom: 16 },
          ]}
        >
          {content.exampleTitle}
        </Text>
        <View style={globalStyles.exampleRow}>
          <Text style={globalStyles.exampleLabel}>
            {content.exampleStep1Label}
          </Text>
          <Text style={globalStyles.exampleValue}>
            {content.exampleStep1Value}
          </Text>
        </View>
        <View style={globalStyles.exampleRow}>
          <Text style={globalStyles.exampleLabel}>
            {content.exampleTotalPaidLabel}
          </Text>
          <Text style={globalStyles.exampleValue}>
            {content.exampleTotalPaidValue}
          </Text>
        </View>
        <View style={globalStyles.exampleRow}>
          <Text style={globalStyles.exampleLabel}>
            {content.exampleBonusLabel}
          </Text>
          <Text style={[globalStyles.exampleValue, { color: "#34D399" }]}>
            {content.exampleBonusValue}
          </Text>
        </View>
        <View style={globalStyles.exampleDivider} />
        <View style={[globalStyles.exampleRow, { marginBottom: 0 }]}>
          <Text
            style={[
              globalStyles.exampleLabel,
              { color: THEME.colors.white, fontWeight: "600" },
            ]}
          >
            {content.exampleResultLabel}
          </Text>
          <Text
            style={[
              globalStyles.exampleValue,
              {
                color: THEME.colors.goldPrimary,
                fontSize: 18,
                fontWeight: "800",
              },
            ]}
          >
            {content.exampleResultValue}
          </Text>
        </View>
      </View>

      {/* Benefits List */}
      <Text style={globalStyles.infoSectionTitle}>{content.benefitsTitle}</Text>
      <View style={{ gap: 16, marginTop: 8, marginBottom: 40 }}>
        {selectedScheme.key_features?.map((benefit: string, index: number) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <CheckCircle2
              color={THEME.colors.goldPrimary}
              size={20}
              style={{ marginTop: 2 }}
            />

            <Text
              style={[
                globalStyles.infoText,
                {
                  flex: 1,
                  fontSize: 15,
                  lineHeight: 22,
                  marginBottom: 0,
                },
              ]}
            >
              {benefit}
            </Text>
          </View>
        ))}
      </View>

      {/* Enroll Button */}
      <TouchableOpacity
        style={[
          globalStyles.button,
          {
            backgroundColor: THEME.colors.goldPrimary,
            paddingVertical: 18,
            borderRadius: 12,
          },
        ]}
        onPress={handleEnroll}
      >
        <Text style={{ textAlign: "center", fontWeight: "bold", fontSize: 16 }}>
          ENROLL NOW
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
