import { generateClient } from "aws-amplify/api";
import { getGoldRate } from "../graphql/queries";

class GoldRateService {
  constructor() {
    this.goldRates = [];
  }

  async loadGoldRates() {
    try {
      const client = generateClient();

      const response = await client.graphql({
        query: getGoldRate,
        authMode: "userPool",
      });

      this.goldRates = response.data.getGoldRate || [];

      return this.goldRates;
    } catch (error) {
      console.error("Failed to fetch gold rates", error);
      throw error;
    }
  }

  getGoldRates() {
    return this.goldRates;
  }

  getTodayRate() {
    return this.goldRates.length > 0 ? this.goldRates[0] : null;
  }

  getYesterdayRate() {
    return this.goldRates.length > 1 ? this.goldRates[1] : null;
  }

  clear() {
    this.goldRates = [];
  }
}

export default new GoldRateService();
