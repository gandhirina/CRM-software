import { useRef, useState } from "react";
import {
  ArrowRightIcon,
  CreditCardIcon,
  DownloadIcon,
  MessageSquareIcon,
  PrinterIcon,
  SendIcon,
  XIcon,
} from "./Icons";
import { BRAND_COLORS, INVOICE_TEMPLATES } from "../data/demoData";
import InvoiceTemplateView from "./InvoiceTemplates";
import { getInvoicePaymentSummary } from "../utils/format";
import { exportElementToPDF } from "../utils/pdfExport";
import { generateWhatsAppBillMessage, openWhatsAppChat } from "../utils/whatsapp";

export default function DocumentPreviewModal({
  doc,
  type,
  initialTemplate,
  lang = "en",
  customer,
  settings,
  payments = [],
  onClose,
  onConvertToInvoice,
  onRecordPayment,
  onNotify,
}) {
  const [templateId, setTemplateId] = useState(
    initialTemplate || settings.defaultTemplate || "tally"
  );
  const [accentColor, setAccentColor] = useState(
    doc?.accentColor || settings.accentColor || "#000000"
  );
  const [downloading, setDownloading] = useState(false);
  const [showWhatsAppBox, setShowWhatsAppBox] = useState(false);
  const [waTone, setWaTone] = useState("bill");
  const [waPhone, setWaPhone] = useState("");
  const [waMessage, setWaMessage] = useState("");
  const sheetRef = useRef(null);

  if (!doc) return null;

  const isInvoice = type === "invoice";
  const isChallan = type === "challan";
  const paymentInfo = isInvoice ? getInvoicePaymentSummary(doc, payments) : null;
  const displayStatus = isInvoice ? paymentInfo.status : doc.status;

  function openInlineWhatsApp(tone = waTone) {
    const resolvedPhone = waPhone || customer?.phone || doc.customerPhone || "";
    const msg = generateWhatsAppBillMessage({
      doc,
      type,
      customer,
      settings,
      paymentInfo,
      mode: tone,
    });
    setWaPhone(resolvedPhone);
    setWaMessage(msg);
    setShowWhatsAppBox(true);
  }

  async function handleDownloadAndWhatsApp() {
    await handleDownloadPDF();
    const resolvedPhone = waPhone || customer?.phone || doc.customerPhone || "";
    const msg =
      waMessage ||
      generateWhatsAppBillMessage({ doc, type, customer, settings, paymentInfo, mode: waTone });
    openWhatsAppChat(resolvedPhone, msg);
  }

  async function handleDownloadPDF() {
    if (!sheetRef.current || downloading) return;
    setDownloading(true);
    try {
      const filename = `${doc.number || (isInvoice ? "invoice" : isChallan ? "challan" : "quotation")}.pdf`;
      await exportElementToPDF(sheetRef.current, filename, templateId === "compact");
      if (onNotify) {
        onNotify(`Downloaded ${filename}`);
      }
    } catch (err) {
      if (onNotify) {
        onNotify(err?.message || "Failed to generate PDF.", "error");
      }
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="modal-backdrop print-only-root" onClick={onClose}>
      <div className="modal modal-xl print-only-root" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h3 className="modal-title">
              {isInvoice ? "Tax Invoice / Bill" : isChallan ? "Delivery Challan" : "Quotation"} — {doc.number}
            </h3>
            <span className={`badge badge-${displayStatus.toLowerCase()}`}>{displayStatus}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            {!isInvoice && doc.status !== "Converted" && onConvertToInvoice && (
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => onConvertToInvoice(doc)}
              >
                <ArrowRightIcon size={14} /> Convert to Invoice
              </button>
            )}
            {isInvoice && paymentInfo.balance > 0 && onRecordPayment && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRecordPayment(doc)}
              >
                <CreditCardIcon size={14} /> Record Payment
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (showWhatsAppBox) {
                  setShowWhatsAppBox(false);
                } else {
                  openInlineWhatsApp(waTone);
                }
              }}
            >
              <MessageSquareIcon size={14} /> WhatsApp Bill
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => window.print()}
            >
              <PrinterIcon size={14} /> Print
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDownloadPDF}
              disabled={downloading}
            >
              <DownloadIcon size={14} /> {downloading ? "Generating PDF..." : "Download PDF"}
            </button>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <XIcon />
            </button>
          </div>
        </div>

        <div className="template-bar no-print">
          <div className="template-bar-group">
            <span className="template-bar-label">Design Template:</span>
            <div className="tabs">
              {INVOICE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`tab-btn ${templateId === tpl.id ? "active" : ""}`}
                  onClick={() => setTemplateId(tpl.id)}
                  title={tpl.desc}
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>

          <div className="template-bar-group">
            <span className="template-bar-label">Accent:</span>
            <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
              {BRAND_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`color-swatch ${accentColor === c.id ? "active" : ""}`}
                  style={{ background: c.id }}
                  title={c.name}
                  onClick={() => setAccentColor(c.id)}
                />
              ))}
            </div>
          </div>
        </div>

        {showWhatsAppBox && (
          <div
            className="no-print"
            style={{
              padding: "14px 18px",
              background: "var(--bg-subtle)",
              display: "grid",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <strong style={{ fontSize: "13px" }}>
                Auto-Generated WhatsApp Bill Message ({customer?.company || doc.customerCompany || doc.customerName})
              </strong>
              <div className="tabs">
                {[
                  { id: "bill", label: "Full Bill" },
                  { id: "friendly", label: "Reminder" },
                  { id: "urgent", label: "Urgent" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`tab-btn ${waTone === opt.id ? "active" : ""}`}
                    onClick={() => {
                      setWaTone(opt.id);
                      openInlineWhatsApp(opt.id);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label>WhatsApp Number</label>
                <input
                  className="input"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                />
              </div>
              <div className="field" style={{ display: "flex", alignItems: "flex-end", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    openWhatsAppChat(waPhone, waMessage);
                    if (onNotify) onNotify("Opened WhatsApp with generated bill message.");
                  }}
                >
                  <SendIcon size={13} /> Send WhatsApp
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={downloading}
                  onClick={handleDownloadAndWhatsApp}
                >
                  <DownloadIcon size={13} /> {downloading ? "Preparing PDF..." : "PDF + WhatsApp"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(waMessage);
                      if (onNotify) onNotify("WhatsApp message copied.");
                    } catch {
                      if (onNotify) onNotify("Copy failed.", "error");
                    }
                  }}
                >
                  Copy
                </button>
              </div>
            </div>
            <textarea
              className="textarea"
              rows={6}
              style={{ fontFamily: "var(--mono)", fontSize: "12px" }}
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
            />
          </div>
        )}

        <div className="modal-body print-only-root" style={{ padding: "8px 18px 20px" }}>
          <InvoiceTemplateView
            sheetRef={sheetRef}
            templateId={templateId}
            accentColor={accentColor}
            lang={lang}
            doc={doc}
            type={type}
            customer={customer}
            settings={settings}
            paymentInfo={paymentInfo}
          />
        </div>
      </div>
    </div>
  );
}
