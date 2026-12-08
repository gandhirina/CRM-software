import { useMemo, useRef, useState } from "react";
import { DownloadIcon, MessageSquareIcon, SendIcon, XIcon } from "./Icons";
import InvoiceTemplateView from "./InvoiceTemplates";
import { formatINR, getInvoicePaymentSummary } from "../utils/format";
import { exportElementToPDF } from "../utils/pdfExport";
import {
  generateBatchWhatsAppBills,
  generateWhatsAppBillMessage,
  openWhatsAppChat,
} from "../utils/whatsapp";

/**
 * Automatic WhatsApp bill & message generator modal supporting both single invoices
 * and batch generation across all customer companies, with Tally PDF export.
 */
export default function WhatsAppBillModal({
  isOpen,
  mode = "single",
  docType = "invoice",
  initialDoc = null,
  docs = [],
  customers = [],
  payments = [],
  settings = {},
  lang = "en",
  onClose,
  onNotify,
}) {
  const isInvoice = docType === "invoice";
  const resolvedDoc = initialDoc || docs[0] || null;
  const initialCustomer = resolvedDoc
    ? customers.find((c) => String(c.id) === String(resolvedDoc.customerId)) || null
    : null;
  const initialPayInfo =
    resolvedDoc && isInvoice ? getInvoicePaymentSummary(resolvedDoc, payments) : null;

  const [viewMode, setViewMode] = useState(mode === "batch" ? "batch" : "single");
  const [selectedDocId, setSelectedDocId] = useState(resolvedDoc?.id ? String(resolvedDoc.id) : "");
  const [msgTone, setMsgTone] = useState("bill");
  const [onlyPending, setOnlyPending] = useState(false);
  const [phoneOverride, setPhoneOverride] = useState(
    initialCustomer?.phone || resolvedDoc?.customerPhone || ""
  );
  const [customMessage, setCustomMessage] = useState(() =>
    resolvedDoc
      ? generateWhatsAppBillMessage({
          doc: resolvedDoc,
          type: docType,
          customer: initialCustomer,
          settings,
          paymentInfo: initialPayInfo,
          mode: "bill",
        })
      : ""
  );
  const [pdfTargetDoc, setPdfTargetDoc] = useState(resolvedDoc);
  const [exporting, setExporting] = useState(false);
  const hiddenSheetRef = useRef(null);

  const activeDoc = useMemo(() => {
    const found = docs.find((d) => String(d.id) === String(selectedDocId));
    return found || resolvedDoc;
  }, [docs, selectedDocId, resolvedDoc]);

  const activeCustomer = useMemo(
    () =>
      activeDoc
        ? customers.find((c) => String(c.id) === String(activeDoc.customerId)) || null
        : null,
    [activeDoc, customers]
  );

  const activePaymentInfo = useMemo(
    () => (activeDoc && isInvoice ? getInvoicePaymentSummary(activeDoc, payments) : null),
    [activeDoc, isInvoice, payments]
  );

  const batchEntries = useMemo(
    () =>
      generateBatchWhatsAppBills({
        docs,
        type: docType,
        customers,
        settings,
        payments,
        onlyPending,
        mode: msgTone,
      }),
    [docs, docType, customers, settings, payments, onlyPending, msgTone]
  );

  if (!isOpen) return null;

  function syncDraftForDoc(targetDoc, nextTone = msgTone) {
    if (!targetDoc) return;
    const cust = customers.find((c) => String(c.id) === String(targetDoc.customerId)) || null;
    const payInfo = isInvoice ? getInvoicePaymentSummary(targetDoc, payments) : null;
    setSelectedDocId(String(targetDoc.id));
    setPdfTargetDoc(targetDoc);
    setPhoneOverride(cust?.phone || targetDoc.customerPhone || "");
    setCustomMessage(
      generateWhatsAppBillMessage({
        doc: targetDoc,
        type: docType,
        customer: cust,
        settings,
        paymentInfo: payInfo,
        mode: nextTone,
      })
    );
  }

  async function handleCopyText(text, label = "WhatsApp bill message copied.") {
    try {
      await navigator.clipboard.writeText(text);
      if (onNotify) onNotify(label);
    } catch {
      if (onNotify) onNotify("Copy failed — select and copy text manually.", "error");
    }
  }

  async function handleExportAndSend(targetDoc, targetPhone, targetMessage) {
    if (!targetDoc || exporting) return;
    setPdfTargetDoc(targetDoc);
    setExporting(true);
    try {
      // Allow React to flush hidden Tally sheet for targetDoc before capture
      await new Promise((resolve) => setTimeout(resolve, 120));
      if (hiddenSheetRef.current) {
        const filename = `${targetDoc.number || "Tally-Bill"}.pdf`;
        await exportElementToPDF(hiddenSheetRef.current, filename, false);
        if (onNotify) {
          onNotify(`Downloaded ${filename} and opened WhatsApp for ${targetDoc.customerCompany || targetDoc.customerName}.`);
        }
      }
      openWhatsAppChat(targetPhone, targetMessage);
    } catch (err) {
      if (onNotify) onNotify(err?.message || "Failed to generate Tally PDF.", "error");
    } finally {
      setExporting(false);
    }
  }

  const pdfCustomer = pdfTargetDoc
    ? customers.find((c) => String(c.id) === String(pdfTargetDoc.customerId)) || null
    : null;
  const pdfPaymentInfo =
    pdfTargetDoc && isInvoice ? getInvoicePaymentSummary(pdfTargetDoc, payments) : null;

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <MessageSquareIcon size={18} />
            <h3 className="modal-title">Auto WhatsApp Message &amp; Tally Bill Generator</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${viewMode === "single" ? "active" : ""}`}
                onClick={() => setViewMode("single")}
              >
                Single Bill
              </button>
              <button
                type="button"
                className={`tab-btn ${viewMode === "batch" ? "active" : ""}`}
                onClick={() => setViewMode("batch")}
              >
                All Companies ({batchEntries.length})
              </button>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <XIcon />
            </button>
          </div>
        </div>

        <div className="modal-body">
          {viewMode === "single" ? (
            !activeDoc ? (
              <div style={{ padding: "24px", textAlign: "center", color: "var(--text-muted)" }}>
                Create an invoice or quotation first to auto-generate a WhatsApp bill.
              </div>
            ) : (
              <div>
                <div className="form-grid" style={{ marginBottom: "14px" }}>
                  <div className="field">
                    <label>Select Company / Document</label>
                    <select
                      className="select"
                      value={selectedDocId}
                      onChange={(e) => {
                        const found = docs.find((d) => String(d.id) === e.target.value);
                        if (found) syncDraftForDoc(found, msgTone);
                      }}
                    >
                      {docs.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.number} — {d.customerCompany || d.customerName} ({formatINR(d.grandTotal)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label>WhatsApp Customer Number</label>
                    <input
                      className="input"
                      placeholder="+91 98XXXXXXXX"
                      value={phoneOverride}
                      onChange={(e) => setPhoneOverride(e.target.value)}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginBottom: "12px",
                  }}
                >
                  <div className="tabs">
                    {[
                      { id: "bill", label: "Full Tally Bill" },
                      { id: "friendly", label: "Friendly Reminder" },
                      { id: "urgent", label: "Urgent Payment" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`tab-btn ${msgTone === opt.id ? "active" : ""}`}
                        onClick={() => {
                          setMsgTone(opt.id);
                          setCustomMessage(
                            generateWhatsAppBillMessage({
                              doc: activeDoc,
                              type: docType,
                              customer: activeCustomer,
                              settings,
                              paymentInfo: activePaymentInfo,
                              mode: opt.id,
                            })
                          );
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ fontSize: "12.5px", color: "var(--text-secondary)" }}>
                    Total: <strong>{formatINR(activeDoc.grandTotal)}</strong>
                    {isInvoice && activePaymentInfo && (
                      <span> • Balance Due: <strong>{formatINR(activePaymentInfo.balance)}</strong></span>
                    )}
                  </div>
                </div>

                <div className="field">
                  <label>Auto-Generated WhatsApp Message (Editable)</label>
                  <textarea
                    className="textarea"
                    rows={12}
                    style={{ fontFamily: "var(--mono)", fontSize: "12px", lineHeight: 1.5 }}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                  />
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      openWhatsAppChat(phoneOverride, customMessage);
                      if (onNotify) onNotify(`Opened WhatsApp for ${activeDoc.customerCompany || activeDoc.customerName}.`);
                    }}
                  >
                    <SendIcon size={14} /> Send Message on WhatsApp
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={exporting}
                    onClick={() => handleExportAndSend(activeDoc, phoneOverride, customMessage)}
                  >
                    <DownloadIcon size={14} />{" "}
                    {exporting ? "Generating Tally PDF..." : "Download Tally PDF + WhatsApp"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleCopyText(customMessage)}
                  >
                    Copy Message
                  </button>
                </div>
              </div>
            )
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "14px",
                }}
              >
                <div className="tabs">
                  <button
                    type="button"
                    className={`tab-btn ${msgTone === "bill" ? "active" : ""}`}
                    onClick={() => setMsgTone("bill")}
                  >
                    Full Tally Bill
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${msgTone === "friendly" ? "active" : ""}`}
                    onClick={() => setMsgTone("friendly")}
                  >
                    Friendly Reminder
                  </button>
                  <button
                    type="button"
                    className={`tab-btn ${msgTone === "urgent" ? "active" : ""}`}
                    onClick={() => setMsgTone("urgent")}
                  >
                    Urgent Due
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  {isInvoice && (
                    <button
                      type="button"
                      className={`tab-btn ${onlyPending ? "active" : ""}`}
                      onClick={() => setOnlyPending((prev) => !prev)}
                    >
                      {onlyPending ? "Showing Pending / Due Only" : "Showing All Companies"}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      handleCopyText(
                        batchEntries.map((b) => b.message).join("\n\n---\n\n"),
                        `Copied ${batchEntries.length} WhatsApp bill messages.`
                      )
                    }
                  >
                    Copy All ({batchEntries.length})
                  </button>
                </div>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Doc #</th>
                      <th>Company &amp; Phone</th>
                      <th className="text-right">Amount</th>
                      <th className="text-right">WhatsApp Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batchEntries.map((entry) => (
                      <tr key={entry.doc.id}>
                        <td className="mono">{entry.doc.number}</td>
                        <td>
                          <div className="cell-main">
                            {entry.doc.customerCompany || entry.doc.customerName}
                          </div>
                          <div className="cell-sub">{entry.phone || "No phone saved"}</div>
                        </td>
                        <td className="text-right tabular">
                          <div className="cell-main">{formatINR(entry.doc.grandTotal)}</div>
                          {isInvoice && entry.paymentInfo && entry.paymentInfo.balance > 0 && (
                            <div className="cell-sub">
                              Due: {formatINR(entry.paymentInfo.balance)}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                handleCopyText(
                                  entry.message,
                                  `Copied WhatsApp bill for ${entry.doc.customerCompany || entry.doc.customerName}.`
                                )
                              }
                            >
                              Copy
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={exporting}
                              onClick={() =>
                                handleExportAndSend(entry.doc, entry.phone, entry.message)
                              }
                            >
                              <DownloadIcon size={13} /> PDF + WA
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                openWhatsAppChat(entry.phone, entry.message);
                                if (onNotify) {
                                  onNotify(
                                    `Opened WhatsApp for ${entry.doc.customerCompany || entry.doc.customerName}.`
                                  );
                                }
                              }}
                            >
                              <SendIcon size={13} /> Send WhatsApp
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Off-screen Tally invoice container for 1-click PDF generation during WhatsApp send */}
      {pdfTargetDoc && (
        <div
          style={{
            position: "fixed",
            left: "-99999px",
            top: 0,
            width: "820px",
            background: "#ffffff",
            pointerEvents: "none",
          }}
          aria-hidden="true"
        >
          <InvoiceTemplateView
            sheetRef={hiddenSheetRef}
            templateId="tally"
            accentColor={settings.accentColor || "#000000"}
            lang={lang}
            doc={pdfTargetDoc}
            type={docType}
            customer={pdfCustomer}
            settings={settings}
            paymentInfo={pdfPaymentInfo}
          />
        </div>
      )}
    </div>
  );
}
