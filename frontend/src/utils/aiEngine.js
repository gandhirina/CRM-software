import { formatDate, formatINR, getInvoicePaymentSummary, todayISO } from "./format";

const WORD_NUMBERS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function tokenize(str = "") {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

/**
 * Parse a natural-language prompt into structured invoice/quotation fields.
 * Example: "Bill Mehta Retail for 3 CRM licenses and 5 barcode rolls with 10% discount due in 30 days"
 */
export function parseNaturalLanguageInvoice(
  prompt,
  { customers = [], products = [], segments = [], settings = {} }
) {
  const text = String(prompt || "").trim();
  const lower = text.toLowerCase();

  // 1. Match customer by company or contact name tokens
  let matchedCustomer = null;
  let bestCustScore = 0;
  for (const c of customers) {
    const tokens = tokenize(`${c.company || ""} ${c.name || ""}`);
    let score = 0;
    for (const t of tokens) {
      if (t.length >= 3 && lower.includes(t)) {
        score += t.length;
      }
    }
    if (score > bestCustScore) {
      bestCustScore = score;
      matchedCustomer = c;
    }
  }

  // 2. Match products & preceding quantities
  const matchedItems = [];
  for (const p of products) {
    const tokens = tokenize(p.productName).filter(
      (t) => !["and", "for", "with", "the", "pack", "annual"].includes(t)
    );
    let hits = 0;
    let firstIndex = -1;
    for (const t of tokens) {
      const idx = lower.indexOf(t);
      if (idx !== -1) {
        hits += 1;
        if (firstIndex === -1 || idx < firstIndex) {
          firstIndex = idx;
        }
      }
    }
    if (hits >= 1 && (tokens.length <= 2 || hits >= 1)) {
      // Look up to 24 chars before the matched product token for a quantity
      const lookback = lower.slice(Math.max(0, firstIndex - 24), firstIndex);
      let qty = 1;
      const numMatch = lookback.match(/(\d+)\s*x?\s*$/i) || lookback.match(/(\d+)\s+\w*$/i);
      if (numMatch) {
        qty = Math.max(1, parseInt(numMatch[1], 10));
      } else {
        for (const [word, val] of Object.entries(WORD_NUMBERS)) {
          if (new RegExp(`\\b${word}\\b`, "i").test(lookback)) {
            qty = val;
            break;
          }
        }
      }
      matchedItems.push({
        id: Date.now() + Math.random(),
        productId: p.id,
        name: p.productName,
        hsnCode: p.hsnCode || "",
        qty,
        rate: Number(p.price) || 0,
        gstRate: Number(p.gstRate) || 18,
        score: hits,
      });
    }
  }

  // 3. Extract explicit discount %
  let discountPercent = null;
  const discMatch = lower.match(/(\d+(?:\.\d+)?)\s*%?\s*(?:discount|off|disc)/i) ||
    lower.match(/(?:discount|off)\s*(?:of)?\s*(\d+(?:\.\d+)?)\s*%/i);
  if (discMatch) {
    discountPercent = Math.min(100, Math.max(0, Number(discMatch[1])));
  }

  // 4. Extract due / net days
  let dueDays = null;
  const daysMatch = lower.match(/(?:due in|net|within|valid for)\s*(\d+)\s*days?/i);
  if (daysMatch) {
    dueDays = Math.max(0, parseInt(daysMatch[1], 10));
  }

  // Apply customer's segment defaults when explicit overrides aren't given
  const segment = matchedCustomer
    ? segments.find((s) => s.id === matchedCustomer.segmentId)
    : null;

  if (discountPercent === null && segment) {
    discountPercent = Number(segment.discountPercent) || 0;
  }
  if (dueDays === null && segment) {
    dueDays = Number(segment.paymentDays) ?? 15;
  }

  const taxMode =
    matchedCustomer?.state &&
    settings.state &&
    matchedCustomer.state.toLowerCase() !== settings.state.toLowerCase()
      ? "inter"
      : "intra";

  const generatedNote = matchedCustomer
    ? `Prepared via AI Smart Builder for ${matchedCustomer.company || matchedCustomer.name}${
        segment ? ` (${segment.name} tier)` : ""
      }.`
    : "Prepared via AI Smart Builder.";

  return {
    customer: matchedCustomer,
    segment,
    items: matchedItems,
    discountPercent: discountPercent ?? 0,
    dueDate: todayISO(dueDays ?? 15),
    taxMode,
    notes: generatedNote,
    templateId: settings.defaultTemplate || "tally",
  };
}

/**
 * Run real-time AI compliance & margin audit on a draft invoice or quotation.
 */
export function auditInvoiceDocument({
  customer,
  segment,
  items = [],
  discountPercent = 0,
  taxMode = "intra",
  grandTotal = 0,
  settings = {},
}) {
  const alerts = [];

  if (customer?.state && settings.state) {
    const shouldBeInter = customer.state.toLowerCase() !== settings.state.toLowerCase();
    if (shouldBeInter && taxMode !== "inter") {
      alerts.push({
        level: "warning",
        title: "GST Tax Mode Mismatch",
        detail: `Client is in ${customer.state} while home state is ${settings.state}. Switch to Inter-State (IGST).`,
      });
    } else if (!shouldBeInter && taxMode !== "intra") {
      alerts.push({
        level: "warning",
        title: "Intra-State GST Recommended",
        detail: `Both parties are in ${settings.state}. Switch to Intra-State (CGST + SGST).`,
      });
    }
  }

  const missingHsn = items.filter((i) => i.name?.trim() && !i.hsnCode?.trim());
  if (missingHsn.length > 0) {
    alerts.push({
      level: "info",
      title: `${missingHsn.length} item${missingHsn.length > 1 ? "s" : ""} missing HSN/SAC`,
      detail: "Adding HSN/SAC codes improves GST filing accuracy.",
    });
  }

  if (grandTotal >= 50000 && customer && !customer.gstin) {
    alerts.push({
      level: "warning",
      title: "High-Value B2B Invoice without Client GSTIN",
      detail: "Amount exceeds ₹50,000. Verify if customer GSTIN should be added.",
    });
  }

  if (segment && Number(discountPercent) > Number(segment.discountPercent) + 5) {
    alerts.push({
      level: "warning",
      title: "Discount Exceeds Segment Policy",
      detail: `${segment.name} standard cap is ${segment.discountPercent}%. Current discount is ${discountPercent}%.`,
    });
  }

  if (alerts.length === 0 && items.some((i) => i.name?.trim())) {
    alerts.push({
      level: "ok",
      title: "AI GST & Segment Audit Passed",
      detail: "Tax regime, HSN codes, and segment terms look compliant.",
    });
  }

  return alerts;
}

/**
 * Suggest complementary catalog items based on current line items & customer history.
 */
export function suggestComplementaryProducts(currentItems = [], products = [], invoices = [], customerId) {
  const selectedIds = new Set(currentItems.map((i) => String(i.productId)));
  const candidates = products.filter((p) => !selectedIds.has(String(p.id)));
  if (candidates.length === 0) return [];

  // Score candidates by past co-occurrence in invoices & regular product priority
  const freq = {};
  for (const inv of invoices) {
    const weight = String(inv.customerId) === String(customerId) ? 3 : 1;
    for (const item of inv.items || []) {
      if (item.productId) {
        freq[item.productId] = (freq[item.productId] || 0) + weight;
      }
    }
  }

  return candidates
    .map((p) => ({
      ...p,
      aiScore: (freq[p.id] || 0) + (p.isRegular ? 2 : 0),
    }))
    .sort((a, b) => b.aiScore - a.aiScore)
    .slice(0, 3);
}

/**
 * AI RFM-inspired customer segment recommendation based on billing, frequency, and payment health.
 */
export function analyzeCustomerForSegment(customer, invoices = [], payments = [], segments = []) {
  const custInvoices = invoices.filter((i) => i.customerId === customer.id);
  const totalSpend = custInvoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0);
  const orderCount = custInvoices.length;
  const overdueCount = custInvoices.filter(
    (i) => getInvoicePaymentSummary(i, payments).status === "Overdue"
  ).length;

  const sortedByThreshold = [...segments].sort(
    (a, b) => (Number(b.minSpend) || 0) - (Number(a.minSpend) || 0)
  );

  let recommended = sortedByThreshold[sortedByThreshold.length - 1] || null;
  for (const seg of sortedByThreshold) {
    if (totalSpend >= (Number(seg.minSpend) || 0)) {
      recommended = seg;
      break;
    }
  }

  let health = "Healthy";
  if (overdueCount > 0) health = "Overdue Risk";
  else if (orderCount === 0) health = "New / Unbilled";

  const reason =
    orderCount === 0
      ? "No invoices yet — placed in entry tier until first order."
      : `${orderCount} invoice${orderCount > 1 ? "s" : ""} totaling ${formatINR(totalSpend)}${
          overdueCount > 0 ? ` (${overdueCount} overdue)` : ""
        }.`;

  return {
    totalSpend,
    orderCount,
    overdueCount,
    health,
    recommendedSegment: recommended,
    reason,
  };
}

/**
 * Generate a ready-to-send AI Email / WhatsApp follow-up message for an invoice or quotation.
 */
export function generateFollowUpMessage(doc, type, customer, settings, paymentInfo, tone = "friendly") {
  const isInvoice = type === "invoice";
  const clientName = customer?.name || doc.customerName || "Valued Customer";
  const company = settings.companyName || "Our Team";
  const upiText = settings.upiId ? `\nUPI ID: ${settings.upiId}` : "";
  const bankText = settings.bankName
    ? `\nBank: ${settings.bankName} (A/C: ${settings.accountNumber || "—"}, IFSC: ${settings.ifsc || "—"})`
    : "";

  if (!isInvoice) {
    return `Hi ${clientName},\n\nPlease find our Quotation ${doc.number} dated ${formatDate(doc.date)} for a total of ${formatINR(doc.grandTotal)} (valid until ${formatDate(doc.validUntil)}).\n\nLet us know if you would like to confirm this order so we can convert it into a GST Tax Invoice right away.\n\nWarm regards,\n${company}`;
  }

  if (paymentInfo?.status === "Paid") {
    return `Hi ${clientName},\n\nThank you for your payment against Tax Invoice ${doc.number} (${formatINR(doc.grandTotal)}). Your account is settled in full.\n\nWe appreciate your continued business!\n\nBest regards,\n${company}`;
  }

  if (tone === "urgent" || paymentInfo?.status === "Overdue") {
    return `Dear ${clientName},\n\nThis is a priority reminder that Tax Invoice ${doc.number} (due ${formatDate(doc.dueDate)}) has an outstanding balance of ${formatINR(paymentInfo?.balance ?? doc.grandTotal)}.\n\nKindly arrange settlement at the earliest using the details below:${upiText}${bankText}\n\nRegards,\n${company}`;
  }

  return `Hi ${clientName},\n\nHope you're doing well! Sharing a friendly reminder for Tax Invoice ${doc.number} dated ${formatDate(doc.date)}.\nAmount Due: ${formatINR(paymentInfo?.balance ?? doc.grandTotal)} (Due by ${formatDate(doc.dueDate)}).${upiText}${bankText}\n\nThank you,\n${company}`;
}
