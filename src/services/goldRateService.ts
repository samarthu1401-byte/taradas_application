import { generateClient } from "aws-amplify/api";
import { getGoldRate } from "../graphql/queries";

export interface GoldRate {
  authority: string;
  currency: string;
  date: string;
  gold18K: number;
  gold22K: number;
  gold24K: number;
  sourceTimestamp: string;
  unit: string;
}

class GoldRateService {
  private goldRates: GoldRate[] = [];

  async loadGoldRates(): Promise<GoldRate[]> {
    const client = generateClient();
    const response = await client.graphql({ query: getGoldRate, authMode: "userPool" }) as { data: { getGoldRate?: GoldRate[] } };
    this.goldRates = response.data.getGoldRate || [];
    return this.goldRates;
  }

  getGoldRates() { return this.goldRates; }
  getTodayRate() { return this.goldRates[0] || null; }
  getYesterdayRate() { return this.goldRates[1] || null; }
  clear() { this.goldRates = []; }
}

export default new GoldRateService();
