import React from "react";
import { Text, TextProps } from "react-native";
import { Colors } from "../constants/theme";
import { useColorScheme } from "../hooks/use-color-scheme";

type ThemedTextProps = TextProps & {
  type?: "default" | "small";
};

export function ThemedText({ type = "default", style, ...props }: ThemedTextProps) {
  const scheme = useColorScheme();
  const color = scheme === "dark" ? Colors.dark.text : Colors.light.text;
  return <Text {...props} style={[{ color, fontSize: type === "small" ? 13 : 16 }, style]} />;
}
