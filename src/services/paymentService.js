import { Platform } from "react-native";

const loadWebCheckout = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve(window.Razorpay);
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(window.Razorpay);
  script.onerror = () => reject(new Error("Unable to load Razorpay Checkout."));
  document.head.appendChild(script);
});

class PaymentService {
  async openPayment(order, customer = {}) {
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
      image:
        "https://taradasscheme123.s3.ap-south-1.amazonaws.com/taradas+logo.jpg",

      theme: {
        color: "#D4AF37",
      },
    };

    try {
      if (Platform.OS === "web") {
        const WebCheckout = await loadWebCheckout();
        const payment = await new Promise((resolve, reject) => {
          const checkout = new WebCheckout({
            ...options,
            handler: resolve,
            modal: { ondismiss: () => reject(new Error("Payment cancelled.")) },
          });
          checkout.on("payment.failed", (response) => reject(response?.error || new Error("Payment failed.")));
          checkout.open();
        });
        return { success: true, payment };
      }
      return { success: false, requiresWebView: true, order, customer };
    } catch (error) {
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
