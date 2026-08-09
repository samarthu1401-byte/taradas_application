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
export const getMyCustomer = /* GraphQL */ `
  query GetMyCustomer {
    getMyCustomer {
      userId
      customerId
      name
      email
      phoneNumber
      address
      city
      pincode
      pancardNo
      avatarUrl
      createdOn
      active
    }
  }
`;

export const getAvatarUploadUrl = /* GraphQL */ `
  query GetAvatarUploadUrl {
    getAvatarUploadUrl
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

export const getInstallments = /* GraphQL */ `
  query GetInstallments($customerSchemeId: String!) {
    getInstallments(customerSchemeId: $customerSchemeId) {
      _id
      installment_number
      due_date
      status
      amount_paid
      gold_rate
      grams_allocated
      paid_date
      payment_transaction_id
    }
  }
`;

export const getReferralStatus = /* GraphQL */ `
  query GetReferralStatus {
    getReferralStatus {
      user_id
      referral_code
      wallet_points
      referral_history {
        referral_code
        referrer_user_id
        referred_user_id
        payment_transaction_id
        points_awarded
        status
        awarded_at
      }
    }
  }
`;
