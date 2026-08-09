import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

function base64ToUint8Array(base64Data: string): Uint8Array {
  const clean = base64Data.replace(/^data:image\/\w+;base64,/, "");
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let len = clean.length * 0.75;
  if (clean[clean.length - 1] === "=") len--;
  if (clean[clean.length - 2] === "=") len--;

  const bytes = new Uint8Array(len);
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const e1 = chars.indexOf(clean[i]);
    const e2 = chars.indexOf(clean[i + 1]);
    const e3 = chars.indexOf(clean[i + 2]);
    const e4 = chars.indexOf(clean[i + 3]);

    const b1 = (e1 << 2) | (e2 >> 4);
    const b2 = ((e2 & 15) << 4) | (e3 >> 2);
    const b3 = ((e3 & 3) << 6) | (e4 & 63);

    bytes[p++] = b1;
    if (e3 !== 64 && e3 !== -1) bytes[p++] = b2;
    if (e4 !== 64 && e4 !== -1) bytes[p++] = b3;
  }
  return bytes;
}

export const avatarService = {
  async pickImage(): Promise<string | null> {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please grant access to your photo library to select a profile photo.");
      return null;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (asset.base64) {
        return `data:image/jpeg;base64,${asset.base64}`;
      }
      return asset.uri;
    }
    return null;
  },

  async takePhoto(): Promise<string | null> {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please grant access to your camera to take a profile photo.");
      return null;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (asset.base64) {
        return `data:image/jpeg;base64,${asset.base64}`;
      }
      return asset.uri;
    }
    return null;
  },

  async uploadToS3(uploadUrl: string, imageUri: string): Promise<boolean> {
    try {
      let bodyData: Uint8Array | null = null;

      if (imageUri.startsWith("data:") || !imageUri.includes("://")) {
        bodyData = base64ToUint8Array(imageUri);
      } else {
        // Fallback for file:// URIs: fetch arrayBuffer directly
        const res = await fetch(imageUri);
        const arrayBuf = await res.arrayBuffer();
        bodyData = new Uint8Array(arrayBuf);
      }

      if (!bodyData) return false;

      const res = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "image/jpeg",
        },
        body: bodyData.buffer as any,
      });

      return res.ok || res.status === 200 || res.status === 204;
    } catch (err: any) {
      console.error("S3 Upload Exception:", err);
      return false;
    }
  },
};
