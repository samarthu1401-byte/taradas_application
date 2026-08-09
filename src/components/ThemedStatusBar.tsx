import React from "react";
import { StatusBar } from "react-native";

import { THEME } from "../styles/themeStyles";

export default function ThemedStatusBar() {
  return <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />;
}
