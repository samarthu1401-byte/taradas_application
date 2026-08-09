import {
  confirmResetPassword,
  confirmSignIn,
  getCurrentUser,
  resetPassword,
  signIn,
  signOut,
} from "aws-amplify/auth";
import { generateClient } from "aws-amplify/api";
import BiometricService from "./biometricService";

const DEVICE_KEY = "taradas.mpin.device.v1";

type DeviceCredential = { customerId: string; deviceId: string; deviceSecret: string };

const hasWindow = () => typeof window !== "undefined";

function randomSecret() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomId() {
  return crypto.randomUUID();
}

async function getDeviceCredential(): Promise<DeviceCredential | null> {
  if (!hasWindow()) return null;
  const saved = window.localStorage.getItem(DEVICE_KEY);
  return saved ? (JSON.parse(saved) as DeviceCredential) : null;
}

async function saveDeviceCredential(credential: DeviceCredential | null) {
  if (!hasWindow()) return;
  if (credential) {
    window.localStorage.setItem(DEVICE_KEY, JSON.stringify(credential));
  } else {
    window.localStorage.removeItem(DEVICE_KEY);
  }
}

async function beginCustomSignIn(customerId: string, challengeAnswer: string) {
  try {
    await getCurrentUser();
    await signOut();
  } catch {
    // No active Cognito session.
  }

  const started = await signIn({
    username: customerId,
    options: { authFlowType: "CUSTOM_WITHOUT_SRP" },
  });
  if (started.nextStep.signInStep !== "CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE") {
    throw new Error("Secure sign-in is unavailable.");
  }

  const completed = await confirmSignIn({ challengeResponse: challengeAnswer });
  if (!completed.isSignedIn) throw new Error("Authentication failed.");
  return completed;
}

export const authService = {
  async signInUser(customerId: string, password: string) {
    const normalizedCustomerId = customerId.trim().toUpperCase();
    const result = await signIn({
      username: normalizedCustomerId,
      password,
      options: { authFlowType: "USER_PASSWORD_AUTH" },
    });

    return { ...result, username: normalizedCustomerId };
  },

  async completeNewPassword(password: string) {
    return confirmSignIn({ challengeResponse: password });
  },

  async startPasswordReset(customerId: string) {
    return resetPassword({ username: customerId.trim().toUpperCase() });
  },

  async confirmPasswordReset(customerId: string, code: string, password: string) {
    return confirmResetPassword({
      username: customerId.trim().toUpperCase(),
      confirmationCode: code.trim(),
      newPassword: password,
    });
  },

  async hasMpinDevice(customerId?: string) {
    const credential = await getDeviceCredential();
    return Boolean(credential && (!customerId || credential.customerId === customerId.trim().toUpperCase()));
  },

  async getMpinCustomerId() {
    return (await getDeviceCredential())?.customerId || null;
  },

  async clearMpinDevice() {
    await BiometricService.clearCredential();
    await saveDeviceCredential(null);
  },

  async enableBiometric() {
    const credential = await getDeviceCredential();
    if (!credential) throw new Error("Set up MPIN before enabling biometric unlock.");
    const biometricCredential = {
      customerId: credential.customerId,
      deviceId: credential.deviceId,
      biometricSecret: randomSecret(),
    };
    const client = generateClient();
    await client.graphql({
      query: `mutation SetupMyBiometric($deviceId: String!, $biometricSecret: String, $enabled: Boolean!) { setupMyBiometric(deviceId: $deviceId, biometricSecret: $biometricSecret, enabled: $enabled) { success message } }`,
      variables: {
        deviceId: credential.deviceId,
        biometricSecret: biometricCredential.biometricSecret,
        enabled: true,
      },
      authMode: "userPool",
    });
    await BiometricService.saveCredential(biometricCredential);
  },

  async disableBiometric() {
    const credential = await getDeviceCredential();
    if (credential) {
      const client = generateClient();
      try {
        await client.graphql({
          query: `mutation SetupMyBiometric($deviceId: String!, $enabled: Boolean!) { setupMyBiometric(deviceId: $deviceId, enabled: $enabled) { success message } }`,
          variables: { deviceId: credential.deviceId, enabled: false },
          authMode: "userPool",
        });
      } catch {
        // Local biometric credentials must still be removed if the backend is unavailable.
      }
    }
    await BiometricService.clearCredential();
  },

  async setupMpin(customerId: string, mpin: string) {
    if (!/^[0-9]{6}$/.test(mpin)) throw new Error("MPIN must contain exactly 6 digits.");
    const normalizedCustomerId = customerId.trim().toUpperCase();
    const credential: DeviceCredential = {
      customerId: normalizedCustomerId,
      deviceId: randomId(),
      deviceSecret: randomSecret(),
    };
    const client = generateClient();
    await client.graphql({
      query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
      variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
      authMode: "userPool",
    });
    await saveDeviceCredential(credential);
  },

  async updateMpin(customerId: string, mpin: string) {
    if (!/^[0-9]{6}$/.test(mpin)) throw new Error("MPIN must contain exactly 6 digits.");
    const normalizedCustomerId = customerId.trim().toUpperCase();
    const credential = await getDeviceCredential();
    if (!credential || credential.customerId !== normalizedCustomerId) {
      throw new Error("MPIN is not configured on this device.");
    }
    const client = generateClient();
    await client.graphql({
      query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
      variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
      authMode: "userPool",
    });
  },

  async signInWithMpin(mpin: string) {
    const credential = await getDeviceCredential();
    if (!credential) throw new Error("MPIN is not configured on this device.");
    try {
      return await beginCustomSignIn(credential.customerId, `${credential.deviceId}|${credential.deviceSecret}|${mpin}`);
    } catch (cause: any) {
      if (cause?.name === "NotAuthorizedException") {
        throw new Error("Incorrect MPIN or the account is temporarily locked.");
      }
      throw cause;
    }
  },

  async signInWithBiometric() {
    const credential = await BiometricService.getCredential();
    try {
      return await beginCustomSignIn(credential.customerId, `${credential.deviceId}|${credential.biometricSecret}|BIOMETRIC`);
    } catch (cause: any) {
      if (cause?.name === "NotAuthorizedException") {
        throw new Error("Biometric sign-in is unavailable. Use your MPIN.");
      }
      throw cause;
    }
  },
};
