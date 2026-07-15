import { generateClient } from "aws-amplify/api";
import { createGoldPayment, enrollScheme, redeemScheme } from "../graphql/mutations";
import { getAllTransactions, getCustomerSchemes, getSchemeTransactions, getTop10Transactions } from "../graphql/queries";
import SchemeService from "./schemeService";

class CustomerSchemeService {
  constructor() {
    this.profile = null;
    this.customerSchemes = [];
    this.topTransactions = [];
    this.allTransactions = [];
    this.schemeTransactions = {};
    this.user = null;
  }

  setCustomer(profile) {
    this.profile = profile;
  }

  requireCustomerId() {
    if (!this.profile?.userId) throw new Error("Customer context is not ready.");
    return this.profile.userId;
  }

  mapTransactionsWithSchemeName(transactions) {
    const customerSchemeMap = new Map(this.customerSchemes.map((scheme) => [scheme._id, scheme]));
    const schemeMap = new Map(SchemeService.getSchemes().map((scheme) => [scheme._id, scheme]));
    return transactions.map((transaction) => {
      const customerScheme = customerSchemeMap.get(transaction.customer_scheme_id);
      const scheme = customerScheme ? schemeMap.get(customerScheme.scheme_id) : null;
      const createdAt = new Date(transaction.createdAt).getTime();
      const paymentStatus = transaction.payment_status === "CREATED" ? (Date.now() - createdAt > 30 * 60 * 1000 ? "ABANDONED" : "PENDING") : transaction.payment_status;
      return { ...transaction, payment_status: paymentStatus, scheme_name: scheme?.scheme_name ?? "Gold scheme", scheme_type: scheme?.scheme_type, installment_amount: customerScheme?.installment_amount, total_installments: customerScheme?.total_installments, gold_carat: customerScheme?.gold_carat };
    });
  }

  decorateScheme(customerScheme) {
    const definition = SchemeService.getSchemes().find((scheme) => scheme._id === customerScheme.scheme_id);
    return {
      ...customerScheme,
      scheme_name: definition?.scheme_name ?? "Gold Savings Plan",
      description: definition?.description,
      duration_months: definition?.duration_months,
      scheme_type: customerScheme.scheme_type || definition?.scheme_type,
    };
  }

  getUser() { return this.user; }

  async loadUser() {
    const profile = this.profile;
    if (!profile) throw new Error("Customer context is not ready.");
    const summarize = (schemes) => ({
      plans: schemes.length,
      goldAccumulated: schemes.reduce((sum, scheme) => sum + (scheme.total_gold_grams ?? 0), 0),
      totalInvested: schemes.reduce((sum, scheme) => sum + (scheme.total_paid_amount ?? 0), 0),
    });
    const active = summarize(this.customerSchemes.filter((scheme) => scheme.status === "ACTIVE"));
    const inactive = summarize(this.customerSchemes.filter((scheme) => scheme.status !== "ACTIVE"));
    this.user = { ...profile, statistics: { active, inactive, overall: { plans: active.plans + inactive.plans, goldAccumulated: active.goldAccumulated + inactive.goldAccumulated, totalInvested: active.totalInvested + inactive.totalInvested } } };
    return this.user;
  }

  async query(query, variables) {
    const client = generateClient();
    return client.graphql({ query, variables, authMode: "userPool" });
  }

  async loadTop10Transactions() {
    const response = await this.query(getTop10Transactions, { customerId: this.requireCustomerId() });
    this.topTransactions = this.mapTransactionsWithSchemeName(response.data.getTop10Transactions || []);
    return this.topTransactions;
  }

  async loadAllTransactions() {
    const response = await this.query(getAllTransactions, { customerId: this.requireCustomerId() });
    this.allTransactions = this.mapTransactionsWithSchemeName(response.data.getAllTransactions || []);
    return this.allTransactions;
  }

  async loadSchemeTransactions(customerSchemeId) {
    const response = await this.query(getSchemeTransactions, { customerSchemeId });
    this.schemeTransactions[customerSchemeId] = this.mapTransactionsWithSchemeName(response.data.getSchemeTransactions || []);
    return this.schemeTransactions[customerSchemeId];
  }

  async enrollScheme(schemeId, goldCarat, installmentAmount) {
    const scheme = SchemeService.getSchemes().find((item) => item._id === schemeId);
    if (!scheme) throw new Error("Scheme not found");
    const response = await this.query(enrollScheme, { input: { customer_id: this.requireCustomerId(), scheme_id: schemeId, scheme_type: scheme.scheme_type, gold_carat: goldCarat, installment_amount: installmentAmount, total_installments: scheme.total_installments } });
    await this.loadCustomerSchemes();
    await this.loadUser();
    return response.data.enrollScheme;
  }

  async createGoldPayment(customerSchemeId, amount) {
    const response = await this.query(createGoldPayment, { input: { customerSchemeId, amount } });
    return response.data.createGoldPayment;
  }

  async redeemCustomerScheme(customerSchemeId) {
    const response = await this.query(redeemScheme, { customerSchemeId });
    await this.loadCustomerSchemes();
    await this.loadUser();
    return response.data.redeemScheme;
  }

  async loadCustomerSchemes() {
    const response = await this.query(getCustomerSchemes, { customerId: this.requireCustomerId() });
    this.customerSchemes = response.data.getCustomerSchemes || [];
    return this.customerSchemes;
  }

  getCustomerSchemes() { return this.customerSchemes.map((scheme) => this.decorateScheme(scheme)); }
  getActiveSchemes() { return this.getCustomerSchemes().filter((scheme) => scheme.status === "ACTIVE"); }
  getCompletedSchemes() { return this.getCustomerSchemes().filter((scheme) => scheme.status !== "ACTIVE"); }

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
