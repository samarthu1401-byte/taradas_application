const BIOMETRIC_ENABLED_KEY = "taradas.biometrics.enabled.v2";
const BIOMETRIC_CREDENTIAL_KEY = "taradas.biometrics.credential.v2";

export type BiometricCredential = {
  customerId: string;
  deviceId: string;
  biometricSecret: string;
};

const hasWindow = () => typeof window !== "undefined";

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
    if (!hasWindow()) return false;
    return window.localStorage.getItem(BIOMETRIC_ENABLED_KEY) === "true";
  }

  async canUse(): Promise<boolean> {
    return false;
  }

  async saveCredential(credential: BiometricCredential): Promise<void> {
    if (!hasWindow()) return;
    window.localStorage.setItem(BIOMETRIC_CREDENTIAL_KEY, JSON.stringify(credential));
    window.localStorage.setItem(BIOMETRIC_ENABLED_KEY, "true");
  }

  async getCredential(): Promise<BiometricCredential> {
    if (!hasWindow()) throw new Error("Biometric unlock is not configured. Enable it again from Profile.");
    const saved = window.localStorage.getItem(BIOMETRIC_CREDENTIAL_KEY);
    if (!saved) throw new Error("Biometric unlock is not configured. Enable it again from Profile.");
    return JSON.parse(saved) as BiometricCredential;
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
