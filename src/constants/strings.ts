export const STRINGS = {
  // Navigation / Tabs
  tabs: {
    home: "Home",
    sip: "SIP",
    goldRate: "Gold Rate",
    wallet: "Wallet",
    profile: "Profile",
  },

  // Scheme Detail & Info Content
  schemeDetail: {
    headerTitle: "Scheme Breakdown",
    totalBalanceLabel: "Total Accumulated Balance",
    pendingDuration: "PENDING DURATIONS",
    nextInstallment: "NEXT INSTALMENT",
  },

  // Shared / Common UI
  common: {
    currencySymbol: "₹",
    viewAll: "View All",
    active: "Active",
    upcoming: "Upcoming",
    paid: "Paid",
    payNowPrefix: "PAY ",
    payNowSuffix: " NOW",
  },

  // Home Screen & Components
  home: {
    greeting: "Good morning",
    userName: "Renuka Prasad",
    liveRateLabel: "LIVE GOLD PRICE — TODAY",
    rateSubtext: "per 10 grams · 24 Karat",
    updatedMins: "Updated 2 min ago",
    walletLabel: "WALLET BALANCE",
    addMoney: "Add Money",
    withdraw: "Withdraw",
    quickActions: {
      buyGold: "Buy Gold",
      digitalSip: "Digital SIP",
      passbook: "Passbook",
      help: "Help",
    },
    recentTxTitle: "RECENT TRANSACTIONS",
    sipTitle: "Gold Savings SIP",
    invested: "Invested",
    goldEarned: "Gold Earned",
    monthlySip: "Monthly SIP",
    allTransactionsTitle: "All Transactions",
  },

  // SIP Screen & Components
  sip: {
    headerTop: "INVESTMENT",
    headerMain: "Gold Savings SIP",
    headerSub: "Save monthly, accumulate gold, earn bonuses",
    activePlanLabel: "YOUR ACTIVE PLAN",
    monthly: "MONTHLY",
    sipAmountText: "SIP amount",
    accumulated: "ACCUMULATED",
    ofGoldText: "of gold",
    duration: "DURATION",
    freeMonthText: "+ 1 free",
    completeText: "complete",
    nextPayment: "Next payment:",
    historyLabel: "PAYMENT HISTORY",
    payInstalmentLabel: "PAY JUNE INSTALMENT",
    choosePaymentLabel: "CHOOSE PAYMENT METHOD",
    explorePlansLabel: "EXPLORE PLANS",
    startNewPlanBtn: "+ START A NEW SIP PLAN",
  },
  auth: {
    welcomeBack: "Welcome back",
    enterMpin: "Enter your 6-digit MPIN",
    forgotMpin: "Forgot MPIN?",
    invalidMpin: "Incorrect MPIN. Please try again.",
    // Add inside STRINGS.auth in src/constants/strings.ts
    loginSuccess: "Logged in successfully",
    // Add inside STRINGS.auth in src/constants/strings.ts
    loginTitle: "Welcome Back",
    loginSub: "Sign in to your Taradas Gold account",
    phoneLabel: "PHONE NUMBER",
    phonePlaceholder: "98765 43210",
    passLabel: "PASSWORD",
    passPlaceholder: "Enter your password",
    forgotPass: "Forgot Password?",
    loginBtn: "LOGIN",
    or: "OR",
    createNewBtn: "CREATE NEW ACCOUNT",
    newTo: "New to Taradas? ",
    registerNow: "Register Now",

    signupTitle: "Create Account",
    signupSub: "Join Taradas Gold SIP today",
    nameLabel: "FULL NAME",
    namePlaceholder: "Your full name",
    emailLabel: "EMAIL ADDRESS",
    emailPlaceholder: "your@email.com",
    signupBtn: "CREATE ACCOUNT",
    alreadyReg: "Already registered? ",
    forgotTitle: "Reset Password",
    forgotSub: "Enter your phone number to receive an OTP",
    sendOtpBtn: "SEND OTP",
    backToLogin: "Back to Login",
    // Add inside STRINGS.auth in src/constants/strings.ts
    otpTitle: "Enter OTP",
    otpSub: "We sent an 8-digit secure code to your phone",
    otpLabel: "8-DIGIT OTP",
    otpPlaceholder: "• • • • • • • •",
    verifyOtpBtn: "VERIFY OTP",

    resetTitle: "New Password",
    resetSub: "Create a strong, 12-character password",
    newPassLabel: "NEW PASSWORD",
    newPassPlaceholder: "Enter new password",
    confirmPassLabel: "CONFIRM PASSWORD",
    confirmPassPlaceholder: "Re-write new password",
    resetBtn: "RESET PASSWORD",
    // Add inside STRINGS.auth in src/constants/strings.ts
    dobLabel: "DATE OF BIRTH",
    dobPlaceholder: "DD/MM/YYYY",
    addressLabel: "STREET ADDRESS",
    addressPlaceholder: "House/Flat No., Street, Area",
    cityLabel: "CITY",
    cityPlaceholder: "e.g., Davangere",
    pinLabel: "PIN CODE",
    pinPlaceholder: "6-digit PIN",
    panLabel: "PAN CARD NUMBER",
    panPlaceholder: "Enter PAN",
    aadhaarLabel: "AADHAAR NUMBER",
    aadhaarPlaceholder: "Enter 12-digit number",
  },
  paymentScreen: {
    headerTitle: "Pay Installment",
    schemeLabel: "Scheme Name",
    amountLabel: "Monthly Installment",
    counterLabel: "Select Number of Months",
    totalLabel: "Total Payable",
    payButton: "PAY ₹",
  },
  // Add this inside your STRINGS object in src/constants/strings.ts
  welcome: {
    brand: "TARADAS",
    subBrand: "JEWELLERS",
    est: "Est. 1985 · Davangere, Karnataka",
    tagline1: "Pure 22K Gold Savings Plan",
    tagline2: "BIS Hallmark 916 · Trusted for 40 Years",
    getStarted: "GET STARTED",
    alreadyMember: "Already a member? ",
    signIn: "Sign In",
  },
  // Gold Rate Screen & Components
  goldRate: {
    liveRatesToday: "LIVE RATES — TODAY",
    per10g24kGold: "Per 10 grams · 24 Karat Gold",
    vsYesterday: "vs yesterday",
    sevenDayTrend: "7-DAY PRICE TREND",
    allRates10g: "ALL RATES — PER 10G",
    calculatorTitle: "Jewellery Value Calculator",
    weightPlaceholder: "Weight (grams)",
    estimatedValueLabel: "Estimated gold value (excluding making charges)",
  },

  // Wallet, Detail, & Info Screens
  wallet: {
    headerTop: "MY ACCOUNTS",
    headerMain: "Digital Wallet",
    totalInvested: "TOTAL INVESTED",
    paymentsMade: "PAYMENTS MADE",
    activeSchemes: "YOUR ACTIVE SCHEMES",
    schemeBreakdown: "Scheme Breakdown",
    totalAccumulated: "Total Accumulated Balance",
    pendingDurations: "PENDING DURATIONS",
    nextInstallment: "NEXT INSTALMENT",
    payInstallmentBtn: "PAY NEXT INSTALLMENT",
    // Add inside STRINGS.wallet in src/constants/strings.ts
    dueDatePrefix: "Due on: ",
    // Add these lines inside the STRINGS.wallet object in src/constants/strings.ts:
    schemeDetailsTitle: "SCHEME ACCOUNT DETAILS",
    schemeHolder: "Account Holder",
    schemeId: "Scheme ID",
    goldAccumulated: "Gold Accumulated",
    startDate: "Start Date",
    maturityDate: "Maturity Date",
    paymentClosedMsg: "Already paid, wait for Maturity",
  },
  // Replace the schemeInfo block in src/constants/strings.ts with this:
  schemeInfo: {
    headerTitle: "Scheme Information",
    aboutTitle: "ABOUT THIS PLAN",
    aboutDescription:
      "This plan allows you to accumulate gold systematically through fixed monthly installments. At the end of the tenure, you can redeem your accumulated gold weight for 100% pure jewelry or coins with zero extra cost on the final month.",

    // NEW: The No-Brainer Example
    exampleTitle: "HOW IT WORKS (EXAMPLE)",
    exampleStep1Label: "You invest monthly:",
    exampleStep1Value: "₹5,000 × 11 months",
    exampleTotalPaidLabel: "Total you pay:",
    exampleTotalPaidValue: "₹55,000",
    exampleBonusLabel: "We add (12th Month):",
    exampleBonusValue: "+ ₹5,000 FREE",
    exampleResultLabel: "Total Gold Value You Get:",
    exampleResultValue: "₹60,000",

    benefitsTitle: "KEY BENEFITS",
    benefitsList: [
      "Lock in today's gold rate for the full tenure.",
      "Pay for 11 months, get the 12th month completely FREE.",
      "Zero making charges upon scheme redemption.",
      "Flexible withdrawal options at maturity.",
    ],
  },

  //   schemeInfo: {
  //     headerTitle: "Scheme Information",
  //     aboutTitle: "ABOUT THIS PLAN",
  //     aboutDescription:
  //       "This plan allows you to accumulate gold systematically through fixed monthly installments. At the end of the tenure, you can redeem your accumulated gold weight for 100% pure jewelry or coins with zero extra cost on the final month.",
  //     benefitsTitle: "KEY BENEFITS",
  //     benefitsList: [
  //       "Lock in today's gold rate for the full tenure.",
  //       "Pay for 11 months, get the 12th month completely FREE.",
  //       "Zero making charges upon scheme redemption.",
  //       "Flexible withdrawal options at maturity.",
  //     ],
  //   },

  transaction: {
    headerTitle: "Transaction Receipt",
    detailsTitle: "PAYMENT DETAILS",
    labels: {
      txnId: "Transaction ID",
      mode: "Payment Mode",
      date: "Date & Time",
      goldConverted: "Gold Converted",
    },
  },
};
