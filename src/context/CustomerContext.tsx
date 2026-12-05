import { generateClient } from "aws-amplify/api";
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { getAvatarUploadUrl, getMyCustomer } from "../graphql/queries";
import { updateMyCustomer } from "../graphql/mutations";
import CustomerSchemeService from "../services/customerSchemeService";
import GoldRateService from "../services/goldRateService";
import SchemeService from "../services/schemeService";
import NotificationService from "../services/notificationService";
import { avatarService } from "../services/avatarService";
import { devS3ObjectUrl } from "../config/environment";

export type CustomerProfile = {
  userId: string;
  customerId: string;
  name: string;
  email: string;
  phoneNumber: string;
  address?: string | null;
  city?: string | null;
  pincode?: string | null;
  pancardNo?: string | null;
  avatarUrl?: string | null;
};

type CustomerContextValue = {
  customer: CustomerProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  updateAvatar: (url: string | null) => Promise<void>;
};

const CustomerContext = createContext<CustomerContextValue | undefined>(undefined);

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const client = generateClient();
      const response = await client.graphql({ query: getMyCustomer, authMode: "userPool" });
      const profile = (response as any).data.getMyCustomer as CustomerProfile;
      CustomerSchemeService.setCustomer(profile);
      await Promise.all([
        SchemeService.loadSchemes(),
        CustomerSchemeService.loadCustomerSchemes(),
      ]);
      await GoldRateService.loadGoldRates().catch(() => []);
      await CustomerSchemeService.loadUser();
      await NotificationService.sync(CustomerSchemeService.getCustomerSchemes()).catch(() => undefined);
      setCustomer(profile);
    } catch (cause: any) {
      CustomerSchemeService.clear();
      setCustomer(null);
      setError(cause?.errors?.[0]?.message || cause?.message || "Unable to load your account.");
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAvatar = useCallback(async (uri: string | null) => {
    if (!customer) return;
    try {
      const client = generateClient();
      let targetAvatarUrl: string | null = null;

      if (uri) {
        // 1. Fetch pre-signed S3 upload URL from Lambda
        const presignedResponse = await client.graphql({
          query: getAvatarUploadUrl,
          authMode: "userPool",
        });
        const uploadUrl = (presignedResponse as any).data.getAvatarUploadUrl;

        // 2. Upload image binary directly to S3
        const uploadOk = await avatarService.uploadToS3(uploadUrl, uri);
        if (!uploadOk) {
          throw new Error("Failed to upload profile photo to cloud storage.");
        }

        // 3. Construct permanent public S3 URL (with timestamp for cache busting)
        targetAvatarUrl = `${devS3ObjectUrl(`avatars/${customer.customerId}.jpg`)}?t=${Date.now()}`;
      }

      // 4. Save public S3 URL in MongoDB database via AppSync mutation
      const result = await client.graphql({
        query: updateMyCustomer,
        variables: {
          input: {
            name: customer.name,
            address: customer.address || "",
            city: customer.city || "",
            pincode: customer.pincode || "",
            avatarUrl: targetAvatarUrl,
          },
        },
        authMode: "userPool",
      });
      const updated = (result as any).data.updateMyCustomer as CustomerProfile;
      setCustomer((prev) => (prev ? { ...prev, avatarUrl: updated.avatarUrl || targetAvatarUrl } : null));
    } catch (cause: any) {
      const msg = cause?.errors?.[0]?.message || cause?.message || "Unable to save profile photo.";
      Alert.alert("Photo Update Failed", msg);
    }
  }, [customer]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ customer, loading, error, refresh, updateAvatar }), [customer, error, loading, refresh, updateAvatar]);
  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomerContext() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomerContext must be used inside CustomerProvider");
  return context;
}
