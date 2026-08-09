import { generateClient } from "aws-amplify/api";
import { createGoldPayment, enrollScheme, redeemScheme } from "../graphql/mutations";
import {
  getAllTransactions,
  getCustomerSchemes,
  getSchemeTransactions,
  getTop10Transactions,
  getInstallments,
} from "../graphql/queries";
import SchemeService from "./schemeService";
import { CustomerProfile } from "../context/CustomerContext";

export interface CustomerScheme {
  _id: string;
  customer_id: string;
  scheme_id: string;
  scheme_type: string;
  gold_carat: string;
  installment_amount: number;
  total_installments: number;
  installments_paid: number;
  total_paid_amount: number;
  total_gold_grams: number;
  status: "ACTIVE" | "COMPLETED" | "MATURED" | "REDEMPTION_PENDING" | "REDEEMED";
  enrolled_date: string;
  maturity_date: string;
  createdAt: string;
  updatedAt: string;
  // Decorated fields
  scheme_name?: string;
  description?: string;
  duration_months?: number;
}

export interface Transaction {
  _id: string;
  customer_id: string;
  customer_scheme_id: string;
  amount: number;
  payment_status: "SUCCESS" | "PENDING" | "FAILED" | "ABANDONED" | "CREATED";
  installments_covered: number;
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  createdAt: string;
  updatedAt: string;
  // Decorated fields
  scheme_name?: string;
  scheme_type?: string;
  installment_amount?: number;
  total_installments?: number;
  gold_carat?: string;
}

export interface Installment {
  _id: string;
  installment_number: number;
  due_date: string;
  status: "PENDING" | "PAID";
  amount_paid?: number;
  gold_rate?: number;
  grams_allocated?: number;
  paid_date?: string;
  payment_transaction_id?: string;
}

export interface UserStats {
  plans: number;
  goldAccumulated: number;
  totalInvested: number;
}

export interface UserProfileWithStats extends CustomerProfile {
  statistics: {
    active: UserStats;
    inactive: UserStats;
    overall: UserStats;
  };
}

class CustomerSchemeService {
  private profile: CustomerProfile | null = null;
  private customerSchemes: CustomerScheme[] = [];
  private topTransactions: Transaction[] = [];
  private allTransactions: Transaction[] = [];
  private schemeTransactions: Record<string, Transaction[]> = {};
  private user: UserProfileWithStats | null = null;

  setCustomer(profile: CustomerProfile) {
    this.profile = profile;
  }

  private requireCustomerId(): string {
    if (!this.profile?.userId) throw new Error("Customer context is not ready.");
    return this.profile.userId;
  }

  private mapTransactionsWithSchemeName(transactions: Transaction[]): Transaction[] {
    const customerSchemeMap = new Map(this.customerSchemes.map((scheme) => [scheme._id, scheme]));
    const schemeMap = new Map(SchemeService.getSchemes().map((scheme) => [scheme._id, scheme]));

    return transactions.map((transaction) => {
      const customerScheme = customerSchemeMap.get(transaction.customer_scheme_id);
      const scheme = customerScheme ? schemeMap.get(customerScheme.scheme_id) : null;
      const createdAt = new Date(transaction.createdAt).getTime();

      let paymentStatus = transaction.payment_status;
      if (paymentStatus === "CREATED" && Date.now() - createdAt > 30 * 60 * 1000) {
        paymentStatus = "ABANDONED" as any;
      }

      return {
        ...transaction,
        payment_status: paymentStatus,
        scheme_name: scheme?.scheme_name ?? "Gold scheme",
        scheme_type: scheme?.scheme_type,
        installment_amount: customerScheme?.installment_amount,
        total_installments: customerScheme?.total_installments,
        gold_carat: customerScheme?.gold_carat,
      };
    });
  }

  private decorateScheme(customerScheme: CustomerScheme): CustomerScheme {
    const definition = SchemeService.getSchemes().find((scheme) => scheme._id === customerScheme.scheme_id);
    return {
      ...customerScheme,
      scheme_name: definition?.scheme_name ?? "Gold Savings Plan",
      description: definition?.description,
      duration_months: definition?.duration_months,
      scheme_type: customerScheme.scheme_type || definition?.scheme_type || "FIXED",
    };
  }

  getUser() {
    return this.user;
  }

  async loadUser(): Promise<UserProfileWithStats> {
    const profile = this.profile;
    if (!profile) throw new Error("Customer context is not ready.");

    const summarize = (schemes: CustomerScheme[]): UserStats => ({
      plans: schemes.length,
      goldAccumulated: schemes.reduce((sum, scheme) => sum + (scheme.total_gold_grams ?? 0), 0),
      totalInvested: schemes.reduce((sum, scheme) => sum + (scheme.total_paid_amount ?? 0), 0),
    });

    const activeSchemes = this.customerSchemes.filter((scheme) => scheme.status === "ACTIVE");
    const inactiveSchemes = this.customerSchemes.filter((scheme) => scheme.status !== "ACTIVE");

    const active = summarize(activeSchemes);
    const inactive = summarize(inactiveSchemes);

    this.user = {
      ...profile,
      statistics: {
        active,
        inactive,
        overall: {
          plans: active.plans + inactive.plans,
          goldAccumulated: active.goldAccumulated + inactive.goldAccumulated,
          totalInvested: active.totalInvested + inactive.totalInvested,
        },
      },
    };

    return this.user;
  }

  private async query<T>(query: string, variables?: any): Promise<{ data: T }> {
    const client = generateClient();
    return (await client.graphql({ query, variables, authMode: "userPool" })) as { data: T };
  }

  async loadTop10Transactions(): Promise<Transaction[]> {
    const response = await this.query<{ getTop10Transactions: Transaction[] }>(getTop10Transactions, {
      customerId: this.requireCustomerId(),
    });
    this.topTransactions = this.mapTransactionsWithSchemeName(response.data.getTop10Transactions || []);
    return this.topTransactions;
  }

  async loadAllTransactions(): Promise<Transaction[]> {
    const response = await this.query<{ getAllTransactions: Transaction[] }>(getAllTransactions, {
      customerId: this.requireCustomerId(),
    });
    this.allTransactions = this.mapTransactionsWithSchemeName(response.data.getAllTransactions || []);
    return this.allTransactions;
  }

  async loadSchemeTransactions(customerSchemeId: string): Promise<Transaction[]> {
    const response = await this.query<{ getSchemeTransactions: Transaction[] }>(getSchemeTransactions, {
      customerSchemeId,
    });
    this.schemeTransactions[customerSchemeId] = this.mapTransactionsWithSchemeName(
      response.data.getSchemeTransactions || []
    );
    return this.schemeTransactions[customerSchemeId];
  }

  async loadInstallments(customerSchemeId: string): Promise<Installment[]> {
    const response = await this.query<{ getInstallments: Installment[] }>(getInstallments, { customerSchemeId });
    return (response.data.getInstallments || []).sort((left, right) => left.installment_number - right.installment_number);
  }

  async enrollScheme(schemeId: string, goldCarat: string, installmentAmount: number): Promise<CustomerScheme> {
    const scheme = SchemeService.getSchemes().find((item) => item._id === schemeId);
    if (!scheme) throw new Error("Scheme not found");

    const response = await this.query<{ enrollScheme: CustomerScheme }>(enrollScheme, {
      input: {
        customer_id: this.requireCustomerId(),
        scheme_id: schemeId,
        scheme_type: scheme.scheme_type,
        gold_carat: goldCarat,
        installment_amount: installmentAmount,
        total_installments: scheme.total_installments,
      },
    });

    await this.loadCustomerSchemes();
    await this.loadUser();
    return response.data.enrollScheme;
  }

  async createGoldPayment(customerSchemeId: string, amount: number, installmentsCount = 1): Promise<any> {
    const response = await this.query<{ createGoldPayment: any }>(createGoldPayment, {
      input: { customerSchemeId, amount, installmentsCount },
    });
    return response.data.createGoldPayment;
  }

  async redeemCustomerScheme(customerSchemeId: string): Promise<any> {
    const response = await this.query<{ redeemScheme: any }>(redeemScheme, { customerSchemeId });
    await this.loadCustomerSchemes();
    await this.loadUser();
    return response.data.redeemScheme;
  }

  async loadCustomerSchemes(): Promise<CustomerScheme[]> {
    const response = await this.query<{ getCustomerSchemes: CustomerScheme[] }>(getCustomerSchemes, {
      customerId: this.requireCustomerId(),
    });
    this.customerSchemes = response.data.getCustomerSchemes || [];
    return this.customerSchemes;
  }

  getCustomerSchemes(): CustomerScheme[] {
    return this.customerSchemes.map((scheme) => this.decorateScheme(scheme));
  }

  getActiveSchemes(): CustomerScheme[] {
    return this.getCustomerSchemes().filter((scheme) => scheme.status === "ACTIVE");
  }

  getCompletedSchemes(): CustomerScheme[] {
    return this.getCustomerSchemes().filter((scheme) => scheme.status !== "ACTIVE");
  }

  clear() {
    this.profile = null;
    this.customerSchemes = [];
    this.topTransactions = [];
    this.allTransactions = [];
    this.schemeTransactions = {};
    this.user = null;
  }
}

export default new CustomerSchemeService();
