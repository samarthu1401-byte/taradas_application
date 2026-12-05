import "react-native-get-random-values";
import { Amplify } from "aws-amplify";
import { fetchAuthSession, getCurrentUser, signOut } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import { Stack, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, StatusBar, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import awsConfig from "../../aws-exports";
import { CustomerProvider } from "../context/CustomerContext";
import { ThemeProvider, useThemeContext } from "../context/ThemeContext";
import LoginScreen from "../screens/LoginScreen";
import MpinEntryScreen from "../screens/MpinEntryScreen";
import PasswordRecoveryScreen from "../screens/PasswordRecoveryScreen";
import { authService } from "../services/authService";
import BiometricService, { isUserCancelError } from "../services/biometricService";
import NotificationService from "../services/notificationService";
import { globalStyles, THEME } from "../styles/themeStyles";
import { ErrorBoundary } from "../components/ui/ErrorBoundary";

Amplify.configure(awsConfig);

type AuthView = "login" | "reset" | "new-password" | "setup-mpin" | "unlock-mpin" | "app";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ErrorBoundary>
          <LayoutContent />
        </ErrorBoundary>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function LayoutContent() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [customerId, setCustomerId] = useState("");
  const customSignInInProgress = useRef(false);

  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    void NotificationService.addResponseListener((response) => {
      const schemeId = response.notification.request.content.data?.schemeId;
      if (schemeId) router.push({ pathname: "/wallet/scheme-detail", params: { id: String(schemeId) } });
    }).then((value) => { subscription = value; }).catch(() => undefined);
    return () => subscription?.remove();
  }, [router]);


  useEffect(() => {
    const restoreSession = async () => {
      try {
        const user = await getCurrentUser();
        const session = await fetchAuthSession();
        if (!session.tokens?.accessToken) throw new Error("Session expired");
        const username = user.username.trim().toUpperCase();
        setCustomerId(username);
        setAuthenticated(true);
        setAuthView((await authService.hasMpinDevice(username)) ? "unlock-mpin" : "setup-mpin");
      } catch {
        // Do not block the first screen on a remote sign-out when no session exists.
        void signOut({ global: true }).catch(() => undefined);
        const mpinCustomerId = await authService.getMpinCustomerId();
        if (mpinCustomerId) {
          setCustomerId(mpinCustomerId);
          setAuthenticated(true);
          setAuthView("unlock-mpin");
        } else {
          setAuthenticated(false);
          setAuthView("login");
        }
      } finally {
        setBootstrapping(false);
      }
    };
    void restoreSession();
  }, []);

  useEffect(() => Hub.listen("auth", ({ payload }) => {
    if (payload.event !== "signedOut") return;
    if (customSignInInProgress.current) return;
    void authService.getMpinCustomerId().then((mpinCustomerId) => {
      if (mpinCustomerId) {
        setCustomerId(mpinCustomerId);
        setAuthenticated(true);
        setAuthView("unlock-mpin");
      } else {
        setAuthenticated(false);
        setAuthView("login");
        setCustomerId("");
      }
    });
  }), []);



  const { isDark } = useThemeContext();
  const appStatusBar = <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={THEME.colors.background} />;

  if (bootstrapping) {
    return (
      <View style={[globalStyles.rootContainer, { alignItems: "center", justifyContent: "center" }]}>
        {appStatusBar}
        <ActivityIndicator color={THEME.colors.goldPrimary} size="large" />
        <Text style={{ color: THEME.colors.textSecondary, marginTop: 14 }}>Loading Taradas...</Text>
      </View>
    );
  }

  if (!authenticated) {
    if (authView === "reset" || authView === "new-password") {
      return (
        <View style={globalStyles.rootContainer}>
          {appStatusBar}
          <PasswordRecoveryScreen
            mode={authView}
            customerId={customerId}
            onDone={() => {
              if (authView === "new-password") {
                setAuthenticated(true);
                setAuthView("setup-mpin");
              } else {
                setAuthenticated(false);
                setAuthView("login");
                setCustomerId("");
              }
            }}
            onBack={() => setAuthView("login")}
            onResend={authView === "reset" ? async () => {
              await authService.startPasswordReset(customerId);
            } : undefined}
          />
        </View>
      );
    }
    return (
      <View style={globalStyles.rootContainer}>
        {appStatusBar}
        <LoginScreen
          onLogin={(result) => {
            void (async () => {
              if (result.isSignedIn) {
                setCustomerId(result.username);
                setAuthenticated(true);
                setAuthView((await authService.hasMpinDevice(result.username)) ? "app" : "setup-mpin");
              } else if (result.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
                setCustomerId(result.username);
                setAuthView("new-password");
              }
            })();
          }}
          onNavigateSignup={() => undefined}
          onNavigateForgot={async (enteredCustomerId) => {
            await authService.startPasswordReset(enteredCustomerId);
            setCustomerId(enteredCustomerId.trim().toUpperCase());
            setAuthView("reset");
          }}
        />
      </View>
    );
  }

  if (authView === "setup-mpin" || authView === "unlock-mpin") {
    const setup = authView === "setup-mpin";
    return (
      <View style={globalStyles.rootContainer}>
        {appStatusBar}
        <MpinEntryScreen
          title={setup ? "Create MPIN" : "Welcome back"}
          subtitle={setup ? "Set a 6-digit MPIN for secure access on this device." : `Enter your MPIN to unlock ${customerId}.`}
          actionLabel={setup ? "ENABLE MPIN" : "UNLOCK"}
          confirmEntry={setup}
          biometricAllowed={!setup}
          onBiometricSuccess={async () => {
            customSignInInProgress.current = true;
            try {
              await authService.signInWithBiometric();
              setAuthenticated(true);
              setAuthView("app");
            } finally {
              customSignInInProgress.current = false;
            }
          }}
          onSubmit={async (mpin) => {
            if (setup) {
              await authService.setupMpin(customerId, mpin);
              if (await BiometricService.canUse()) {
                Alert.alert("Enable biometric unlock?", "Use Face ID or fingerprint while your secure session is active.", [
                  { text: "Not now", style: "cancel" },
                  { text: "Enable", onPress: () => void authService.enableBiometric().catch((cause: any) => {
                    if (isUserCancelError(cause)) return;
                    Alert.alert("Unable to enable biometrics", cause?.errors?.[0]?.message || cause?.message || "Please try again.");
                  }) },
                ]);
              }
            } else {
              customSignInInProgress.current = true;
              try {
                await authService.signInWithMpin(mpin);
              } finally {
                customSignInInProgress.current = false;
              }
            }
            setAuthenticated(true);
            setAuthView("app");
          }}
          onUsePassword={!setup ? async () => {
            await authService.clearMpinDevice();
            await signOut({ global: true }).catch(() => undefined);
            setAuthenticated(false);
            setAuthView("login");
          } : undefined}
        />
      </View>
    );
  }

  return (
    <CustomerProvider>
      <View style={globalStyles.rootContainer}>
        {appStatusBar}
        <Stack screenOptions={{ headerShown: false, contentStyle: globalStyles.rootContainer, animation: "slide_from_right" }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </CustomerProvider>
  );
}
