import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { View } from "react-native";
import { DARK_THEME_COLORS, LIGHT_THEME_COLORS, THEME } from "../styles/themeStyles";

type ThemeContextType = {
  isDark: boolean;
  toggleTheme: () => void;
  colors: typeof THEME.colors;
};

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  toggleTheme: () => {},
  colors: THEME.colors,
});

const THEME_STORAGE_KEY = "taradas_app_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  // New installations start in the more readable light theme; saved choices still win.
  const [isDark, setIsDark] = useState<boolean>(false);

  const applyTheme = (dark: boolean) => {
    Object.assign(THEME.colors, dark ? DARK_THEME_COLORS : LIGHT_THEME_COLORS);
  };

  useEffect(() => {
    void AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (saved !== null) {
        const dark = saved === "dark";
        setIsDark(dark);
        applyTheme(dark);
      }
    });
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      void AsyncStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      applyTheme(next);
      return next;
    });
  };

  applyTheme(isDark);
  const colors = THEME.colors;

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  return useContext(ThemeContext);
}
