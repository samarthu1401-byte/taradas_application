import { Amplify } from "aws-amplify";
import { fetchAuthSession, getCurrentUser, signOut } from "aws-amplify/auth";
import { Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AppState, StatusBar, View } from "react-native";
import "react-native-get-random-values";
import awsConfig from "../../aws-exports";

// 3. Initialize it immediately
Amplify.configure(awsConfig);

import CreateMpinScreen from "../screens/CreateMpinScreen";
import LoginScreen from "../screens/LoginScreen";
import MpinScreen from "../screens/MpinScreen";

import { Hub } from "aws-amplify/utils";
import React from "react";
import OtpScreen from "../screens/OtpScreen";
import PasswordScreen from "../screens/PasswordScreen"; // Import your new screens
import SignupScreen from "../screens/SignupScreen";
import WelcomeScreen from "../screens/WelcomeScreen";
import { globalStyles, THEME } from "../styles/themeStyles";
// 2. Import your config file

type AuthState =
  | "welcome"
  | "login"
  | "signup"
  | "forgot_password"
  | "otp"
  | "reset_password"
  | "mpin"
  | "create_mpin" // Add this
  | "unlocked";

export default function RootLayout() {
  const [authState, setAuthState] = useState<AuthState>("welcome");
  const appState = useRef(AppState.currentState);
  const [signupStep, setSignupStep] = useState(1); // 1: Form, 2: Password, 3: OTP
  const [registrationData, setRegistrationData] = useState<any>({});
  const checkUserSession = async () => {
    try {
      // Check if we have a user AND if the session is valid
      console.log(await getCurrentUser());
      await fetchAuthSession(); // This will force a refresh/validation check

      setAuthState("mpin");
    } catch (err) {
      // If fetchAuthSession fails, it means the token is invalid or user is gone
      await signOut({ global: true }); // Clear the bad local cache
    } finally {
    }
  };
  useEffect(() => {
    checkUserSession();
  }, []);
  useEffect(() => {
    const hubListener = Hub.listen("auth", (data) => {
      if (data.payload.event === "signedOut") {
        setAuthState("welcome");
      }
    });
    return () => hubListener(); // Cleanup
  }, []);
  const handleBack = () => {
    setSignupStep((prev) => Math.max(prev - 1, 1));
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/active/) &&
        (nextAppState === "background" || nextAppState === "inactive")
      ) {
        if (authState === "unlocked") {
          setAuthState("mpin");
        }
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  }, [authState]);

  // ==========================================
  // THE AUTHENTICATION WALL
  // ==========================================

  if (authState === "welcome") {
    return (
      <View style={globalStyles.rootContainer}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={THEME.colors.background}
        />
        <WelcomeScreen
          onGetStarted={() => setAuthState("signup")}
          // onGetStarted={() => setAuthState("create_mpin")}
          onSignIn={() => setAuthState("login")}
        />
      </View>
    );
  }

  if (authState === "login") {
    return (
      <View style={globalStyles.rootContainer}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={THEME.colors.background}
        />
        <LoginScreen
          onLogin={() => setAuthState("mpin")}
          onNavigateSignup={() => setAuthState("signup")}
          onNavigateForgot={() => setAuthState("forgot_password")}
        />
      </View>
    );
  }
  if (authState === "signup") {
    return (
      <View style={globalStyles.rootContainer}>
        {signupStep === 1 && (
          <SignupScreen
            onNavigateLogin={() => setAuthState("login")}
            onNext={(data) => {
              setRegistrationData(data);
              setSignupStep(2);
            }}
          />
        )}
        {signupStep === 2 && (
          <PasswordScreen
            email={registrationData.email}
            onRegisterSuccess={() => setSignupStep(3)}
            onBack={handleBack}
          />
        )}
        {signupStep === 3 && (
          <OtpScreen
            fullData={registrationData}
            onVerify={() => setSignupStep(4)}
            onBack={handleBack}
          />
        )}
        {signupStep === 4 && (
          <CreateMpinScreen
            onSuccess={async () => {
              // Implement your hashing/encryption + API save here
              // await saveMpinToVault(mpin);
              setAuthState("mpin");
            }}
          />
        )}
      </View>
    );
  }
  // if (authState === "create_mpin") {
  //   return (
  //     <View style={globalStyles.rootContainer}>
  //       <StatusBar
  //         barStyle="light-content"
  //         backgroundColor={THEME.colors.background}
  //       />
  //       <CreateMpinScreen
  //         onSuccess={async () => {
  //           // Implement your hashing/encryption + API save here
  //           // await saveMpinToVault(mpin);
  //           setAuthState("unlocked");
  //         }}
  //       />
  //     </View>
  //   );
  // }

  // 3. Keep existing "mpin" block for returning users
  if (authState === "mpin") {
    return (
      <View style={globalStyles.rootContainer}>
        <StatusBar
          barStyle="light-content"
          backgroundColor={THEME.colors.background}
        />
        <MpinScreen onUnlock={() => setAuthState("unlocked")} />
      </View>
    );
  }

  // ==========================================
  // THE SECURE APPLICATION (Fully Unlocked)
  // ==========================================

  return (
    <View style={globalStyles.rootContainer}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={THEME.colors.background}
      />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: globalStyles.rootContainer,
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </View>
  );
}
