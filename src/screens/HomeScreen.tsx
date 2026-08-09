import React from "react";
import { Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { User } from "lucide-react-native";
import { useRouter } from "expo-router";
import GoldPriceCard from "../components/GoldPriceCard";
import GoldSipCard from "../components/GoldSipCard";
import JewelryCarousel from "../components/JewelryCarousel"; // Import here
import RecentTransactions from "../components/RecentTransactions";
import CustomerSchemeService from "../services/customerSchemeService";
import { useCustomerContext } from "../context/CustomerContext";
import { globalStyles, THEME } from "../styles/themeStyles";

export default function HomeScreen() {
  const router = useRouter();
  const { customer, loading, refresh } = useCustomerContext();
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
  const [imageError, setImageError] = React.useState(false);

  React.useEffect(() => {
    setImageError(false);
  }, [customer?.avatarUrl]);

  return (
    <ScrollView
      style={globalStyles.scrollView}
      contentContainerStyle={globalStyles.contentContainer}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} tintColor={THEME.colors.goldPrimary} colors={[THEME.colors.goldPrimary]} />}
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
              color: THEME.colors.textSecondary,
              fontWeight: "500",
              letterSpacing: 0.8,
            }}
          >
            {greeting},
          </Text>

          <Text
            style={{
              fontSize: 24,
              color: THEME.colors.white,
              fontWeight: "700",
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {user?.name ?? customer?.name ?? "Guest"}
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
            Saving today, shining tomorrow
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          accessibilityLabel="Open profile"
          style={{ width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: THEME.colors.surface, borderWidth: 1.5, borderColor: THEME.colors.goldPrimary, overflow: "hidden" }}
        >
          {customer?.avatarUrl && !imageError ? (
            <Image
              source={{ uri: customer.avatarUrl }}
              style={{ width: 46, height: 46, borderRadius: 23 }}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <User size={22} color={THEME.colors.goldPrimary} />
          )}
        </TouchableOpacity>
      </View>
      <JewelryCarousel />

      <GoldPriceCard loading={loading} />
      <GoldSipCard loading={loading} />
      <RecentTransactions />
    </ScrollView>
  );
}
