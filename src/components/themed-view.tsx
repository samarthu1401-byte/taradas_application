import React from "react";
import { View, ViewProps } from "react-native";
import { Colors } from "../constants/theme";
import { useColorScheme } from "../hooks/use-color-scheme";

type ThemedViewProps = ViewProps & {
  type?: "default" | "backgroundElement";
};

export function ThemedView({ type = "default", style, ...props }: ThemedViewProps) {
  const scheme = useColorScheme();
  const bg =
    type === "backgroundElement"
      ? scheme === "dark"
        ? Colors.dark.backgroundElement
        : Colors.light.backgroundElement
      : scheme === "dark"
        ? Colors.dark.background
        : Colors.light.background;

  return <View {...props} style={[{ backgroundColor: bg }, style]} />;
}
