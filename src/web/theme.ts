export const THEME = {
  colors: {
    background: "#0A0905",
    cardBg: "#16130B",
    surface: "#12100A",
    border: "#382F16",
    borderDark: "#262114",
    textSecondary: "#A0A0A0",
    textMuted: "#635E54",
    textDark: "#6A6455",
    goldPrimary: "#DBC37E",
    goldLight: "#F3E5AB",
    goldMuted: "#8A8474",
    goldDark: "#594A23",
    white: "#FFFFFF",
    black: "#000000",
    success: "#10B981",
    danger: "#F87171",
    emerald: "#34D399",
    tabBarBg: "#090804",
    tabActive: "#E6C66D",
    tabInactive: "#544D3F",
    error: "#EF4444",
  },
};

export const money = (value = 0) => `₹${value.toLocaleString("en-IN")}`;
export const dateIn = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

export const hasWindow = () => typeof window !== "undefined";
