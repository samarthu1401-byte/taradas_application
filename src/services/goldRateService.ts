import { generateClient } from "aws-amplify/api";
import { getGoldRate } from "../graphql/queries";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface GoldRate {
  _id: string;
  gold24K: number;
  gold22K: number;
  silver: number;
  createdAt: string;
  updatedAt: string;
}

const CACHE_KEY = "taradas.gold_rates.cache";

class GoldRateService {
  private goldRates: GoldRate[] = [];

  async loadGoldRates(): Promise<GoldRate[]> {
    try {
      // Try loading from cache first for immediate UI feedback
      if (this.goldRates.length === 0) {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          this.goldRates = JSON.parse(cached);
        }
      }

      const client = generateClient();
      const response = await client.graphql({
        query: getGoldRate,
        authMode: "userPool",
      }) as { data: { getGoldRate: GoldRate[] } };

      const rates = response.data.getGoldRate || [];

      if (rates.length > 0) {
        this.goldRates = rates;
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(rates));
      }

      return this.goldRates;
    } catch (error) {
      console.error("Failed to fetch gold rates", error);
      // Return cached rates if fetch fails
      return this.goldRates;
    }
  }

  getGoldRates(): GoldRate[] {
    return this.goldRates;
  }

  getTodayRate(): GoldRate | null {
    return this.goldRates.length > 0 ? this.goldRates[0] : null;
  }

  getYesterdayRate(): GoldRate | null {
    return this.goldRates.length > 1 ? this.goldRates[1] : null;
  }

  clear() {
    this.goldRates = [];
    AsyncStorage.removeItem(CACHE_KEY).catch(() => undefined);
  }
}

export default new GoldRateService();
