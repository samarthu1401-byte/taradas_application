import React, { useEffect, useState } from "react";
import { Animated, Easing, Image, StyleSheet, Text, View } from "react-native";

export default function AppSplashScreen() {
  const [entrance] = useState(() => new Animated.Value(0));
  const [rotation] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(entrance, { toValue: 1, friction: 7, tension: 55, useNativeDriver: true }).start();
    const spin = Animated.loop(Animated.timing(rotation, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }));
    spin.start();
    return () => spin.stop();
  }, [entrance, rotation]);

  const rotate = rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return <View style={styles.container} accessibilityLabel="Loading Taradas">
    <Animated.View style={[styles.stage, { opacity: entrance, transform: [{ scale: entrance }] }]}>
      <Animated.View style={[styles.ring, { transform: [{ rotate }] }]} />
      <View style={styles.logoFrame}><Image source={require("../../assets/images/splash-icon.png")} style={styles.logo} resizeMode="cover" /></View>
      <Text style={styles.title}>Taradas</Text>
      <Text style={styles.subtitle}>GOLD SAVINGS</Text>
    </Animated.View>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0D0A", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  stage: { alignItems: "center", justifyContent: "center" },
  ring: { position: "absolute", top: -14, width: 194, height: 194, borderRadius: 97, borderWidth: 2, borderTopColor: "#F7DF8A", borderRightColor: "rgba(212,175,55,0.18)", borderBottomColor: "#8C681B", borderLeftColor: "rgba(212,175,55,0.18)" },
  logoFrame: { width: 166, height: 166, borderRadius: 83, overflow: "hidden", borderWidth: 1, borderColor: "#E8C968", backgroundColor: "#AF175F" },
  logo: { width: "100%", height: "100%" },
  title: { color: "#F1D77F", fontSize: 31, fontWeight: "900", letterSpacing: 1.4, marginTop: 32 },
  subtitle: { color: "rgba(255,255,255,0.64)", fontSize: 11, fontWeight: "800", letterSpacing: 3.2, marginTop: 7 },
});
