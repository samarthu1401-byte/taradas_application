import React from "react";
import { Image, ScrollView, Text, View } from "react-native";
import GoldPriceCard from "../components/GoldPriceCard";
import GoldSipCard from "../components/GoldSipCard";
import JewelryCarousel from "../components/JewelryCarousel"; // Import here
import RecentTransactions from "../components/RecentTransactions";
import CustomerSchemeService from "../services/customerSchemeService";
import { globalStyles, THEME } from "../styles/themeStyles";

export default function HomeScreen() {
  const user = CustomerSchemeService.getUser();

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good Morning"
      : hour < 17
        ? "Good Afternoon"
        : hour < 21
          ? "Good Evening"
          : "Good Night";
  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          globalStyles.headerContainer,
          {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 5,
          },
        ]}
      >
        {/* Left Side */}
        <View style={{ flex: 1, paddingRight: 16 }}>
          <Text
            style={{
              fontSize: 13,
              color: "#B8B8B8",
              fontWeight: "500",
              letterSpacing: 0.8,
            }}
          >
            {greeting},
          </Text>

          <Text
            style={{
              fontSize: 24,
              color: "#FFFFFF",
              fontWeight: "700",
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {user?.name ?? "Guest"}
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: THEME.colors.goldPrimary,
              marginTop: 6,
              letterSpacing: 0.5,
              lineHeight: 18,
            }}
          >
            Saving today, shining tomorrow ✨
          </Text>
        </View>

        {/* Right Logo */}
        <Image
          source={require("../../assets/images/tabIcons/taradas logo.jpg")} // Replace with your logo
          resizeMode="contain"
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
          }}
        />
      </View>
      <JewelryCarousel />

      <GoldPriceCard />
      <GoldSipCard />
      <RecentTransactions />
    </ScrollView>
  );
}
