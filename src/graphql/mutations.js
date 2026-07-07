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
