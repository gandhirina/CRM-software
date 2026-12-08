import { useEffect, useRef, useState } from "react";
import { BotIcon, CheckIcon, SparklesIcon, ZapIcon } from "./Icons";
import { formatINR, getInvoicePaymentSummary } from "../utils/format";
import { getTranslations } from "../utils/translations";

const QUICK_ASKS = [
  "Total billed & pending?",
  "Unpaid or overdue invoices?",
  "Calculate 18% GST on 50000",
  "Scan invoice QR code?",
  "Summarize sales pipeline",
];

function buildAiAnswer(query, { customers, products, quotations, invoices, payments, pipeline }) {
  const q = query.toLowerCase();

  // 1. Live GST Math query (e.g. "calculate 18% gst on 50000" or "gst 12% 25000")
  const gstNums = q.match(/(\d+(?:\.\d+)?)/g);
  if ((q.includes("gst") || q.includes("tax") || q.includes("calculate")) && gstNums && gstNums.length >= 1) {
    let rate = 18;
    let amount = Number(gstNums[0]);
    if (gstNums.length >= 2) {
      const n1 = Number(gstNums[0]);
      const n2 = Number(gstNums[1]);
      if (n1 <= 40 && n2 > 40) {
        rate = n1;
        amount = n2;
      } else if (n2 <= 40 && n1 > 40) {
        rate = n2;
        amount = n1;
      } else {
        amount = Math.max(n1, n2);
        rate = Math.min(n1, n2);
      }
    }
    const gstAmt = (amount * rate) / 100;
    const total = amount + gstAmt;
    return {
      text: `Automatic GST Breakdown at ${rate}% on ${formatINR(amount)}:\n• Taxable Value: ${formatINR(amount)}\n• CGST (${rate / 2}%) + SGST (${rate / 2}%): ${formatINR(gstAmt / 2)} each\n• IGST (${rate}%): ${formatINR(gstAmt)}\n• Grand Total: ${formatINR(total)}`,
      action: { label: "Open Auto GST Calculator", page: "SmartBilling" },
    };
  }

  // 2. Overdue / Unpaid Invoices
  if (q.includes("unpaid") || q.includes("overdue") || q.includes("pending") || q.includes("due")) {
    const unpaid = invoices
      .map((inv) => ({ inv, summary: getInvoicePaymentSummary(inv, payments) }))
      .filter((x) => x.summary.balance > 0);

    if (unpaid.length === 0) {
      return {
        text: "Great news! All invoices in SmartDesk are settled in full.",
        action: { label: "View Invoices", page: "Invoices" },
      };
    }

    const totalDue = unpaid.reduce((s, x) => s + x.summary.balance, 0);
    const lines = unpaid
      .slice(0, 3)
      .map(
        (x) =>
          `• ${x.inv.number} (${x.inv.customerCompany || x.inv.customerName}): ${formatINR(
            x.summary.balance
          )} [${x.summary.status}]`
      )
      .join("\n");

    return {
      text: `You have ${unpaid.length} unpaid invoice(s) totaling ${formatINR(totalDue)}:\n${lines}`,
      action: { label: "Open Payments Ledger", page: "Payments" },
    };
  }

  // 3. Revenue / Billed / Summary
  if (q.includes("revenue") || q.includes("billed") || q.includes("total") || q.includes("summary")) {
    const totalInvoiced = invoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0);
    const totalPaid = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    return {
      text: `Live Revenue Summary:\n• Total Billed: ${formatINR(totalInvoiced)} (${invoices.length} invoices)\n• Payments Collected: ${formatINR(totalPaid)}\n• Customers: ${customers.length} • Catalog Items: ${products.length} • Quotations: ${quotations.length}`,
      action: { label: "Open Reports", page: "Reports" },
    };
  }

  // 4. Sales Pipeline
  if (q.includes("pipeline") || q.includes("deal") || q.includes("lead")) {
    const openDeals = pipeline.filter((d) => d.stage !== "Won");
    const openVal = openDeals.reduce((s, d) => s + (Number(d.value) || 0), 0);
    return {
      text: `Sales Pipeline Status:\n• Active Deals: ${openDeals.length} (Value: ${formatINR(openVal)})\n• Won Deals: ${pipeline.length - openDeals.length}\nTip: Convert ready deals directly into quotations from the Pipeline board.`,
      action: { label: "Open Sales Pipeline", page: "Pipeline" },
    };
  }

  // 5. Smart Billing / QR help
  if (q.includes("qr") || q.includes("scan")) {
    return {
      text: "You can scan any GST invoice QR code inside Smart Hub → QR Invoice Scan to decode GSTIN, tax splits, and record instant payments.",
      action: { label: "Open QR Invoice Scan", smartTab: "qr" },
    };
  }

  return {
    text: `I’m SmartDesk AI! Ask me anything about your ${customers.length} customers, ${invoices.length} invoices, GST math (e.g. "Calculate 18% GST on 50000"), unpaid balances, WhatsApp bills, or sales pipeline.`,
    action: { label: "Try Smart Billing", page: "SmartBilling" },
  };
}

export default function AIChatWidget({
  customers,
  products,
  quotations,
  invoices,
  payments,
  pipeline,
  lang = "en",
  onNavigate,
  onOpenSmartHub,
}) {
  const t = getTranslations(lang);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "init-1",
      role: "ai",
      text: "Hi! I’m SmartDesk AI Copilot. Ask me anything about your invoices, GST calculations, WhatsApp billing, or sales pipeline.",
    },
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, open]);

  const askQuestion = (raw) => {
    const text = raw.trim();
    if (!text || isTyping) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text }]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const answer = buildAiAnswer(text, {
        customers,
        products,
        quotations,
        invoices,
        payments,
        pipeline,
      });
      setMessages((prev) => [
        ...prev,
        { id: `ai-${Date.now()}`, role: "ai", text: answer.text, action: answer.action },
      ]);
      setIsTyping(false);
    }, 360);
  };

  return (
    <div className="ai-chatbox-root no-print">
      {open && (
        <div className="ai-chatbox-panel" role="dialog" aria-label="SmartDesk AI Chatbox">
          <div className="ai-chatbox-header">
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <div className="ai-chatbox-badge">
                <BotIcon size={17} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: "#fff" }}>
                  Ask SmartDesk AI
                </div>
                <div style={{ fontSize: 11, color: "#cbd5e1" }}>
                  Connected to live CRM &amp; GST data
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-glass"
              style={{ padding: "4px 10px", fontSize: 11.5 }}
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="ai-chatbox-body">
            {messages.map((m) => (
              <div key={m.id} className={`chatbox-msg ${m.role}`}>
                <div className="chatbox-bubble">
                  <div style={{ whiteSpace: "pre-line" }}>{m.text}</div>
                  {m.action && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ marginTop: 8, padding: "5px 10px", fontSize: 11.5 }}
                      onClick={() => {
                        if (m.action.smartTab) {
                          onOpenSmartHub(m.action.smartTab);
                        } else if (m.action.page) {
                          onNavigate(m.action.page);
                        }
                        setOpen(false);
                      }}
                    >
                      {m.action.label} →
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chatbox-msg ai">
                <div className="chatbox-bubble" style={{ display: "inline-flex", gap: 4 }}>
                  <span className="chat-dot" />
                  <span className="chat-dot" />
                  <span className="chat-dot" />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-chatbox-chips">
            {QUICK_ASKS.map((chip) => (
              <button
                key={chip}
                type="button"
                className="chatbox-chip"
                onClick={() => askQuestion(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            className="ai-chatbox-form"
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
          >
            <input
              className="form-control"
              placeholder="Ask something about CRM, GST, clients..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!input.trim() || isTyping}>
              <ZapIcon size={14} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="ai-chatbox-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle AI Chatbox"
      >
        <SparklesIcon size={17} />
        <span>{open ? t.hideAiChat : t.askAiChat}</span>
        <CheckIcon size={13} />
      </button>
    </div>
  );
}
