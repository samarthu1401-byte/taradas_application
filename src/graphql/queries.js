export const getGoldRate = `
query GetGoldRate {
    getGoldRate {
        date
        gold24K
        gold22K
        gold18K
        authority
        currency
        unit
        sourceTimestamp
    }
}
`;
export const getSchemes = `
query GetSchemes {
  getSchemes {
    _id
    scheme_name
    scheme_type
    description
    key_features
    installment_amount
    total_installments
    duration_months
    is_active
  }
}
`;
export const getCustomerSchemes = /* GraphQL */ `
  query GetCustomerSchemes($customerId: String!) {
    getCustomerSchemes(customerId: $customerId) {
      _id
      customer_id
      scheme_id
      scheme_type
      gold_carat
      installment_amount
      total_installments
      enrolled_date
      maturity_date
      total_paid_amount
      total_gold_grams
      installments_paid
      bonus_eligible
      status
      createdAt
      updatedAt
    }
  }
`;
export const getTop10Transactions = /* GraphQL */ `
  query GetTop10Transactions($customerId: String!) {
    getTop10Transactions(customerId: $customerId) {
      _id
      customer_scheme_id
      customer_id
      razorpay_order_id
      razorpay_payment_id
      razorpay_signature
      amount
      payment_status
      installments_covered
      createdAt
      updatedAt
    }
  }
`;

export const getAllTransactions = /* GraphQL */ `
  query GetAllTransactions($customerId: String!) {
    getAllTransactions(customerId: $customerId) {
      _id
      customer_scheme_id
      customer_id
      razorpay_order_id
      razorpay_payment_id
      razorpay_signature
      amount
      payment_status
      installments_covered
      createdAt
      updatedAt
    }
  }
`;
export const getUser = /* GraphQL */ `
  query GetUser($userId: String!) {
    getUser(userId: $userId) {
      userId
      name
      email
      dob
      phoneNumber
      address
      city
      pincode
      aadharcardNo
      pancardNo
      createdOn
      active
      expiredOn
    }
  }
`;

export const getSchemeTransactions = /* GraphQL */ `
  query GetSchemeTransactions($customerSchemeId: String!) {
    getSchemeTransactions(customerSchemeId: $customerSchemeId) {
      _id
      customer_scheme_id
      customer_id
      razorpay_order_id
      razorpay_payment_id
      razorpay_signature
      amount
      payment_status
      installments_covered
      createdAt
      updatedAt
    }
  }
`;
