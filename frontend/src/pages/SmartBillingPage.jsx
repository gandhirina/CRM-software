import { useMemo, useState } from "react";
import AINeuralCanvas from "../components/AINeuralCanvas";
import {
  CheckIcon,
  FileTextIcon,
  MessageSquareIcon,
  PlusIcon,
  ReceiptIcon,
  SendIcon,
  SparklesIcon,
  ZapIcon,
} from "../components/Icons";
import { DEFAULT_SEGMENTS } from "../data/demoData";
import {
  auditInvoiceDocument,
  parseNaturalLanguageInvoice,
  suggestComplementaryProducts,
} from "../utils/aiEngine";
import { generateWhatsAppBillMessage, openWhatsAppChat } from "../utils/whatsapp";
import {
  calculateDocumentTotals,
  formatDate,
  formatINR,
  generateDocNumber,
  todayISO,
} from "../utils/format";

const SMART_PROMPTS = [
  "Bill Mehta Retail for 2 CRM Cloud Enterprise License and 1 Thermal Receipt Printer with 10% discount due in 30 days",
  "Quote Verve Logistics for 1 Custom ERP & API Integration and 2 Staff Onboarding Workshop net 15 days",
  "Bill Kaveri Agro for 3 Thermal Receipt Printer with 5% discount due in 7 days",
  "Bill Horizon Design for 1 CRM Cloud Enterprise License due in 15 days",
];

export default function SmartBillingPage({
  customers = [],
  products = [],
  invoices = [],
  quotations = [],
  settings = {},
  onSaveDocument,
  onPreviewDoc,
  onSendWhatsApp,
  onNotify,
}) {
  const [prompt, setPrompt] = useState(SMART_PROMPTS[0]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [draft, setDraft] = useState(() =>
    parseNaturalLanguageInvoice(SMART_PROMPTS[0], {
      customers,
      products,
      segments: DEFAULT_SEGMENTS,
      settings,
    })
  );

  const [followUpPreview, setFollowUpPreview] = useState("");

  // Automatic GST Calculator state
  const [calcItemName, setCalcItemName] = useState("Custom Consultation / Service");
  const [calcAmount, setCalcAmount] = useState("25000");
  const [calcQty, setCalcQty] = useState("1");
  const [calcRate, setCalcRate] = useState("18");
  const [calcType, setCalcType] = useState("exclusive"); // 'exclusive' | 'inclusive'
  const [calcTaxMode, setCalcTaxMode] = useState("intra"); // 'intra' | 'inter'

  const gstCalcResult = useMemo(() => {
    const rawTotal = Math.max(0, Number(calcAmount) || 0) * Math.max(1, Number(calcQty) || 1);
    const rate = Math.max(0, Number(calcRate) || 0);

    let taxable = 0;
    let totalTax = 0;
    let grandTotal = 0;

    if (calcType === "exclusive") {
      taxable = rawTotal;
      totalTax = (taxable * rate) / 100;
      grandTotal = taxable + totalTax;
    } else {
      grandTotal = rawTotal;
      taxable = rate > 0 ? grandTotal / (1 + rate / 100) : grandTotal;
      totalTax = grandTotal - taxable;
    }

    const cgst = calcTaxMode === "intra" ? totalTax / 2 : 0;
    const sgst = calcTaxMode === "intra" ? totalTax / 2 : 0;
    const igst = calcTaxMode === "inter" ? totalTax : 0;

    return { taxable, cgst, sgst, igst, totalTax, grandTotal, rate };
  }, [calcAmount, calcQty, calcRate, calcType, calcTaxMode]);

  const addCalculatedToBill = () => {
    const unitRate =
      calcType === "exclusive"
        ? Math.max(0, Number(calcAmount) || 0)
        : gstCalcResult.taxable / Math.max(1, Number(calcQty) || 1);

    setDraft((prev) => ({
      ...prev,
      taxMode: calcTaxMode,
      items: [
        ...(prev.items || []),
        {
          id: Date.now() + Math.random(),
          productId: "",
          name: calcItemName.trim() || "GST Calculated Item",
          hsnCode: "998314",
          qty: Math.max(1, Number(calcQty) || 1),
          rate: Number(unitRate.toFixed(2)),
          gstRate: Number(calcRate) || 18,
        },
      ],
    }));
    if (onNotify) onNotify(`Added calculated GST item (${formatINR(gstCalcResult.grandTotal)}) to Smart Bill!`);
  };

  const totals = useMemo(
    () =>
      calculateDocumentTotals(
        draft.items || [],
        draft.discountPercent || 0,
        draft.taxMode || "intra"
      ),
    [draft]
  );

  const auditAlerts = useMemo(
    () =>
      auditInvoiceDocument({
        customer: draft.customer,
        segment: draft.segment,
        items: draft.items,
        discountPercent: draft.discountPercent,
        taxMode: draft.taxMode,
        grandTotal: totals.grandTotal,
        settings,
      }),
    [draft, totals.grandTotal, settings]
  );

  const upsellSuggestions = useMemo(
    () =>
      suggestComplementaryProducts(
        draft.items,
        products,
        invoices,
        draft.customer?.id
      ),
    [draft.items, products, invoices, draft.customer?.id]
  );

  const runSmartGenerate = (text = prompt) => {
    setPrompt(text);
    setIsGenerating(true);
    setFollowUpPreview("");

    setTimeout(() => {
      const parsed = parseNaturalLanguageInvoice(text, {
        customers,
        products,
        segments: DEFAULT_SEGMENTS,
        settings,
      });
      setDraft(parsed);
      setIsGenerating(false);
      if (onNotify) {
        onNotify(
          parsed.customer
            ? `Smart Bill generated for ${parsed.customer.company || parsed.customer.name}!`
            : "Smart Bill parsed — review customer & items below.",
          "info"
        );
      }
    }, 520);
  };

  const addUpsellProduct = (product) => {
    setDraft((prev) => ({
      ...prev,
      items: [
        ...(prev.items || []),
        {
          id: Date.now() + Math.random(),
          productId: product.id,
          name: product.productName,
          hsnCode: product.hsnCode || "",
          qty: 1,
          rate: Number(product.price) || 0,
          gstRate: Number(product.gstRate) || 18,
        },
      ],
    }));
    if (onNotify) onNotify(`Added "${product.productName}" to Smart Bill.`);
  };

  const updateItemQty = (itemId, nextQty) => {
    const qty = Math.max(1, Number(nextQty) || 1);
    setDraft((prev) => ({
      ...prev,
      items: (prev.items || []).map((it) => (it.id === itemId ? { ...it, qty } : it)),
    }));
  };

  const buildDocumentPayload = (type) => {
    const customer = draft.customer || customers[0];
    if (!customer || !draft.items || draft.items.length === 0) {
      if (onNotify) onNotify("Please select a prompt or add at least one product.", "warning");
      return null;
    }

    const prefix = type === "invoice" ? "INV" : "QT";
    const number = generateDocNumber(
      prefix,
      type === "invoice" ? invoices : quotations
    );

    const payload = {
      id: Date.now(),
      number,
      date: todayISO(0),
      dueDate: draft.dueDate || todayISO(15),
      validUntil: draft.dueDate || todayISO(15),
      customerId: customer.id,
      customerName: customer.name,
      customerCompany: customer.company,
      customerEmail: customer.email,
      customerGstin: customer.gstin || "",
      customerState: customer.state || "",
      items: totals.items,
      discountPercent: Number(draft.discountPercent) || 0,
      taxMode: draft.taxMode || "intra",
      subtotal: totals.subtotal,
      discountAmount: totals.discountAmount,
      taxableTotal: totals.taxableTotal,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      totalTax: totals.totalTax,
      grandTotal: totals.grandTotal,
      notes: draft.notes,
      terms: settings.defaultTerms || "",
      templateId: draft.templateId || settings.defaultTemplate || "tally",
      status: "Sent",
    };

    return payload;
  };

  const handleSaveSmartDoc = (type, templateOverride = null, openWhatsApp = false) => {
    const doc = buildDocumentPayload(type);
    if (!doc) return;
    if (templateOverride) {
      doc.templateId = templateOverride;
    }
    onSaveDocument(type, doc);
    if (openWhatsApp && onSendWhatsApp) {
      onSendWhatsApp(doc, type);
      return;
    }
    if (onPreviewDoc) onPreviewDoc(doc, type);
  };

  const handleGenerateFollowUp = () => {
    const previewDoc = buildDocumentPayload("invoice");
    if (!previewDoc) return;
    const msg = generateWhatsAppBillMessage({
      doc: previewDoc,
      type: "invoice",
      customer: draft.customer || customers[0],
      settings,
      paymentInfo: { status: "Sent", paid: 0, balance: totals.grandTotal },
      mode: "bill",
    });
    setFollowUpPreview(msg);
  };

  return (
    <div>
      {/* Animated Smart Billing AI Hero */}
      <div className="hero-card smart-billing-hero" style={{ marginBottom: 20 }}>
        <AINeuralCanvas />
        <div className={`hero-scan-beam ${isGenerating ? "fast" : ""}`} />

        <div className="hero-content" style={{ position: "relative", zIndex: 2, maxWidth: 680 }}>
          <div className="hero-eyebrow">
            <SparklesIcon size={13} /> AI Smart Billing Engine
          </div>
          <h2 className="hero-title">
            Generate GST Invoices &amp; Quotations from Natural Language
          </h2>
          <p className="hero-desc">
            Describe who you want to bill, items, quantities, discounts, and due terms — Smart
            Billing extracts customer GSTIN, tax mode, and compliance checks automatically.
          </p>
        </div>

        <div className="hero-right" style={{ position: "relative", zIndex: 2 }}>
          <div className="smart-billing-orb-card">
            <div className={`smart-orb ${isGenerating ? "pulsing" : ""}`} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: "#fff" }}>
                {isGenerating ? "AI Parsing & Tax Scan..." : "GST & Segment Engine Ready"}
              </div>
              <div style={{ fontSize: 11.5, color: "#cbd5e1" }}>
                {draft.taxMode === "inter" ? "Inter-State (IGST)" : "Intra-State (CGST + SGST)"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prompt Input & Quick Presets */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <div className="card-title">Smart Billing Prompt</div>
            <div className="card-subtitle">
              Type a natural-language billing instruction or choose a quick sample below
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSmartGenerate(prompt);
          }}
          style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}
        >
          <input
            className="form-control"
            style={{ flex: 1, minWidth: 260 }}
            placeholder='e.g. "Bill Mehta Retail for 2 CRM licenses with 10% discount due in 30 days"'
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={isGenerating}>
            <ZapIcon size={15} />
            {isGenerating ? "Generating..." : "Generate Smart Bill"}
          </button>
        </form>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SMART_PROMPTS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              className={`filter-pill ${prompt === sample ? "active" : ""}`}
              onClick={() => runSmartGenerate(sample)}
            >
              Sample {idx + 1}: {sample.split(" for ")[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Automatic Live GST Calculator */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ marginBottom: 14 }}>
          <div>
            <div className="card-title">Automatic GST Calculator</div>
            <div className="card-subtitle">
              Real-time CGST, SGST &amp; IGST calculator — updates automatically as you type
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className={`filter-pill ${calcType === "exclusive" ? "active" : ""}`}
              onClick={() => setCalcType("exclusive")}
            >
              Exclusive (+GST)
            </button>
            <button
              type="button"
              className={`filter-pill ${calcType === "inclusive" ? "active" : ""}`}
              onClick={() => setCalcType("inclusive")}
            >
              Inclusive (Extract GST)
            </button>
          </div>
        </div>

        <div className="gst-calc-layout">
          <div className="gst-calc-inputs">
            <div>
              <label className="form-label" htmlFor="gst-item-name">Item / Service Label</label>
              <input
                id="gst-item-name"
                className="form-control"
                value={calcItemName}
                onChange={(e) => setCalcItemName(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                <label className="form-label" htmlFor="gst-amount">
                  {calcType === "exclusive" ? "Unit Base Price (₹)" : "Unit Gross Price (₹)"}
                </label>
                <input
                  id="gst-amount"
                  type="number"
                  min="0"
                  className="form-control"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="gst-qty">Quantity</label>
                <input
                  id="gst-qty"
                  type="number"
                  min="1"
                  className="form-control"
                  value={calcQty}
                  onChange={(e) => setCalcQty(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>GST Slab:</span>
                {["5", "12", "18", "28"].map((slab) => (
                  <button
                    key={slab}
                    type="button"
                    className={`filter-pill ${calcRate === slab ? "active" : ""}`}
                    onClick={() => setCalcRate(slab)}
                  >
                    {slab}%
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  className={`filter-pill ${calcTaxMode === "intra" ? "active" : ""}`}
                  onClick={() => setCalcTaxMode("intra")}
                >
                  Intra (CGST+SGST)
                </button>
                <button
                  type="button"
                  className={`filter-pill ${calcTaxMode === "inter" ? "active" : ""}`}
                  onClick={() => setCalcTaxMode("inter")}
                >
                  Inter (IGST)
                </button>
              </div>
            </div>
          </div>

          <div className="gst-calc-output">
            <div className="qr-decoded-row">
              <span>Taxable Value</span>
              <strong className="tabular">{formatINR(gstCalcResult.taxable)}</strong>
            </div>
            {calcTaxMode === "intra" ? (
              <>
                <div className="qr-decoded-row">
                  <span>CGST ({gstCalcResult.rate / 2}%)</span>
                  <strong className="tabular">{formatINR(gstCalcResult.cgst)}</strong>
                </div>
                <div className="qr-decoded-row">
                  <span>SGST ({gstCalcResult.rate / 2}%)</span>
                  <strong className="tabular">{formatINR(gstCalcResult.sgst)}</strong>
                </div>
              </>
            ) : (
              <div className="qr-decoded-row">
                <span>IGST ({gstCalcResult.rate}%)</span>
                <strong className="tabular">{formatINR(gstCalcResult.igst)}</strong>
              </div>
            )}
            <div className="qr-decoded-row">
              <span>Total GST Amount</span>
              <strong className="tabular" style={{ color: "var(--info)" }}>
                {formatINR(gstCalcResult.totalTax)}
              </strong>
            </div>
            <div className="qr-decoded-row" style={{ borderBottom: "none", fontSize: 15 }}>
              <span>Net Payable</span>
              <strong className="tabular" style={{ color: "var(--primary)", fontSize: 17 }}>
                {formatINR(gstCalcResult.grandTotal)}
              </strong>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: 6 }}
              onClick={addCalculatedToBill}
            >
              <PlusIcon size={15} /> Add Calculated Item to Smart Bill
            </button>
          </div>
        </div>
      </div>

      {/* Generated Smart Bill Preview + AI Compliance & Upsells */}
      <div className={`smart-hub-grid ${isGenerating ? "smart-fade-pulse" : "smart-bill-reveal"}`}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Live Smart Bill Breakdown</div>
              <div className="card-subtitle">
                Auto-matched customer, HSN items, segment discount &amp; GST calculation
              </div>
            </div>
            <span className="badge badge-sent">
              {draft.taxMode === "inter" ? "IGST Mode" : "CGST + SGST"}
            </span>
          </div>

          <div className="smart-customer-strip">
            <div>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Billed Customer</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {draft.customer?.company || draft.customer?.name || "No customer matched"}
              </div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {draft.customer
                  ? `${draft.customer.state || "State"} • GSTIN: ${draft.customer.gstin || "Unregistered"}`
                  : "Include a customer name in your prompt"}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>Due Date</div>
              <div style={{ fontWeight: 700 }}>{formatDate(draft.dueDate)}</div>
              {draft.segment && (
                <span className="badge badge-paid" style={{ marginTop: 4 }}>
                  {draft.segment.name}
                </span>
              )}
            </div>
          </div>

          <div style={{ display: "grid", gap: 10, margin: "14px 0" }}>
            {(draft.items || []).length === 0 ? (
              <div style={{ padding: 18, textAlign: "center", color: "var(--text-muted)" }}>
                No catalog products matched. Add an AI suggestion on the right or try a sample prompt.
              </div>
            ) : (
              draft.items.map((item) => (
                <div key={item.id} className="smart-line-item">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.name}</div>
                    <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                      HSN: {item.hsnCode || "—"} • Rate: {formatINR(item.rate)} • GST {item.gstRate}%
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      style={{ width: 68, padding: "5px 8px" }}
                      value={item.qty}
                      onChange={(e) => updateItemQty(item.id, e.target.value)}
                    />
                    <strong className="tabular" style={{ minWidth: 92, textAlign: "right" }}>
                      {formatINR(item.qty * item.rate)}
                    </strong>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="smart-totals-box">
            <div className="qr-decoded-row">
              <span>Subtotal</span>
              <strong className="tabular">{formatINR(totals.subtotal)}</strong>
            </div>
            <div className="qr-decoded-row">
              <span>Discount ({draft.discountPercent || 0}%)</span>
              <strong className="tabular">-{formatINR(totals.discountAmount)}</strong>
            </div>
            <div className="qr-decoded-row">
              <span>Total GST</span>
              <strong className="tabular">{formatINR(totals.totalTax)}</strong>
            </div>
            <div className="qr-decoded-row" style={{ borderBottom: "none", fontSize: 15 }}>
              <span>Grand Total</span>
              <strong className="tabular" style={{ color: "var(--primary)", fontSize: 17 }}>
                {formatINR(totals.grandTotal)}
              </strong>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => handleSaveSmartDoc("invoice", "tally")}
            >
              <ReceiptIcon size={15} /> Generate Tally Invoice
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ flex: 1 }}
              onClick={() => handleSaveSmartDoc("invoice", "tally", true)}
            >
              <SendIcon size={15} /> Tally Bill + WhatsApp
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleSaveSmartDoc("quotation")}
            >
              <FileTextIcon size={15} /> Save Quotation
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleGenerateFollowUp}
            >
              <MessageSquareIcon size={15} /> Auto WhatsApp Message
            </button>
          </div>

          {followUpPreview && (
            <div className="smart-log-item" style={{ marginTop: 14, whiteSpace: "pre-line" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                <strong style={{ fontSize: 12, color: "var(--primary)" }}>
                  Auto-Generated WhatsApp Bill Message:
                </strong>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const targetPhone = (draft.customer || customers[0])?.phone || "";
                      openWhatsAppChat(targetPhone, followUpPreview);
                      if (onNotify) onNotify("Opened WhatsApp with generated bill message.");
                    }}
                  >
                    <SendIcon size={13} /> Send on WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(followUpPreview);
                        if (onNotify) onNotify("WhatsApp bill message copied.");
                      } catch {
                        if (onNotify) onNotify("Copy failed.", "error");
                      }
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>
              <div style={{ fontSize: 12.5, marginTop: 4 }}>{followUpPreview}</div>
            </div>
          )}
        </div>

        {/* Right Column: AI Audit + Upsell Suggestions */}
        <div style={{ display: "grid", gap: 18 }}>
          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-title">AI GST &amp; Policy Audit</div>
                <div className="card-subtitle">Live compliance checks before billing</div>
              </div>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {auditAlerts.map((alert, idx) => (
                <div key={idx} className={`smart-audit-card ${alert.level}`}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, fontSize: 13 }}>
                    <CheckIcon size={14} />
                    <span>{alert.title}</span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 3 }}>
                    {alert.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-title">AI Recommended Add-Ons</div>
                <div className="card-subtitle">Frequently paired products for this customer</div>
              </div>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {upsellSuggestions.length === 0 ? (
                <div style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                  All catalog items are already included in this bill.
                </div>
              ) : (
                upsellSuggestions.map((prod) => (
                  <div key={prod.id} className="smart-log-item" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{prod.productName}</div>
                      <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                        {formatINR(prod.price)} • GST {prod.gstRate}%
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: "6px 10px", fontSize: 12 }}
                      onClick={() => addUpsellProduct(prod)}
                    >
                      <PlusIcon size={13} /> Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
