import {
  confirmResetPassword,
  confirmSignIn,
  getCurrentUser,
  resetPassword,
  signIn,
  signOut,
} from "aws-amplify/auth";
import { generateClient } from "aws-amplify/api";
<<<<<<< HEAD
import BiometricService from "./biometricService";
=======
import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";
import { Platform } from "react-native";
import BiometricService, { isUserCancelError } from "./biometricService";
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333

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
<<<<<<< HEAD
  if (!hasWindow()) return null;
  const saved = window.localStorage.getItem(DEVICE_KEY);
  return saved ? (JSON.parse(saved) as DeviceCredential) : null;
=======
  try {
    if (Platform.OS === "web") return webDeviceCredential;
    const saved = await SecureStore.getItemAsync(DEVICE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
}

async function saveDeviceCredential(credential: DeviceCredential | null) {
  if (!hasWindow()) return;
  if (credential) {
<<<<<<< HEAD
    window.localStorage.setItem(DEVICE_KEY, JSON.stringify(credential));
  } else {
    window.localStorage.removeItem(DEVICE_KEY);
  }
}

=======
    await SecureStore.setItemAsync(DEVICE_KEY, JSON.stringify(credential));
  } else {
    await SecureStore.deleteItemAsync(DEVICE_KEY).catch(() => undefined);
  }
}

const randomSecret = () => Crypto.getRandomValues(new Uint8Array(32)).reduce((value, byte) => value + byte.toString(16).padStart(2, "0"), "");
const deviceMetadata = () => ({
  deviceName: Device.deviceName || Device.modelName || `${Platform.OS === "ios" ? "Apple" : "Android"} device`,
  platform: [Device.osName || Platform.OS, Device.osVersion].filter(Boolean).join(" "),
  appVersion: Constants.expoConfig?.version || "",
});

>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
async function beginCustomSignIn(customerId: string, challengeAnswer: string) {
  try {
    await signOut({ global: false }).catch(() => undefined);
  } catch {
    // Session cleanup
  }
<<<<<<< HEAD

  const started = await signIn({
    username: customerId,
    options: { authFlowType: "CUSTOM_WITHOUT_SRP" },
  });
  if (started.nextStep.signInStep !== "CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE") {
    throw new Error("Secure sign-in is unavailable.");
  }

=======
  const started = await signIn({ username: customerId, options: { authFlowType: "CUSTOM_WITHOUT_SRP" } });
  if (started.isSignedIn) return started;
  if (started.nextStep.signInStep !== "CONFIRM_SIGN_IN_WITH_CUSTOM_CHALLENGE") {
    throw new Error(started.nextStep.signInStep || "Secure sign-in is unavailable.");
  }
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
  const completed = await confirmSignIn({ challengeResponse: challengeAnswer });
  if (!completed.isSignedIn) throw new Error("Authentication failed.");
  return completed;
}

export const authService = {
  async getDevices() {
    const credential = await getDeviceCredential();
    if (!credential) return [];
    const client = generateClient();
    const metadata = deviceMetadata();
    const response = await client.graphql({ query: `query GetMyDevices($currentDeviceId: String!, $deviceName: String, $platform: String, $appVersion: String) { getMyDevices(currentDeviceId: $currentDeviceId, deviceName: $deviceName, platform: $platform, appVersion: $appVersion) { deviceId deviceName platform appVersion current biometricEnabled failedAttempts lockedUntil createdAt lastActiveAt } }`, variables: { currentDeviceId: credential.deviceId, ...metadata }, authMode: "userPool" }) as any;
    return response.data.getMyDevices || [];
  },

  async revokeDevice(deviceId: string) {
    const credential = await getDeviceCredential();
    if (!credential) throw new Error("This device is not registered for secure access.");
    if (deviceId === credential.deviceId) throw new Error("You cannot revoke the device currently in use.");
    const client = generateClient();
    const response = await client.graphql({ query: `mutation RevokeMyDevice($deviceId: String!, $currentDeviceId: String!) { revokeMyDevice(deviceId: $deviceId, currentDeviceId: $currentDeviceId) { success message } }`, variables: { deviceId, currentDeviceId: credential.deviceId }, authMode: "userPool" }) as any;
    return response.data.revokeMyDevice;
  },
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
<<<<<<< HEAD
    const biometricCredential = {
      customerId: credential.customerId,
      deviceId: credential.deviceId,
      biometricSecret: randomSecret(),
    };
=======
    if (!(await BiometricService.canUse())) throw new Error("Add a fingerprint or Face ID in your phone settings first.");
    if (!(await BiometricService.authenticate())) {
      const cancelErr = new Error("CANCELED");
      (cancelErr as any).isCanceled = true;
      throw cancelErr;
    }
    const biometricCredential = { customerId: credential.customerId, deviceId: credential.deviceId, biometricSecret: randomSecret() };
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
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
<<<<<<< HEAD
    await client.graphql({
      query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
      variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
      authMode: "userPool",
    });
    await saveDeviceCredential(credential);
=======
    try {
      const response = await client.graphql({
        query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
        variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
        authMode: "userPool"
      }) as any;
      if (response?.data?.setupMyMpin?.success === false) {
        throw new Error(response.data.setupMyMpin.message || "Unable to set up MPIN.");
      }
      await saveDeviceCredential(credential);
    } catch (cause: any) {
      const msg = cause?.errors?.[0]?.message || cause?.message || "Unable to set up MPIN.";
      throw new Error(msg);
    }
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
  },

  async updateMpin(customerId: string, mpin: string) {
    if (!/^[0-9]{6}$/.test(mpin)) throw new Error("MPIN must contain exactly 6 digits.");
    const normalizedCustomerId = customerId.trim().toUpperCase();
    const credential = await getDeviceCredential();
    if (!credential || credential.customerId !== normalizedCustomerId) {
      throw new Error("MPIN is not configured on this device.");
    }
    const client = generateClient();
<<<<<<< HEAD
    await client.graphql({
      query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
      variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
      authMode: "userPool",
    });
=======
    try {
      const response = await client.graphql({
        query: `mutation SetupMyMpin($deviceId: String!, $deviceSecret: String!, $mpin: String!) { setupMyMpin(deviceId: $deviceId, deviceSecret: $deviceSecret, mpin: $mpin) { success message } }`,
        variables: { deviceId: credential.deviceId, deviceSecret: credential.deviceSecret, mpin },
        authMode: "userPool"
      }) as any;
      if (response?.data?.setupMyMpin?.success === false) {
        throw new Error(response.data.setupMyMpin.message || "Unable to update MPIN.");
      }
    } catch (cause: any) {
      const msg = cause?.errors?.[0]?.message || cause?.message || "Unable to update MPIN.";
      throw new Error(msg);
    }
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
  },

  async signInWithMpin(mpin: string) {
    const credential = await getDeviceCredential();
    if (!credential) throw new Error("MPIN is not configured on this device.");
    try {
      return await beginCustomSignIn(credential.customerId, `${credential.deviceId}|${credential.deviceSecret}|${mpin}`);
    } catch (cause: any) {
<<<<<<< HEAD
      if (cause?.name === "NotAuthorizedException") {
        throw new Error("Incorrect MPIN or the account is temporarily locked.");
      }
      throw cause;
=======
      const msg = cause?.errors?.[0]?.message || cause?.message;
      if (cause?.name === "NotAuthorizedException" || msg?.includes("Incorrect")) {
        throw new Error("Incorrect MPIN or the account is temporarily locked.");
      }
      throw new Error(msg || "MPIN verification failed.");
>>>>>>> bafeb591a20dd6d4cd55183dfe284afd1b58c333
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
