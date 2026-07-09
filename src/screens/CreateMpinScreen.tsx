import { Delete, Fingerprint } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";

interface CreateMpinScreenProps {
  onSuccess: () => void;
}

export default function CreateMpinScreen({ onSuccess }: CreateMpinScreenProps) {
  const [pin, setPin] = useState<string>("");
  const [firstPin, setFirstPin] = useState<string>("");
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const insets = useSafeAreaInsets();
  const PIN_LENGTH = 6;

  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      if (!isConfirming) {
        setFirstPin(pin);
        setTimeout(() => {
          setPin("");
          setIsConfirming(true);
        }, 300);
      } else {
        if (pin === firstPin) {
          handleSaveMpin(pin);
        } else {
          setError(true);
          Vibration.vibrate();
          setTimeout(() => {
            setPin("");
            setError(false);
          }, 500);
        }
      }
    }
  }, [pin]);

  const handleSaveMpin = async (mpin: string) => {
    setLoading(true);
    try {
      const result = await authService.manageMPIN("UPDATE", mpin);
      if (result?.success) {
        onSuccess();
      } else {
        throw new Error(result?.message || "Failed to save MPIN");
      }
    } catch (err) {
      console.error("MPIN Save Error:", err);
      setError(true);
      setPin("");
      setIsConfirming(false);
    } finally {
      setLoading(false);
    }
  };

  const handlePress = (num: string) => {
    if (pin.length < PIN_LENGTH && !loading) {
      setError(false);
      setPin((prev) => prev + num);
    }
  };

  const handleDelete = () => {
    if (!loading) setPin((prev) => prev.slice(0, -1));
  };

  return (
    <View
      style={[
        globalStyles.safeArea,
        { backgroundColor: THEME.colors.background, paddingTop: insets.top },
      ]}
    >
      <View
        style={[
          globalStyles.contentContainer,
          { flex: 1, alignItems: "center", paddingTop: 60 },
        ]}
      >
        <Text style={globalStyles.greetingText}>
          {isConfirming ? "Confirm your MPIN" : "Create your MPIN"}
        </Text>
        <Text
          style={[
            globalStyles.cardLabel,
            {
              marginBottom: isConfirming ? 10 : 20,
              textAlign: "center",
            },
          ]}
        >
          {isConfirming
            ? "Confirm the 6-digit MPIN you just created."
            : "Create a secure 6-digit MPIN for quick login."}
        </Text>
        {isConfirming && !loading && (
          <TouchableOpacity
            style={{
              marginBottom: 20,
              borderWidth: 1,
              borderColor: THEME.colors.goldPrimary,
              borderRadius: 12,
              paddingVertical: 12,
              paddingHorizontal: 20,
              alignItems: "center",
              alignSelf: "center",
            }}
            onPress={() => {
              setFirstPin("");
              setPin("");
              setIsConfirming(false);
              setError(false);
            }}
          >
            <Text
              style={{
                color: THEME.colors.goldPrimary,
                fontWeight: "700",
                fontSize: 15,
              }}
            >
              Reset MPIN
            </Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 24, marginBottom: 10 }}>
          {loading ? (
            <ActivityIndicator color={THEME.colors.goldPrimary} />
          ) : (
            <Text
              style={{
                color: error ? THEME.colors.error : THEME.colors.goldPrimary,
              }}
            >
              {error ? "MPINs do not match. Try again." : ""}
            </Text>
          )}
        </View>
        {!isConfirming && (
          <Text
            style={{
              color: THEME.colors.goldPrimary,
              fontSize: 30,
              fontWeight: "700",
              letterSpacing: 16,
              marginBottom: 16,
              minHeight: 40,
            }}
          >
            {pin}
          </Text>
        )}

        <View style={globalStyles.pinDotContainer}>
          {[...Array(PIN_LENGTH)].map((_, i) => (
            <View
              key={i}
              style={[
                globalStyles.pinDot,
                i < pin.length && {
                  backgroundColor: error
                    ? THEME.colors.error
                    : THEME.colors.goldPrimary,
                },
              ]}
            />
          ))}
        </View>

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
                  disabled={loading}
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
              disabled={loading}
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
              disabled={loading}
            >
              <Delete size={28} color={THEME.colors.textDark} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}
