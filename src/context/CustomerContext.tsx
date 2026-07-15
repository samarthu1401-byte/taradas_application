import { generateClient } from "aws-amplify/api";
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMyCustomer } from "../graphql/queries";
import CustomerSchemeService from "../services/customerSchemeService";
import GoldRateService from "../services/goldRateService";
import SchemeService from "../services/schemeService";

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
};

type CustomerContextValue = {
  customer: CustomerProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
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
      setCustomer(profile);
    } catch (cause: any) {
      CustomerSchemeService.clear();
      setCustomer(null);
      setError(cause?.errors?.[0]?.message || cause?.message || "Unable to load your account.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ customer, loading, error, refresh }), [customer, error, loading, refresh]);
  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomerContext() {
  const context = useContext(CustomerContext);
  if (!context) throw new Error("useCustomerContext must be used inside CustomerProvider");
  return context;
}
