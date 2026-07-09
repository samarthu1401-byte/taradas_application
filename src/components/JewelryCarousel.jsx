import React from "react";
import {
    Dimensions,
    ImageBackground,
    StyleSheet,
    Text,
    View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const width = Dimensions.get("window").width;
// components/JewelryCarousel.tsx

const data = [
  {
    id: 1,
    title: "EXQUISITE CRAFTSMANSHIP",
    subtitle: "Timeless gold jewelry, handcrafted in Davanagere.",
    image: require("../../assets/images/elegance.jpg"), // Add your image paths here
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
          <ImageBackground
            source={item.image}
            style={styles.card}
            imageStyle={styles.imageStyle}
          >
            {/* Dark overlay for readability */}
            <View style={styles.overlay}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={styles.divider} />
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          </ImageBackground>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 24, alignItems: "center" },
  card: {
    marginHorizontal: 8,
    height: "100%",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#000",
  },
  imageStyle: { borderRadius: 0 },
  overlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Adds depth, helps text pop
    padding: 32,
    flex: 1,
    justifyContent: "center",
  },
  title: {
    color: "#E5C185", // Soft Gold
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
    color: "#FFFFFF",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 22,
    letterSpacing: 0.8,
    fontStyle: "italic",
  },
});
