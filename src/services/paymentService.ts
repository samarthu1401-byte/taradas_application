import { Platform } from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import { devS3ObjectUrl, RAZORPAY_MODE } from "../config/environment";

interface RazorpayOrder {
  currency: string;
  key: string;
  amount: number;
  orderId: string;
}

interface PaymentCustomer {
  email?: string;
  phoneNumber?: string;
  name?: string;
}

interface RazorpayPayment {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

type PaymentResult =
  | { success: true; payment: RazorpayPayment }
  | { success: false; requiresWebView?: boolean; order?: RazorpayOrder; customer?: PaymentCustomer; cancelled?: boolean; error?: any };

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadWebCheckout = (): Promise<any> =>
  new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.Razorpay) return resolve(window.Razorpay);
    if (Platform.OS !== "web") return reject(new Error("Web checkout only supported on web."));

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
    document.head.appendChild(script);
  });

class PaymentService {
  async openPayment(order: RazorpayOrder, customer: PaymentCustomer = {}): Promise<PaymentResult> {
    if (RAZORPAY_MODE === "test" && !order.key.startsWith("rzp_test_")) {
      return {
        success: false,
        error: new Error("Development build requires a Razorpay test key."),
      };
    }

    const options = {
      description: "Pay your gold schemes through your phone",
      currency: order.currency,
      key: order.key,
      amount: order.amount * 100,
      order_id: order.orderId,
      name: "Taradas Gold Schemes",
      prefill: {
        email: customer.email || "",
        contact: customer.phoneNumber || "",
        name: customer.name || "",
      },
      image: devS3ObjectUrl("taradas+logo.jpg"),
      theme: {
        color: "#D4AF37",
      },
    };

    try {
      if (Platform.OS === "web") {
        const WebCheckout = await loadWebCheckout();
        const payment = await new Promise<RazorpayPayment>((resolve, reject) => {
          const checkout = new WebCheckout({
            ...options,
            handler: resolve,
            modal: { ondismiss: () => reject(new Error("Payment cancelled.")) },
          });
          checkout.on("payment.failed", (response: any) =>
            reject(response?.error || new Error("Payment failed."))
          );
          checkout.open();
        });
        return { success: true, payment };
      }

      const payment = await RazorpayCheckout.open({
        ...options,
        amount: String(options.amount),
      });
      return { success: true, payment };
    } catch (error: any) {
      const message = String(error?.description || error?.message || "").toLowerCase();
      const cancelled = error?.code === 0 || message.includes("cancel");
      return {
        success: false,
        cancelled,
        error,
      };
    }
  }
}

export default new PaymentService();
