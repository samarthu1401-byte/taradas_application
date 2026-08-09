import React from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { Image } from "expo-image";
import Carousel from "react-native-reanimated-carousel";
import { registerThemedStyles } from "../styles/themeStyles";

const width = Dimensions.get("window").width;

const data = [
  {
    id: 1,
    title: "EXQUISITE CRAFTSMANSHIP",
    subtitle: "Timeless gold jewelry, handcrafted in Davanagere.",
    image: require("../../assets/images/elegance.jpg"),
  },
  {
    id: 2,
    title: "DIGITAL GOLD SCHEME",
    subtitle: "Automate your savings securely. No more manual shop visits.",
    image: require("../../assets/images/goldscheme.jpg"),
  },
  {
    id: 3,
    title: "TIMELESS ELEGANCE",
    subtitle: "Explore our premium wedding collection, curated for perfection.",
    image: require("../../assets/images/elegance2.jpg"),
  },
];

export default function JewelryCarousel() {
  return (
    <View style={styles.container}>
      <Carousel
        loop
        width={width - 32}
        height={220}
        autoPlay={true}
        data={data}
        scrollAnimationDuration={2000}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image
              source={item.image}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={1000}
            />
            <View style={styles.overlay}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.divider} />
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = registerThemedStyles(StyleSheet.create({
  container: { marginVertical: 24, alignItems: "center" },
  card: {
    marginHorizontal: 8,
    height: "100%",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#000",
    borderRadius: 16, // Added border radius for "next level" look
  },
  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.4)", // Slightly lighter overlay
    padding: 32,
    flex: 1,
    justifyContent: "center",
  },
  title: {
    color: "#E5C185",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 4,
    textTransform: "uppercase",
    textAlign: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5C185",
    width: 40,
    alignSelf: "center",
    marginVertical: 16,
  },
  subtitle: {
    color: "white",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 22,
    letterSpacing: 0.8,
    fontStyle: "italic",
  },
}));
