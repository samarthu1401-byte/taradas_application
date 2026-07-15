import { generateClient } from "aws-amplify/api";
import { applyReferralCode } from "../graphql/mutations";
import { getReferralStatus } from "../graphql/queries";

export type ReferralEntry = {
  referral_code: string;
  referrer_user_id: string;
  referred_user_id: string;
  payment_transaction_id?: string | null;
  points_awarded: number;
  status: string;
  awarded_at?: string | null;
};

export type ReferralStatus = {
  user_id: string;
  referral_code: string;
  wallet_points: number;
  referral_history: ReferralEntry[];
};

export const referralService = {
  async getStatus(): Promise<ReferralStatus> {
    const client = generateClient();
    const response = await client.graphql({ query: getReferralStatus, authMode: "userPool" }) as any;
    const status = response.data.getReferralStatus;
    return { ...status, wallet_points: Number(status?.wallet_points || 0), referral_history: status?.referral_history || [] };
  },

  async apply(code: string): Promise<ReferralEntry> {
    const client = generateClient();
    const response = await client.graphql({ query: applyReferralCode, variables: { input: { referralCode: code.trim().toUpperCase() } }, authMode: "userPool" }) as any;
    return response.data.applyReferralCode;
  },
};
