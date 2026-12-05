declare module "react-native-razorpay" {
  type RazorpayOptions = {
    key: string;
    amount: string | number;
    currency: string;
    order_id: string;
    name?: string;
    description?: string;
    image?: string;
    prefill?: {
      name?: string;
      email?: string;
      contact?: string;
    };
    theme?: { color?: string };
  };

  type RazorpayPayment = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  };

  const RazorpayCheckout: {
    open(options: RazorpayOptions): Promise<RazorpayPayment>;
  };

  export default RazorpayCheckout;
}
