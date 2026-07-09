import { CheckCircle2, Delete, Fingerprint } from "lucide-react-native";
import CustomerSchemeService from "../services/customerSchemeService";
import GoldRateService from "../services/goldRateService";
import SchemeService from "../services/schemeService";

import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STRINGS } from "../constants/strings";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";

interface MpinScreenProps {
  onUnlock: () => void;
}

export default function MpinScreen({ onUnlock }: MpinScreenProps) {
  const [pin, setPin] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const insets = useSafeAreaInsets();
  const PIN_LENGTH = 6;

  // Trigger verification when PIN reaches full length
  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      handleVerify(pin);
    }
  }, [pin]);

  const handleVerify = async (inputPin: string) => {
    setLoading(true);
    try {
      // Backend call to verify MPIN
      const result = await authService.manageMPIN("VERIFY", inputPin);

      if (result && result.success) {
        await GoldRateService.loadGoldRates();
        await SchemeService.loadSchemes();
        (await CustomerSchemeService.loadCustomerSchemes(),
          await CustomerSchemeService.loadUser());

        setIsSuccess(true);
        setTimeout(onUnlock, 800);
      } else {
        throw new Error(result?.message || "Verification failed");
      }
    } catch (err) {
      setError(true);
      Vibration.vibrate();
      setTimeout(() => {
        setPin("");
        setError(false);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  const handlePress = (num: string) => {
    if (pin.length < PIN_LENGTH && !isSuccess && !loading) {
      setError(false);
      setPin((prev) => prev + num);
    }
  };

  const handleDelete = () => {
    if (!isSuccess && !loading) {
      setPin((prev) => prev.slice(0, -1));
    }
  };

  const getStatusColor = () => {
    if (error) return THEME.colors.error;
    if (isSuccess) return THEME.colors.success;
    return THEME.colors.goldPrimary;
  };

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < PIN_LENGTH; i++) {
      const isFilled = i < pin.length;
      dots.push(
        <View
          key={i}
          style={[
            globalStyles.pinDot,
            isFilled && globalStyles.pinDotFilled,
            isFilled && { backgroundColor: getStatusColor() },
          ]}
        />,
      );
    }
    return dots;
  };

  return (
    <View
      style={[
        globalStyles.safeArea,
        {
          backgroundColor: THEME.colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View
        style={[
          globalStyles.contentContainer,
          { flex: 1, alignItems: "center", paddingTop: 60 },
        ]}
      >
        <Text style={globalStyles.greetingText}>
          {STRINGS.auth.welcomeBack}
        </Text>
        <Text style={[globalStyles.userNameText, { marginBottom: 12 }]}>
          {STRINGS.home.userName}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            height: 24,
          }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={THEME.colors.goldPrimary} />
          ) : isSuccess ? (
            <CheckCircle2 size={16} color={THEME.colors.success} />
          ) : null}

          <Text
            style={[
              globalStyles.infoText,
              {
                color: error
                  ? THEME.colors.error
                  : isSuccess
                    ? THEME.colors.success
                    : THEME.colors.textDark,
                marginBottom: 0,
              },
            ]}
          >
            {error
              ? STRINGS.auth.invalidMpin
              : isSuccess
                ? STRINGS.auth.loginSuccess
                : STRINGS.auth.enterMpin}
          </Text>
        </View>

        <View style={globalStyles.pinDotContainer}>{renderDots()}</View>

        <View style={globalStyles.keypadContainer}>
          {[
            ["1", "2", "3"],
            ["4", "5", "6"],
            ["7", "8", "9"],
          ].map((row, rowIndex) => (
            <View key={rowIndex} style={globalStyles.keypadRow}>
              {row.map((num) => (
                <TouchableOpacity
                  key={num}
                  style={globalStyles.keypadButton}
                  activeOpacity={0.7}
                  onPress={() => handlePress(num)}
                  disabled={isSuccess || loading}
                >
                  <Text style={globalStyles.keypadButtonText}>{num}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}

          <View style={globalStyles.keypadRow}>
            <TouchableOpacity
              style={[
                globalStyles.keypadButton,
                globalStyles.keypadButtonEmpty,
              ]}
              activeOpacity={0.7}
            >
              <Fingerprint size={28} color={THEME.colors.goldPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={globalStyles.keypadButton}
              activeOpacity={0.7}
              onPress={() => handlePress("0")}
              disabled={isSuccess || loading}
            >
              <Text style={globalStyles.keypadButtonText}>0</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                globalStyles.keypadButton,
                globalStyles.keypadButtonEmpty,
              ]}
              activeOpacity={0.7}
              onPress={handleDelete}
              disabled={isSuccess || loading}
            >
              <Delete size={28} color={THEME.colors.textDark} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.7}>
          <Text
            style={[
              globalStyles.cardLabel,
              { color: THEME.colors.goldPrimary },
            ]}
          >
            {STRINGS.auth.forgotMpin}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
