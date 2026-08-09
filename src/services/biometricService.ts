import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const BIOMETRIC_ENABLED_KEY = "taradas.biometrics.enabled.v2";
const BIOMETRIC_CREDENTIAL_KEY = "taradas.biometrics.credential.v2";

export type BiometricCredential = {
  customerId: string;
  deviceId: string;
  biometricSecret: string;
};

export function isUserCancelError(error: any): boolean {
  if (!error) return false;
  if (error.isCanceled) return true;
  const msg = (error.message || String(error)).toLowerCase();
  return (
    msg.includes("canceled") ||
    msg.includes("cancelled") ||
    msg.includes("user canceled") ||
    msg.includes("authentication cancelled") ||
    msg.includes("user_cancel")
  );
}

class BiometricService {
  async isHardwareAvailable(): Promise<boolean> {
    return await LocalAuthentication.hasHardwareAsync();
  }

  async isEnrolled(): Promise<boolean> {
    return await LocalAuthentication.isEnrolledAsync();
  }

  async getSupportedTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
    return await LocalAuthentication.supportedAuthenticationTypesAsync();
  }

  async isEnabled(): Promise<boolean> {
    if (Platform.OS === "web") return false;
    try {
      const saved = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
      return saved === "true" && await this.isHardwareAvailable() && await this.isEnrolled();
    } catch {
      return false;
    }
  }

  async canUse(): Promise<boolean> {
    if (Platform.OS === "web") return false;
    return await this.isHardwareAvailable() && await this.isEnrolled();
  }

  async saveCredential(credential: BiometricCredential): Promise<void> {
    try {
      await SecureStore.setItemAsync(BIOMETRIC_CREDENTIAL_KEY, JSON.stringify(credential), {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
      await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, "true");
    } catch (cause: any) {
      if (isUserCancelError(cause)) {
        const cancelErr = new Error("CANCELED");
        (cancelErr as any).isCanceled = true;
        throw cancelErr;
      }
      throw cause;
    }
  }

  async getCredential(): Promise<BiometricCredential> {
    try {
      const saved = await SecureStore.getItemAsync(BIOMETRIC_CREDENTIAL_KEY, {
        requireAuthentication: true,
        authenticationPrompt: "Unlock Taradas",
      });
      if (!saved) throw new Error("Biometric unlock is not configured. Enable it again from Profile.");
      return JSON.parse(saved) as BiometricCredential;
    } catch (cause: any) {
      if (isUserCancelError(cause)) {
        const cancelErr = new Error("CANCELED");
        (cancelErr as any).isCanceled = true;
        throw cancelErr;
      }
      throw cause;
    }
  }

  async clearCredential(): Promise<void> {
    await SecureStore.deleteItemAsync(BIOMETRIC_CREDENTIAL_KEY).catch(() => undefined);
    await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY).catch(() => undefined);
  }

  async authenticate(): Promise<boolean> {
    if (Platform.OS === "web") return false;

    const hasHardware = await this.isHardwareAvailable();
    const isEnrolled = await this.isEnrolled();

    if (!hasHardware || !isEnrolled) return false;

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Authenticate to unlock Taradas",
      fallbackLabel: "Use Passcode",
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
    });

    return result.success;
  }
}

export default new BiometricService();
