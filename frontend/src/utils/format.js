/**
 * Format a numeric value as Indian Rupees (INR).
 */
export function formatINR(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Format an ISO date string (YYYY-MM-DD) for display.
 */
export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Return today's date in YYYY-MM-DD format.
 */
export function todayISO(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/**
 * Calculate line item breakdown and document totals (supports Intra-state CGST+SGST and Inter-state IGST).
 */
export function calculateDocumentTotals(items = [], discountPercent = 0, taxMode = "intra") {
  const discountRate = Math.max(0, Math.min(100, Number(discountPercent) || 0)) / 100;

  let subtotal = 0;
  let totalDiscount = 0;
  let taxableTotal = 0;
  let totalTax = 0;
  const gstSlabs = {};

  const computedItems = items.map((item) => {
    const qty = Math.max(0, Number(item.qty) || 0);
    const rate = Math.max(0, Number(item.rate) || 0);
    const gstRate = Math.max(0, Number(item.gstRate) || 0);

    const baseAmount = qty * rate;
    const itemDiscount = baseAmount * discountRate;
    const taxable = baseAmount - itemDiscount;
    const taxAmount = (taxable * gstRate) / 100;
    const lineTotal = taxable + taxAmount;

    subtotal += baseAmount;
    totalDiscount += itemDiscount;
    taxableTotal += taxable;
    totalTax += taxAmount;

    const slabKey = String(gstRate);
    gstSlabs[slabKey] = (gstSlabs[slabKey] || 0) + taxAmount;

    return {
      ...item,
      qty,
      rate,
      gstRate,
      baseAmount,
      taxable,
      taxAmount,
      lineTotal,
    };
  });

  const cgst = taxMode === "intra" ? totalTax / 2 : 0;
  const sgst = taxMode === "intra" ? totalTax / 2 : 0;
  const igst = taxMode === "inter" ? totalTax : 0;
  const exactGrandTotal = taxableTotal + totalTax;
  const grandTotal = Math.round(exactGrandTotal * 100) / 100;

  return {
    items: computedItems,
    subtotal,
    discountAmount: totalDiscount,
    taxableTotal,
    cgst,
    sgst,
    igst,
    totalTax,
    grandTotal,
    gstSlabs,
  };
}

/**
 * Convert a rupee amount into Indian English words (Crores, Lakhs, Thousands).
 */
export function amountToWords(amount) {
  const rounded = Math.round(Number(amount) || 0);
  if (rounded === 0) return "Zero Rupees Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function twoDigits(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }

  function threeDigits(n) {
    if (n === 0) return "";
    if (n < 100) return twoDigits(n);
    return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + twoDigits(n % 100) : "");
  }

  const parts = [];
  let n = rounded;
  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  const lakh = Math.floor(n / 100000);
  n %= 100000;
  const thousand = Math.floor(n / 1000);
  n %= 1000;

  if (crore) parts.push(twoDigits(crore) + " Crore");
  if (lakh) parts.push(twoDigits(lakh) + " Lakh");
  if (thousand) parts.push(twoDigits(thousand) + " Thousand");
  if (n) parts.push(threeDigits(n));

  return parts.join(" ") + " Rupees Only";
}

/**
 * Generate sequential document numbers like QT-2026-001 or INV-2026-001.
 */
export function generateDocNumber(prefix, existingDocs = []) {
  const year = new Date().getFullYear();
  const base = `${prefix}-${year}-`;
  let maxSeq = 0;

  for (const doc of existingDocs) {
    if (typeof doc.number === "string" && doc.number.startsWith(base)) {
      const num = parseInt(doc.number.slice(base.length), 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }

  return `${base}${String(maxSeq + 1).padStart(3, "0")}`;
}

/**
 * Compute paid amount and status for an invoice based on recorded payments.
 */
export function getInvoicePaymentSummary(invoice, payments = []) {
  const total = Number(invoice.grandTotal) || 0;
  const paid = payments
    .filter((p) => p.invoiceId === invoice.id)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const balance = Math.max(0, Math.round((total - paid) * 100) / 100);

  let status = invoice.status || "Unpaid";
  if (paid >= total && total > 0) {
    status = "Paid";
  } else if (paid > 0) {
    status = "Partial";
  } else if (invoice.dueDate && invoice.dueDate < todayISO() && status !== "Paid") {
    status = "Overdue";
  } else if (status !== "Draft") {
    status = "Unpaid";
  }

  return { paid, balance, status };
}

/**
 * Trigger a client-side CSV file download.
 */
export function downloadCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const AVATAR_TONES = [
  { bg: "#dbeafe", fg: "#1d4ed8" },
  { bg: "#e0e7ff", fg: "#4338ca" },
  { bg: "#dcfce7", fg: "#15803d" },
  { bg: "#fef3c7", fg: "#b45309" },
  { bg: "#f3e8ff", fg: "#7e22ce" },
  { bg: "#cffafe", fg: "#0e7490" },
];

/**
 * Return initials and a deterministic soft palette for a customer or company name.
 */
export function getAvatarStyle(name = "") {
  const clean = String(name || "C").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase();
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) % AVATAR_TONES.length;
  }
  const tone = AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
  return { initials, background: tone.bg, color: tone.fg };
}
