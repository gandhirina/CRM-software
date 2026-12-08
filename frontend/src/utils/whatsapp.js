import { generateFollowUpMessage } from "./aiEngine";
import { formatDate, formatINR, getInvoicePaymentSummary } from "./format";

/**
 * Normalize a phone number into digits suitable for wa.me links (defaults 10-digit numbers to +91).
 */
export function normalizeWhatsAppPhone(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

/**
 * Build an auto-generated WhatsApp bill or follow-up message for any invoice or quotation.
 */
export function generateWhatsAppBillMessage({
  doc,
  type = "invoice",
  customer = null,
  settings = {},
  paymentInfo = null,
  mode = "bill",
}) {
  if (!doc) return "";

  const isInvoice = type === "invoice";
  const isChallan = type === "challan";
  const resolvedPayment = isInvoice
    ? paymentInfo || { status: doc.status || "Unpaid", paid: 0, balance: Number(doc.grandTotal) || 0 }
    : null;

  if (mode !== "bill" && !isChallan) {
    const tone = mode === "urgent" ? "urgent" : "friendly";
    return generateFollowUpMessage(doc, type, customer, settings, resolvedPayment, tone);
  }

  const companyName = settings.companyName || "SETURAKSH SUSTAINABLE EngiSafe Private Limited";
  const clientCompany = customer?.company || doc.customerCompany || doc.customerName || "Valued Client";
  const contactName = customer?.name || doc.customerName || "";
  const docTitle = isInvoice ? "TAX INVOICE (TALLY)" : isChallan ? "DELIVERY CHALLAN" : "QUOTATION";
  const items = doc.items || [];

  const itemLines = items.map((it, idx) => {
    const base = Number(it.taxable ?? (Number(it.qty || 0) * Number(it.rate || 0)));
    const qtyLabel = it.duration || `${it.qty || 1} ${it.unit || "Nos"}`;
    return `${idx + 1}. ${it.name} (${qtyLabel} × ${formatINR(it.rate)}) = *${formatINR(base)}*`;
  });

  const taxLine =
    doc.taxMode === "inter"
      ? `IGST: ${formatINR(doc.igst || doc.totalTax || 0)}`
      : `CGST + SGST: ${formatINR((doc.cgst || 0) + (doc.sgst || 0) || doc.totalTax || 0)}`;

  const paymentLines = isInvoice
    ? [
        `Paid Amount: ${formatINR(resolvedPayment?.paid || 0)}`,
        `*Balance Due: ${formatINR(resolvedPayment?.balance ?? doc.grandTotal)}*`,
        `Due Date: ${formatDate(doc.dueDate)}`,
      ]
    : isChallan
      ? [
          `Dispatch Date: ${formatDate(doc.dispatchDate || doc.date)}`,
          doc.dispatchMode ? `Dispatch Mode: ${doc.dispatchMode}` : null,
          doc.vehicleNo ? `Vehicle / LR No: ${doc.vehicleNo}` : null,
          `Status: ${doc.status || "Dispatched"}`,
        ].filter(Boolean)
      : [`Valid Until: ${formatDate(doc.validUntil)}`, `Status: ${doc.status || "Sent"}`];

  const paymentMethodLines = [];
  if (settings.upiId) paymentMethodLines.push(`UPI ID: ${settings.upiId}`);
  if (settings.bankName) {
    paymentMethodLines.push(
      `Bank: ${settings.bankName} | A/C: ${settings.accountNumber || "—"} | IFSC: ${settings.ifsc || "—"}`
    );
  }

  return [
    `*${companyName}*`,
    `${docTitle}: *${doc.number}*`,
    `Dated: ${formatDate(doc.date)}`,
    `Bill To: *${clientCompany}*${contactName && contactName !== clientCompany ? ` (${contactName})` : ""}`,
    "",
    "*Particulars:*",
    ...(itemLines.length ? itemLines : ["1. Services / Products"]),
    "",
    Number(doc.discountAmount) > 0
      ? `Discount (${doc.discountPercent}%): -${formatINR(doc.discountAmount)}`
      : null,
    taxLine,
    `*Grand Total: ${formatINR(doc.grandTotal)}*`,
    ...paymentLines,
    "",
    ...(paymentMethodLines.length && !isChallan ? ["*Payment Details:*", ...paymentMethodLines, ""] : []),
    `Please find the attached ${isChallan ? "Tally Delivery Challan" : "Tally Tax Invoice"} PDF for your records.`,
    `— ${companyName}`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

/**
 * Generate ready-to-send WhatsApp bill payloads across all customer companies.
 */
export function generateBatchWhatsAppBills({
  docs = [],
  type = "invoice",
  customers = [],
  settings = {},
  payments = [],
  onlyPending = true,
  mode = "bill",
}) {
  const isInvoice = type === "invoice";

  return docs
    .map((doc) => {
      const customer = customers.find((c) => String(c.id) === String(doc.customerId)) || null;
      const paymentInfo = isInvoice ? getInvoicePaymentSummary(doc, payments) : null;
      if (onlyPending && isInvoice && paymentInfo && paymentInfo.balance <= 0) {
        return null;
      }

      const phone = customer?.phone || doc.customerPhone || "";
      const message = generateWhatsAppBillMessage({
        doc,
        type,
        customer,
        settings,
        paymentInfo,
        mode,
      });

      return {
        doc,
        customer,
        phone,
        paymentInfo,
        message,
        url: buildWhatsAppUrl(phone, message),
      };
    })
    .filter(Boolean);
}

/**
 * Construct a wa.me share URL for a phone number and message text.
 */
export function buildWhatsAppUrl(phone = "", message = "") {
  const normalized = normalizeWhatsAppPhone(phone);
  const encoded = encodeURIComponent(message);
  return normalized ? `https://wa.me/${normalized}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

/**
 * Open WhatsApp Web / App with a pre-filled message in a new tab.
 */
export function openWhatsAppChat(phone = "", message = "") {
  const url = buildWhatsAppUrl(phone, message);
  window.open(url, "_blank", "noopener,noreferrer");
  return url;
}
