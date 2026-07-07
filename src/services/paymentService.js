import RazorpayCheckout from "react-native-razorpay";

class PaymentService {
  async openPayment(order) {
    const options = {
      description: "Pay your gold schemes through your phone",

      currency: order.currency,

      key: order.key,

      amount: order.amount * 100,

      order_id: order.orderId,

      name: "Taradas Gold Schemes",

      prefill: {
        email: "",
        contact: "",
        name: "",
      },
      image:
        "https://taradasscheme123.s3.ap-south-1.amazonaws.com/taradas+logo.jpg",

      theme: {
        color: "#D4AF37",
      },
    };

    try {
      const payment = await RazorpayCheckout.open(options);

      return {
        success: true,
        payment,
      };
    } catch (error) {
      return {
        success: false,
        error,
      };
    }
  }
}

export default new PaymentService();
