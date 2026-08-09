export const enrollScheme = /* GraphQL */ `
  mutation EnrollScheme($input: EnrollInput!) {
    enrollScheme(input: $input) {
      _id

      customer_id
    }
  }
`;
export const createGoldPayment = /* GraphQL */ `
  mutation CreateGoldPayment($input: CreateGoldPaymentInput!) {
    createGoldPayment(input: $input) {
      orderId
      amount
      currency
      key
    }
  }
`;
export const updateMyCustomer = /* GraphQL */ `
  mutation UpdateMyCustomer($input: UpdateMyCustomerInput!) {
    updateMyCustomer(input: $input) {
      userId customerId name email phoneNumber address city pincode pancardNo avatarUrl createdOn active
    }
  }
`;

export const applyReferralCode = /* GraphQL */ `
  mutation ApplyReferralCode($input: ApplyReferralCodeInput!) {
    applyReferralCode(input: $input) {
      referral_code
      referrer_user_id
      referred_user_id
      payment_transaction_id
      points_awarded
      status
      awarded_at
    }
  }
`;

export const redeemScheme = /* GraphQL */ `
  mutation RedeemScheme($customerSchemeId: String!) {
    redeemScheme(customerSchemeId: $customerSchemeId) {
      customer_paid
      bonus_amount
      total_value
      total_gold_grams
    }
  }
`;
