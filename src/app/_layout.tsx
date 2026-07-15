import { Amplify } from "aws-amplify";
import { fetchAuthSession, getCurrentUser, signOut } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import { Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import { StatusBar, View } from "react-native";
import "react-native-get-random-values";
import awsConfig from "../../aws-exports";
import AppSplashScreen from "../components/AppSplashScreen";
import { CustomerProvider } from "../context/CustomerContext";
import LoginScreen from "../screens/LoginScreen";
import MpinEntryScreen from "../screens/MpinEntryScreen";
import PasswordRecoveryScreen from "../screens/PasswordRecoveryScreen";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";

Amplify.configure(awsConfig);

type AuthView = "login" | "reset" | "new-password" | "setup-mpin" | "unlock-mpin" | "app";

export default function RootLayout() {
  const [authenticated, setAuthenticated] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [customerId, setCustomerId] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const user = await getCurrentUser();
        await fetchAuthSession();
        const username = user.username.trim().toUpperCase();
        setCustomerId(username);
        setAuthenticated(true);
        setAuthView((await authService.hasMpinDevice(username)) ? "unlock-mpin" : "setup-mpin");
      } catch {
        await signOut({ global: true }).catch(() => undefined);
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

  if (showSplash) return <AppSplashScreen />;

  if (bootstrapping) {
    return <View style={globalStyles.rootContainer}><StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} /></View>;
  }

  if (!authenticated) {
    if (authView === "reset" || authView === "new-password") {
      return (
        <View style={globalStyles.rootContainer}>
          <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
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
        <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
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
        <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
        <MpinEntryScreen
          title={setup ? "Create MPIN" : "Welcome back"}
          subtitle={setup ? "Set a 6-digit MPIN for secure access on this device." : `Enter your MPIN to unlock ${customerId}.`}
          actionLabel={setup ? "ENABLE MPIN" : "UNLOCK"}
          confirmEntry={setup}
          onSubmit={async (mpin) => {
            if (setup) await authService.setupMpin(customerId, mpin);
            else await authService.signInWithMpin(mpin);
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
        <StatusBar barStyle="light-content" backgroundColor={THEME.colors.background} />
        <Stack screenOptions={{ headerShown: false, contentStyle: globalStyles.rootContainer, animation: "slide_from_right" }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </CustomerProvider>
  );
}
