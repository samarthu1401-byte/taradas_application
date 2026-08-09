import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

type ReceiptInput = {
  transactionId: string;
  orderId: string;
  schemeName: string;
  customerName: string;
  customerId: string;
  amount: number;
  date: string;
  installmentsCovered: number;
  paymentId?: string;
};

const escapeHtml = (value: unknown) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

export async function sharePaymentReceipt(input: ReceiptInput) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;color:#211a0d;padding:34px;background:#fff}.header{background:#17130c;color:#fff;padding:28px;border-radius:18px}.brand{color:#d4af37;font-size:12px;letter-spacing:3px;font-weight:700}.title{font-size:26px;font-weight:800;margin:8px 0}.paid{color:#137a4a;font-weight:800}.amount{font-size:34px;font-weight:900;margin-top:18px}.card{margin-top:22px;border:1px solid #ddd3bd;border-radius:16px;padding:20px}.row{display:flex;justify-content:space-between;gap:20px;border-bottom:1px solid #eee7d8;padding:12px 0}.row:last-child{border:0}.label{color:#756b59}.value{text-align:right;font-weight:700}.footer{color:#756b59;font-size:11px;line-height:1.6;margin-top:24px}
  </style></head><body><div class="header"><div class="brand">TARADAS JEWELLERS</div><div class="title">Advance Payment Receipt</div><div class="paid">PAYMENT CONFIRMED</div><div class="amount">₹${input.amount.toLocaleString("en-IN")}</div></div><div class="card">
  <div class="row"><span class="label">Customer</span><span class="value">${escapeHtml(input.customerName)} (${escapeHtml(input.customerId)})</span></div>
  <div class="row"><span class="label">Gold plan</span><span class="value">${escapeHtml(input.schemeName)}</span></div>
  <div class="row"><span class="label">Confirmed on</span><span class="value">${escapeHtml(new Date(input.date).toLocaleString("en-IN"))}</span></div>
  <div class="row"><span class="label">Payments covered</span><span class="value">${input.installmentsCovered}</span></div>
  <div class="row"><span class="label">Transaction ID</span><span class="value">${escapeHtml(input.transactionId)}</span></div>
  <div class="row"><span class="label">Razorpay order</span><span class="value">${escapeHtml(input.orderId)}</span></div>
  ${input.paymentId ? `<div class="row"><span class="label">Payment reference</span><span class="value">${escapeHtml(input.paymentId)}</span></div>` : ""}
  </div><div class="footer">This receipt was generated on demand from the confirmed transaction record. Gold allocation is based on the applicable rate at settlement. No receipt PDF is permanently stored by Taradas.</div></body></html>`;
  const { uri } = await Print.printToFileAsync({ html, base64: false });
  try {
    if (!(await Sharing.isAvailableAsync())) throw new Error("Sharing is unavailable on this device");
    await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Share payment receipt", UTI: "com.adobe.pdf" });
  } finally {
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => undefined);
  }
}
