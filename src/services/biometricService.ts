const BIOMETRIC_ENABLED_KEY = "taradas.biometrics.enabled.v2";
const BIOMETRIC_CREDENTIAL_KEY = "taradas.biometrics.credential.v2";

export type BiometricCredential = {
  customerId: string;
  deviceId: string;
  biometricSecret: string;
};

<<<<<<< HEAD
const hasWindow = () => typeof window !== "undefined";
=======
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
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333

class BiometricService {
  async isHardwareAvailable(): Promise<boolean> {
    return false;
  }

  async isEnrolled(): Promise<boolean> {
    return false;
  }

  async getSupportedTypes(): Promise<string[]> {
    return [];
  }

  async isEnabled(): Promise<boolean> {
<<<<<<< HEAD
    if (!hasWindow()) return false;
    return window.localStorage.getItem(BIOMETRIC_ENABLED_KEY) === "true";
=======
    if (Platform.OS === "web") return false;
    try {
      const saved = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
      return saved === "true" && await this.isHardwareAvailable() && await this.isEnrolled();
    } catch {
      return false;
    }
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
  }

  async canUse(): Promise<boolean> {
    return false;
  }

  async saveCredential(credential: BiometricCredential): Promise<void> {
<<<<<<< HEAD
    if (!hasWindow()) return;
    window.localStorage.setItem(BIOMETRIC_CREDENTIAL_KEY, JSON.stringify(credential));
    window.localStorage.setItem(BIOMETRIC_ENABLED_KEY, "true");
  }

  async getCredential(): Promise<BiometricCredential> {
    if (!hasWindow()) throw new Error("Biometric unlock is not configured. Enable it again from Profile.");
    const saved = window.localStorage.getItem(BIOMETRIC_CREDENTIAL_KEY);
    if (!saved) throw new Error("Biometric unlock is not configured. Enable it again from Profile.");
    return JSON.parse(saved) as BiometricCredential;
=======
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
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
  }

  async clearCredential(): Promise<void> {
    if (!hasWindow()) return;
    window.localStorage.removeItem(BIOMETRIC_CREDENTIAL_KEY);
    window.localStorage.removeItem(BIOMETRIC_ENABLED_KEY);
  }

  async authenticate(): Promise<boolean> {
    return false;
  }
}

export default new BiometricService();
