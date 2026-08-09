import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef } from "react";
import { SafeAreaView } from "react-native";
import { WebView } from "react-native-webview";
import { THEME } from "../../styles/themeStyles";
import RouteErrorState from "../../components/RouteErrorState";

const escapeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export default function RazorpayCheckoutRoute() {
  const router = useRouter();
  const completed = useRef(false);
  const params = useLocalSearchParams<{ order: string; customer?: string; customerSchemeId: string; installmentsCount?: string }>();
  let order: any;
  let customer: any = {};
  try { order = params.order ? JSON.parse(params.order) : null; customer = params.customer ? JSON.parse(params.customer) : {}; } catch { order = null; }
  if (!order?.orderId || !params.customerSchemeId) return <RouteErrorState title="Checkout unavailable" onBack={() => router.back()} />;
  const options = {
    key: order.key,
    amount: Math.round(Number(order.amount) * 100),
    currency: order.currency || "INR",
    order_id: order.orderId,
    name: "Taradas Gold Pre-booking",
    description: `${order.installmentsCovered || params.installmentsCount || 1} advance payment${Number(order.installmentsCovered || params.installmentsCount || 1) > 1 ? "s" : ""}`,
    prefill: { name: customer.name || "", email: customer.email || "", contact: customer.phoneNumber || "" },
    theme: { color: "#D4AF37" },
  };
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#0d0b08;height:100%}</style></head><body><script src="https://checkout.razorpay.com/v1/checkout.js"></script><script>const options=${escapeJson(options)};options.handler=function(payment){window.ReactNativeWebView.postMessage(JSON.stringify({type:'success',payment:payment}));};options.modal={ondismiss:function(){window.ReactNativeWebView.postMessage(JSON.stringify({type:'cancel'}));}};window.addEventListener('load',function(){try{const checkout=new Razorpay(options);checkout.on('payment.failed',function(response){const error=response&&response.error?response.error:{};window.ReactNativeWebView.postMessage(JSON.stringify({type:'failed',message:error.description||error.reason||'Payment could not be completed.',paymentId:error.metadata&&error.metadata.payment_id}));});checkout.open();}catch(error){window.ReactNativeWebView.postMessage(JSON.stringify({type:'error',message:error.message}));}});</script></body></html>`;

  const showResult = (status: "processing" | "failed" | "cancelled", message?: string, paymentId?: string) => {
    if (completed.current) return;
    completed.current = true;
    router.replace({
      pathname: "/wallet/payment-result",
      params: {
        status,
        customerSchemeId: params.customerSchemeId,
        installmentsCount: params.installmentsCount || String(order.installmentsCovered || 1),
        message: message || "",
        paymentId: paymentId || "",
        orderId: order.orderId,
      },
    });
  };

  return <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}><WebView
    source={{ html, baseUrl: "https://checkout.razorpay.com" }}
    originWhitelist={["https://*", "http://*"]}
    javaScriptEnabled
    domStorageEnabled
    onMessage={(event) => {
      try {
        const message = JSON.parse(event.nativeEvent.data);
        if (message.type === "success") {
          showResult("processing", "Razorpay received your payment. We are confirming the gold allocation.", message.payment?.razorpay_payment_id);
        } else if (message.type === "cancel") {
          showResult("cancelled", "You closed checkout. No amount was charged.");
        } else {
          showResult("failed", message.message || "Payment could not be completed.", message.paymentId);
        }
      } catch {
        showResult("failed", "We could not verify the checkout response. Please try again.");
      }
    }}
    onError={() => showResult("failed", "Checkout is unavailable. Check your internet connection and try again.")}
  /></SafeAreaView>;
}
