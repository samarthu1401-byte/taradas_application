import { StyleSheet } from "react-native";

// 1. Design Tokens (Single source of truth for colors & layout constants)
export const THEME = {
  colors: {
    // ...
    surface: "#1A1A1A",
    background: "#0A0905", // Premium deep dark background
    cardBg: "#16130B", // Card background surface
    border: "#382F16", // Subtle gold-tinted borders
    borderDark: "#262114", // Deep divider color
    textSecondary: "#A0A0A0", // Add this line

    // Gold Accents
    goldPrimary: "#DBC37E", // Accent gold for buttons/labels
    goldLight: "#F3E5AB", // Soft light gold for main numeric rates
    goldMuted: "#8A8474", // Text gray with slight gold undertone
    goldDark: "#594A23", // Darker gold border tint

    textDark: "#6A6455", // Low emphasis secondary text
    textMuted: "#635E54", // Timestamps/subtexts
    white: "#FFFFFF",
    black: "#000000",

    // Status colors
    success: "#10B981", // Green for positive trends
    successBg: "rgba(16, 185, 129, 0.1)",
    danger: "#F87171", // Red for negative trends
    emerald: "#34D399", // Alternate bright green

    tabBarBg: "#090804", // Pure dark bottom bar base
    tabActive: "#E6C66D", // Glowing active gold icon fill
    tabInactive: "#544D3F", // Muted gold-gray for inactive tabs
    error: "#EF4444", // High-visibility crimson red for debits
  },
  fonts: {
    // If you use custom fonts later, change these strings here to update everywhere
    regular: "System",
    medium: "System",
    bold: "System",
  },
};

// 2. Centralized Stylesheet
export const globalStyles = StyleSheet.create({
  // Screen layout frames
  safeArea: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  authShell: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 18,
  },
  authCard: {
    backgroundColor: "#12100A",
    borderWidth: 1,
    borderColor: "#211C10",
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingVertical: 22,
    shadowColor: "#000",
    shadowOpacity: 0.32,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
  authMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 22,
  },
  authHintText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 18,
  },
  headerContainer: {
    marginVertical: 16,
  },
  greetingText: {
    color: THEME.colors.textDark,
    fontSize: 14,
    fontWeight: "500",
  },
  userNameText: {
    color: THEME.colors.white,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 4,
  },

  // Shared Card Base
  cardContainer: {
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: 16,
  },
  // Append inside globalStyles in src/styles/themeStyles.ts

  // MPIN & Keypad Styles
  pinDotContainer: {
    flexDirection: "row",
    gap: 16,
    justifyContent: "center",
    marginBottom: 60,
    marginTop: 20,
  },
  pinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#2D2614", // Unfilled state
  },
  pinDotFilled: {
    backgroundColor: THEME.colors.goldPrimary, // Filled state
  },
  keypadContainer: {
    paddingHorizontal: 30,
    marginTop: "auto",
    marginBottom: 40,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  keypadButton: {
    width: 75,
    height: 75,
    borderRadius: 37.5,
    backgroundColor: "#13110C",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1C180E",
    marginHorizontal: 8,
  },
  keypadButtonText: {
    color: THEME.colors.white,
    fontSize: 28,
    fontWeight: "500",
  },
  keypadButtonEmpty: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  }, // Append inside globalStyles in src/styles/themeStyles.ts

  // --- Splash / Welcome Screen Styles ---
  splashContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoWrapper: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: THEME.colors.goldMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    // Subtle glow behind the logo
    shadowColor: THEME.colors.goldPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  brandText: {
    color: THEME.colors.white,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 6, // Crucial for that premium, spaced-out look
    marginBottom: 8,
  },
  subBrandText: {
    color: THEME.colors.goldPrimary,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 4,
    marginBottom: 16,
  },
  estText: {
    color: THEME.colors.textDark,
    fontSize: 12,
    fontWeight: "500",
  },
  dividerLine: {
    height: 1,
    width: 120,
    backgroundColor: THEME.colors.goldMuted,
    opacity: 0.3,
    marginVertical: 30,
  },
  taglineText: {
    color: THEME.colors.textDark,
    fontSize: 13,
    fontWeight: "400",
    textAlign: "center",
    marginBottom: 6,
  },
  glowButton: {
    width: "100%",
    height: 56,
    backgroundColor: THEME.colors.goldPrimary,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    // The strong gold glow effect from your design
    shadowColor: THEME.colors.goldPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 10, // For Android
  },
  glowButtonText: {
    color: THEME.colors.black,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  // Append inside globalStyles in src/styles/themeStyles.ts

  // --- Form & Input Styles ---
  inputWrapper: {
    marginBottom: 20,
    width: "100%",
  },
  inputLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#13110C", // Darker background for inputs
    borderWidth: 1,
    borderColor: "#1C180E",
    borderRadius: 12,
    height: 56,
    paddingHorizontal: 16,
  },
  inputText: {
    flex: 1,
    color: THEME.colors.white,
    fontSize: 16,
  },
  inputPrefix: {
    color: THEME.colors.textDark,
    fontSize: 14,
    marginRight: 12,
    fontWeight: "600",
  },

  // --- Auth Specific Elements ---
  outlineButton: {
    width: "100%",
    height: 56,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: THEME.colors.goldMuted,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  outlineButtonText: {
    color: THEME.colors.goldPrimary,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  orDividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginVertical: 24,
  },
  orDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#1C180E",
  },
  orText: {
    color: THEME.colors.textDark,
    fontSize: 12,
    paddingHorizontal: 16,
    fontWeight: "600",
  },
  // Append inside globalStyles in src/styles/themeStyles.ts

  // --- Validation & Disabled Styles ---
  glowButtonDisabled: {
    backgroundColor: "#2A2515", // Dull, inactive background
    shadowOpacity: 0, // Kill the glow
    elevation: 0,
  },
  glowButtonTextDisabled: {
    color: "#6B634B", // Muted text
  },
  secondaryPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#2A2315",
    backgroundColor: "#11100A",
  },
  secondaryPillText: {
    color: THEME.colors.goldPrimary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  validationContainer: {
    backgroundColor: "#13110C",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1C180E",
    marginBottom: 20,
    marginTop: -10, // Pull it closer to the input above it
  },
  validationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  container: { flex: 1, backgroundColor: "#fff" },
  password_container: {
    flex: 1,
    backgroundColor: THEME.colors.background, // Ensure this is #0F0F0F or your dark color
    padding: 30,
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    margin: 20,
    elevation: 3,
  },
  label: { fontSize: 12, color: "#888", marginBottom: 4 },
  value: { fontSize: 16, fontWeight: "600", marginBottom: 16, color: "#333" },
  inputSection: { paddingHorizontal: 20 },
  // inputLabel: {
  //   fontSize: 14,
  //   fontWeight: "bold",
  //   marginBottom: 10,
  //   color: "#333",
  // },
  amountInput: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    fontSize: 18,
    marginBottom: 20,
  },
  optionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  goldOption: {
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    width: "30%",
    alignItems: "center",
  },
  selectedGoldOption: { backgroundColor: "#333", borderColor: "#333" },
  selectedText: { color: "#fff", fontWeight: "bold" },
  defaultText: { color: "#333" },
  actionButton: {
    backgroundColor: "#333",
    padding: 18,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  validationText: {
    fontSize: 12,
    marginLeft: 8,
    fontWeight: "500",
  }, // Add inside globalStyles in src/styles/themeStyles.ts

  // --- Layout Utilities ---
  rootContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  rowSideBySide: {
    flexDirection: "row",
    gap: 16,
  },
  flex1: {
    flex: 1,
  },
  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24, // or 'auto' for screens that need it pushed to the bottom
  },
  sectionTitle: {
    color: THEME.colors.white,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 2,
    marginBottom: 16,
  },
  marginTop32: {
    marginTop: 32,
  },
  // container: {
  //   flex: 1,
  //   padding: 24,
  // },
  cardLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // Gold Price Card specific
  mainPrice: {
    color: THEME.colors.goldLight,
    fontSize: 32,
    fontWeight: "800",
    marginVertical: 4,
  },
  subPriceLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 12,
  },
  button: {
    backgroundColor: THEME.colors.goldPrimary, // or your chosen color
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 20,
  },
  trendingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: THEME.colors.successBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    marginRight: 8,
  },
  trendingText: {
    color: THEME.colors.success,
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  updatedText: {
    color: THEME.colors.textMuted,
    fontSize: 12,
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderColor: "#2A2415",
    paddingTop: 16,
  },
  gridItem: {
    alignItems: "center",
    flex: 1,
  },
  gridLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 4,
  },
  gridValue: {
    color: THEME.colors.goldLight,
    fontSize: 14,
    fontWeight: "700",
  },

  // Wallet Card Specific
  balanceText: {
    color: THEME.colors.white,
    fontSize: 28,
    fontWeight: "700",
    marginVertical: 10,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },

  btn: {
    flex: 1,
    flexDirection: "row",
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  btnPrimary: {
    backgroundColor: THEME.colors.goldPrimary,
  },
  btnPrimaryText: {
    color: THEME.colors.black,
    fontWeight: "700",
    fontSize: 14,
  },
  btnSecondary: {
    borderWidth: 1,
    borderColor: THEME.colors.goldDark,
    backgroundColor: "rgba(219, 195, 126, 0.03)",
  },
  btnSecondaryText: {
    color: THEME.colors.goldPrimary,
    fontWeight: "600",
    fontSize: 14,
  },

  // Quick Action Rows
  quickActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginBottom: 24,
  },
  quickActionItem: {
    alignItems: "center",
    width: "22%",
  },
  quickActionCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#14120C",
    borderWidth: 1,
    borderColor: "#2E2714",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  quickActionLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },

  // Gold SIP Card
  sipHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  sipTitle: {
    color: THEME.colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  sipSubtitle: {
    color: THEME.colors.textDark,
    fontSize: 12,
    marginTop: 2,
  },
  sipBadge: {
    backgroundColor: "#E6C66D",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  sipBadgeText: {
    color: THEME.colors.black,
    fontSize: 10,
    fontWeight: "800",
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 11,
    fontWeight: "500",
  },
  progressBarBg: {
    height: 6,
    backgroundColor: THEME.colors.borderDark,
    borderRadius: 3,
    marginBottom: 16,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#E6C66D",
    borderRadius: 3,
  },
  sipStatsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sipStatBox: {
    alignItems: "center",
    flex: 1,
  },
  sipStatValue: {
    color: "#E6C66D",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  sipStatLabel: {
    color: THEME.colors.textDark,
    fontSize: 11,
  },

  // Transactions Section
  txSectionContainer: {
    marginBottom: 40,
  },
  txHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  txViewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  txViewAllText: {
    color: THEME.colors.goldPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  txListWrapper: {
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    paddingVertical: 4,
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderDark,
  },
  txLeftSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  txIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#211B0C",
    justifyContent: "center",
    alignItems: "center",
  },
  txTitle: {
    color: THEME.colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  txDate: {
    color: THEME.colors.textDark,
    fontSize: 11,
    marginTop: 2,
  },
  txRightSection: {
    alignItems: "flex-end",
  },
  txAmountText: {
    fontSize: 14,
    fontWeight: "700",
  },
  txNegative: {
    color: THEME.colors.danger,
  },
  txPositive: {
    color: THEME.colors.emerald,
  },
  txSubtext: {
    color: THEME.colors.textDark,
    fontSize: 11,
    marginTop: 2,
  },
  // Append these rules inside your globalStyles object inside src/styles/themeStyles.ts

  // SIP Details Module
  sipBadgeActive: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sipBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#34D399",
  },
  sipBadgeTextActive: {
    color: "#34D399",
    fontSize: 12,
    fontWeight: "700",
  },
  sipGridContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 20,
  },
  sipGridBox: {
    flex: 1,
  },
  sipGridLabel: {
    color: THEME.colors.textDark,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sipGridValue: {
    color: THEME.colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
  sipGridSub: {
    color: THEME.colors.textDark,
    fontSize: 11,
    marginTop: 2,
  },
  sipNextPaymentText: {
    color: THEME.colors.goldMuted,
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
    borderTopWidth: 1,
    borderTopColor: THEME.colors.borderDark,
    paddingTop: 12,
  },

  // Payment History Module
  historyStatusContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  historyStatusPaid: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
  },
  historyStatusUpcoming: {
    backgroundColor: "rgba(219, 195, 126, 0.1)",
  },
  historyPaidText: {
    color: "#34D399",
    fontSize: 11,
    fontWeight: "700",
  },
  historyUpcomingText: {
    color: "#E6C66D",
    fontSize: 11,
    fontWeight: "700",
  },

  // Checkout Payment Selection Module
  checkoutHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  checkoutAmount: {
    color: "#F3E5AB",
    fontSize: 24,
    fontWeight: "800",
  },
  checkoutSectionLabel: {
    color: THEME.colors.goldMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 12,
  },
  methodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#1C180E",
    borderWidth: 1,
    borderColor: "#2E2714",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  methodRowSelected: {
    borderColor: THEME.colors.goldPrimary,
  },
  methodLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  methodIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#14120C",
    justifyContent: "center",
    alignItems: "center",
  },
  methodTitle: {
    color: THEME.colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  methodSubtitle: {
    color: THEME.colors.textDark,
    fontSize: 11,
    marginTop: 2,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: THEME.colors.textDark,
    justifyContent: "center",
    alignItems: "center",
  },
  radioOuterSelected: {
    borderColor: THEME.colors.goldPrimary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: THEME.colors.goldPrimary,
  },
  ctaButtonLarge: {
    backgroundColor: THEME.colors.goldPrimary,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    shadowColor: THEME.colors.goldPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaButtonTextLarge: {
    color: THEME.colors.black,
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // Explore Plans Marketing Module
  planHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  planTagBadge: {
    backgroundColor: "rgba(219, 195, 126, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: "rgba(219, 195, 126, 0.3)",
  },
  planTagText: {
    color: "#E6C66D",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  planLimits: {
    color: "#C9A84C",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  bulletText: {
    color: "#A39C8E",
    fontSize: 12,
    flex: 1,
  },
  tabBarElement: {
    backgroundColor: THEME.colors.tabBarBg,
    borderTopWidth: 1,
    borderTopColor: "#1F1A0E",
    height: 64,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabelStyle: {
    fontSize: 10,
    fontWeight: "600",
  },
  // Append these rules inside your globalStyles object inside src/styles/themeStyles.ts

  // Gold Rate Screen additions
  liveRateLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
  },
  vsYesterdayText: {
    color: THEME.colors.textDark,
    fontSize: 12,
    marginLeft: 4,
  },

  // Chart Component
  chartCard: {
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: 24,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    height: 220, // was 180
    paddingTop: 55, // reserve space for price labels
    paddingBottom: 20, // reserve space for dates
  },
  chartBarWrapper: {
    alignItems: "center",
    flex: 1,
  },
  chartBar: {
    width: "75%",
    backgroundColor: "rgba(219, 195, 126, 0.15)",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(219, 195, 126, 0.2)",
  },
  chartBarActive: {
    backgroundColor: "#DBC37E",
    borderColor: "#F3E5AB",
  },
  chartDateRow: {
    flexDirection: "row",
    marginTop: 8,
    paddingHorizontal: 4,
  },
  chartDateText: {
    color: THEME.colors.textDark,
    fontSize: 10,
    fontWeight: "600",
  },

  // Purity List Row items
  purityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#13100A",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#292211",
    marginBottom: 10,
  },
  purityLeft: {
    gap: 2,
  },
  purityTitle: {
    color: THEME.colors.white,
    fontSize: 15,
    fontWeight: "700",
  },
  puritySubtitle: {
    color: THEME.colors.textDark,
    fontSize: 11,
  },
  purityRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  purityPrice: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  trendIndicatorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendIndicatorText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Calculator Module Styles
  calcInputRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  calcInputContainer: {
    flex: 2,
  },
  calcDropdownContainer: {
    flex: 1,
  },
  calcInput: {
    backgroundColor: "#110F0A",
    borderWidth: 1,
    borderColor: "#2E2714",
    borderRadius: 10,
    height: 46,
    paddingHorizontal: 12,
    color: "#FFF",
    fontSize: 14,
  },
  calcDropdownSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#110F0A",
    borderWidth: 1,
    borderColor: "#2E2714",
    borderRadius: 10,
    height: 46,
    paddingHorizontal: 12,
  },
  calcDropdownText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  calcDisplayFrame: {
    backgroundColor: "#15120B",
    borderWidth: 1,
    borderColor: "#262011",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  calcDisplayLabel: {
    color: THEME.colors.textDark,
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  // Append these rules inside your globalStyles object inside src/styles/themeStyles.ts

  // Wallet Screen additions
  statsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statCardHalf: {
    flex: 1,
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  statCardLabel: {
    color: THEME.colors.textDark,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  statCardValue: {
    color: THEME.colors.white,
    fontSize: 20,
    fontWeight: "700",
  },
  schemeRowClickable: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#13110C",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2D2614",
    marginBottom: 12,
  },
  schemeRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  schemeIconAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#241E10",
    justifyContent: "center",
    alignItems: "center",
  },
  schemeIconText: {
    fontSize: 18,
  },
  schemeTitleText: {
    color: THEME.colors.white,
    fontSize: 15,
    fontWeight: "700",
  },
  schemeProgressText: {
    color: THEME.colors.goldPrimary,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },

  // Detail Screen Specifics
  detailHeaderBox: {
    alignItems: "center",
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderDark,
    marginBottom: 20,
  },
  detailMainValue: {
    color: "#F3E5AB",
    fontSize: 36,
    fontWeight: "800",
    marginTop: 6,
  },
  // Add this inside the globalStyles object in src/styles/themeStyles.ts
  walletListWrapper: {
    marginTop: 8,
  },
  // Transaction & Info Screen Styles
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.borderDark,
  },
  detailRowLabel: {
    color: THEME.colors.textDark,
    fontSize: 13,
  },
  detailRowValue: {
    color: THEME.colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  infoCard: {
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: 20,
  },
  infoSectionTitle: {
    color: THEME.colors.goldPrimary,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 12,
  },
  infoText: {
    color: THEME.colors.white,
    fontSize: 13,
    lineHeight: 22,
    marginBottom: 10,
  },
  // Append to globalStyles in src/styles/themeStyles.ts

  // Dynamic Payment Block Styles
  paymentStatusBanner: {
    backgroundColor: "rgba(230, 198, 109, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(230, 198, 109, 0.2)",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  paymentStatusText: {
    color: THEME.colors.goldPrimary,
    fontSize: 13,
    flex: 1,
    lineHeight: 20,
  },
  payNowButtonLarge: {
    backgroundColor: THEME.colors.goldPrimary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 24,
    shadowColor: THEME.colors.goldPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  payNowButtonTextLarge: {
    color: THEME.colors.black,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  // Add inside globalStyles in src/styles/themeStyles.ts

  paymentDueDateLabel: {
    color: THEME.colors.textDark,
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
  // Append inside globalStyles in src/styles/themeStyles.ts

  exampleBox: {
    backgroundColor: "rgba(230, 198, 109, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(230, 198, 109, 0.3)",
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    marginBottom: 30,
  },
  exampleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  exampleLabel: {
    color: THEME.colors.textDark,
    fontSize: 14,
  },
  exampleValue: {
    color: THEME.colors.white,
    fontSize: 14,
    fontWeight: "600",
  },
  exampleDivider: {
    height: 1,
    backgroundColor: "rgba(230, 198, 109, 0.2)",
    marginVertical: 14,
  },
  // Add this rule inside the globalStyles object in src/styles/themeStyles.ts
  // Add these to globalStyles in styles/themeStyles.ts
  authCriteriaContainer: {
    marginVertical: 24,
    padding: 16,
    backgroundColor: "#1A1A1A", // Dark card look
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  criterionText: {
    fontSize: 14,
    marginVertical: 4,
    fontWeight: "500",
  },
  txIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#241F12", // Premium muted gold background for the icons
    justifyContent: "center",
    alignItems: "center",
  },
  // Inside styles/themeStyles.ts

  emptyStateContainer: {
    paddingVertical: 40,
    paddingHorizontal: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 20, // More rounded for a modern look
    marginTop: 15,
    borderWidth: 1,
    borderColor: THEME.colors.goldMuted,
  },
  emptyStateText: {
    color: THEME.colors.white, // Increased contrast
    fontSize: 16, // Bigger, more readable font
    textAlign: "center",
    marginTop: 16,
    fontWeight: "500",
  },
  emptyStateSubText: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
  createButton: {
    marginTop: 24,
    backgroundColor: THEME.colors.goldPrimary, // High-visibility action button
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  createButtonText: {
    color: THEME.colors.textDark, // Contrast for readability
    fontSize: 15,
    fontWeight: "bold",
  },
});
// Add this below your globalStyles object in themeStyles.ts
export const paymentStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    padding: 20,
    marginTop: 10,
  },
  label: {
    color: THEME.colors.textDark, // Assuming you have a gray color defined in THEME
    fontSize: 14,
    marginBottom: 8,
  },
  value: {
    color: THEME.colors.white,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },
  counterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginVertical: 10,
  },
  counterBtn: {
    backgroundColor: "#1A1A1A", // Or a surface color from your THEME
    padding: 15,
    borderRadius: 10,
    width: 50,
    alignItems: "center",
  },

  counterText: {
    color: THEME.colors.goldPrimary,
    fontSize: 20,
    fontWeight: "bold",
  },
  monthsText: {
    color: THEME.colors.white,
    fontSize: 18,
  },
  totalBox: {
    backgroundColor: "#1A1A1A",
    padding: 20,
    borderRadius: 12,
    marginVertical: 30,
    alignItems: "center",
  },
  totalValue: {
    color: THEME.colors.goldPrimary,
    fontSize: 28,
    fontWeight: "bold",
  },
});
// Inside styles/themeStyles.ts

export const profileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1A1A1A",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.colors.goldPrimary,
  },
  userName: {
    color: THEME.colors.white,
    fontSize: 22,
    fontWeight: "bold",
  },
  userSubtitle: {
    color: THEME.colors.textDark,
    fontSize: 14,
    marginTop: 4,
  },
  menuGroup: {
    backgroundColor: "#1A1A1A",
    borderRadius: 16,
    padding: 8,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    color: THEME.colors.white,
    fontSize: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 40,
    padding: 16,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 16,
    fontWeight: "600",
  },
});
export const emptyStateStyles = StyleSheet.create({
  container: {
    paddingVertical: 40,
    paddingHorizontal: 24,
    alignItems: "center",
    backgroundColor: THEME.colors.cardBg,
    borderRadius: 20,
    marginVertical: 15,
    borderWidth: 1,
    borderColor: THEME.colors.goldMuted,
  },
  title: {
    color: THEME.colors.white,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    color: THEME.colors.textDark,
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  button: {
    backgroundColor: THEME.colors.goldPrimary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: THEME.colors.background,
    fontSize: 15,
    fontWeight: "bold",
  },
});
// styles/accountStyles.ts

export const accountStyles = StyleSheet.create({
  // Background/Container
  screenContainer: {
    flex: 1,
    backgroundColor: THEME.colors.background, // Ensure this matches your #0F0F0F
    padding: 20,
  },

  // Header
  headerContainer: {
    backgroundColor: THEME.colors.cardBg,
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#262626", // Subtle border for depth
  },
  userName: {
    color: THEME.colors.white,
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  userId: {
    color: THEME.colors.goldMuted,
    fontSize: 13,
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  kycRow: { flexDirection: "row", gap: 20, marginBottom: 8 },
  kycLabel: { color: THEME.colors.textDark, fontSize: 12 },
  phone: { color: THEME.colors.goldPrimary, fontSize: 14, fontWeight: "600" },

  // Summary Grid
  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  box: {
    backgroundColor: THEME.colors.cardBg,
    padding: 16,
    borderRadius: 16,
    flex: 0.31,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#262626",
  },
  label: {
    color: THEME.colors.textDark,
    fontSize: 11,
    textTransform: "uppercase",
  },
  value: {
    color: THEME.colors.white,
    fontSize: 15,
    fontWeight: "700",
    marginTop: 8,
  },

  // Referral Card
  referralCard: {
    backgroundColor: THEME.colors.goldMuted,
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
  },
  referralTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#000",
    marginBottom: 6,
  },
  referralDesc: {
    fontSize: 13,
    color: "#333",
    lineHeight: 18,
    marginBottom: 16,
  },
  pageTitle: {
    color: THEME.colors.goldPrimary, // Matches your gold theme
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  sectionTitle: {
    color: THEME.colors.white,
    fontSize: 18,
    fontWeight: "700",
    marginTop: 25,
    marginBottom: 15,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  activeBadge: { backgroundColor: "#166534" }, // Dark green
  maturedBadge: { backgroundColor: "#374151" }, // Dark gray
  badgeText: { fontSize: 10, fontWeight: "700", color: THEME.colors.white },
  referralButton: {
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  referralBtnText: { color: THEME.colors.goldPrimary, fontWeight: "700" },
});
