import { generateClient } from "aws-amplify/api";
import { getCurrentUser } from "aws-amplify/auth";

import { createGoldPayment, enrollScheme } from "../graphql/mutations";
import {
  getAllTransactions,
  getCustomerSchemes,
  getSchemeTransactions,
  getTop10Transactions,
  getUser,
} from "../graphql/queries";
import SchemeService from "./schemeService";

class CustomerSchemeService {
  constructor() {
    this.customerSchemes = [];
    this.topTransactions = [];
    this.allTransactions = [];
    this.schemeTransactions = {}; // <-- Missing
    this.user = null;
  }
  mapTransactionsWithSchemeName(transactions) {
    const customerSchemeMap = new Map(
      this.customerSchemes.map((scheme) => [scheme._id, scheme]),
    );

    const schemeMap = new Map(
      SchemeService.getSchemes().map((scheme) => [scheme._id, scheme]),
    );

    return transactions.map((transaction) => {
      const customerScheme = customerSchemeMap.get(
        transaction.customer_scheme_id,
      );

      const scheme = customerScheme
        ? schemeMap.get(customerScheme.scheme_id)
        : null;

      return {
        ...transaction,
        scheme_name: scheme?.scheme_name ?? "Unknown Scheme",
        scheme_type: scheme?.scheme_type,
        installment_amount: customerScheme?.installment_amount,
        total_installments: customerScheme?.total_installments,
        gold_carat: customerScheme?.gold_carat,
      };
    });
  }
  getUser() {
    return this.user;
  }
  async loadUser() {
    try {
      const client = generateClient();

      const cognitoUser = await getCurrentUser();

      // Ensure schemes are loaded
      // if (this.customerSchemes.length === 0) {
      //   await this.loadCustomerSchemes();
      // }

      const response = await client.graphql({
        query: getUser,
        variables: {
          userId: cognitoUser.userId,
        },
      });

      const user = response.data.getUser;

      const activeSchemes = this.customerSchemes.filter(
        (scheme) => scheme.status === "ACTIVE",
      );

      const inactiveSchemes = this.customerSchemes.filter(
        (scheme) => scheme.status !== "ACTIVE",
      );

      const calculateStats = (schemes) => ({
        plans: schemes.length,
        goldAccumulated: schemes.reduce(
          (sum, scheme) => sum + (scheme.total_gold_grams ?? 0),
          0,
        ),
        totalInvested: schemes.reduce(
          (sum, scheme) => sum + (scheme.total_paid_amount ?? 0),
          0,
        ),
      });

      const activeStats = calculateStats(activeSchemes);
      const inactiveStats = calculateStats(inactiveSchemes);

      this.user = {
        ...user,

        statistics: {
          active: activeStats,
          inactive: inactiveStats,

          overall: {
            plans: activeStats.plans + inactiveStats.plans,
            goldAccumulated:
              activeStats.goldAccumulated + inactiveStats.goldAccumulated,
            totalInvested:
              activeStats.totalInvested + inactiveStats.totalInvested,
          },
        },
      };

      return this.user;
    } catch (error) {
      console.error("Failed to fetch user", error);
      throw error;
    }
  }
  async loadTop10Transactions() {
    try {
      const client = generateClient();
      const user = await getCurrentUser();

      const response = await client.graphql({
        query: getTop10Transactions,
        variables: {
          customerId: user.userId,
        },
      });

      const transactions = response.data.getTop10Transactions || [];

      this.topTransactions = this.mapTransactionsWithSchemeName(transactions);

      return this.topTransactions;
    } catch (error) {
      console.error("Failed to fetch top transactions", error);
      throw error;
    }
  }
  async loadAllTransactions() {
    try {
      const client = generateClient();
      const user = await getCurrentUser();

      const response = await client.graphql({
        query: getAllTransactions,
        variables: {
          customerId: user.userId,
        },
      });

      const transactions = response.data.getAllTransactions || [];

      this.allTransactions = this.mapTransactionsWithSchemeName(transactions);

      return this.allTransactions;
    } catch (error) {
      console.error("Failed to fetch all transactions", error);
      throw error;
    }
  }
  async loadSchemeTransactions(customerSchemeId) {
    try {
      const client = generateClient();

      const response = await client.graphql({
        query: getSchemeTransactions,
        variables: {
          customerSchemeId,
        },
      });

      const transactions = response.data.getSchemeTransactions || [];

      this.schemeTransactions[customerSchemeId] =
        this.mapTransactionsWithSchemeName(transactions);

      return this.schemeTransactions[customerSchemeId];
    } catch (error) {
      console.error("Failed to fetch scheme transactions", error);
      throw error;
    }
  }
  async enrollScheme(schemeId, goldCarat, installmentAmount) {
    try {
      const client = generateClient();

      const user = await getCurrentUser();

      const scheme = SchemeService.getSchemes().find((s) => s._id === schemeId);

      if (!scheme) {
        throw new Error("Scheme not found");
      }

      const response = await client.graphql({
        query: enrollScheme,
        variables: {
          input: {
            customer_id: user.userId,
            scheme_id: schemeId,
            scheme_type: scheme.scheme_type,
            gold_carat: goldCarat,
            installment_amount: installmentAmount,
            total_installments: scheme.total_installments,
          },
        },
      });

      // Refresh cache after successful enrollment
      await this.loadCustomerSchemes();

      return response.data.enrollScheme;
    } catch (error) {
      console.error("Failed to enroll scheme", error);
      throw error;
    }
  }
  async createGoldPayment(customerSchemeId, amount) {
    try {
      const client = generateClient();

      const response = await client.graphql({
        query: createGoldPayment,
        variables: {
          input: {
            customerSchemeId,
            amount,
          },
        },
      });

      return response.data.createGoldPayment;
    } catch (error) {
      console.error("Failed to create payment", error);
      throw error;
    }
  }
  async loadCustomerSchemes() {
    try {
      const client = generateClient();

      const user = await getCurrentUser();

      const response = await client.graphql({
        query: getCustomerSchemes,
        variables: {
          customerId: user.userId,
        },
      });

      this.customerSchemes = (response.data.getCustomerSchemes || []).filter(
        (scheme) => scheme.status === "ACTIVE",
      );

      return this.customerSchemes;
    } catch (error) {
      console.error("Failed to fetch customer schemes", error);
      throw error;
    }
  }

  getCustomerSchemes() {
    return this.customerSchemes;
  }

  getActiveSchemes() {
    return this.customerSchemes.filter((scheme) => scheme.status === "ACTIVE");
  }

  clear() {
    this.customerSchemes = [];
    this.topTransactions = [];
    this.allTransactions = [];
    this.schemeTransactions = {};
    this.user = null;
  }
}

export default new CustomerSchemeService();
