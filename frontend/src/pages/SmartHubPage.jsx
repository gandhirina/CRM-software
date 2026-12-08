import { useMemo, useState } from "react";
import {
  CheckIcon,
  EyeIcon,
  LayersIcon,
  QrCodeIcon,
  SparklesIcon,
} from "../components/Icons";
import AINeuralCanvas from "../components/AINeuralCanvas";
import { CRM_PHASES } from "../data/demoData";
import { formatDate, formatINR, getInvoicePaymentSummary } from "../utils/format";

function QrMatrixSvg({ text = "INV", scanning = false }) {
  const size = 11;
  const seed = Array.from(String(text)).reduce((acc, ch) => acc + ch.charCodeAt(0), 17);

  const cells = useMemo(() => {
    const grid = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isFinder =
          (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const filled = isFinder
          ? !(
              (r === 1 && c === 1) ||
              (r === 1 && c === size - 2) ||
              (r === size - 2 && c === 1)
            )
          : (r * 13 + c * 7 + seed) % 5 < 2;
        if (filled) grid.push({ r, c });
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className={`qr-box-frame ${scanning ? "scanning" : ""}`}>
      <div className="qr-laser-line" />
      <svg width="136" height="136" viewBox={`0 0 ${size} ${size}`} aria-label="Invoice QR Code">
        <rect width={size} height={size} fill="#ffffff" rx="0.6" />
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.c + 0.12}
            y={cell.r + 0.12}
            width="0.78"
            height="0.78"
            rx="0.12"
            fill="#0f172a"
          />
        ))}
      </svg>
    </div>
  );
}

export default function SmartHubPage({
  activeTab = "qr",
  onTabChange,
  customers,
  invoices,
  payments,
  onNavigate,
  onPreviewInvoice,
  onRecordPayment,
  onNotify,
}) {
  const tab = activeTab === "phases" ? "phases" : "qr";
  const setTab = onTabChange;
  const [activePhaseId, setActivePhaseId] = useState("phase-1");

  // ===== QR INVOICE SCAN STATE =====
  const [selectedInvId, setSelectedInvId] = useState(() => invoices[0]?.id || "");
  const [qrQuery, setQrQuery] = useState("");
  const [isScanningQr, setIsScanningQr] = useState(false);

  const selectedInvoice = useMemo(() => {
    if (qrQuery.trim()) {
      const q = qrQuery.trim().toLowerCase();
      const match = invoices.find(
        (inv) =>
          (inv.number || "").toLowerCase().includes(q) ||
          (inv.customerCompany || "").toLowerCase().includes(q)
      );
      if (match) return match;
    }
    return invoices.find((inv) => inv.id === selectedInvId) || invoices[0] || null;
  }, [invoices, selectedInvId, qrQuery]);

  const selectedInvSummary = useMemo(() => {
    if (!selectedInvoice) return null;
    return getInvoicePaymentSummary(selectedInvoice, payments);
  }, [selectedInvoice, payments]);

  const triggerQrScan = () => {
    setIsScanningQr(true);
    setTimeout(() => {
      setIsScanningQr(false);
      if (selectedInvoice) {
        onNotify(`QR Verified: ${selectedInvoice.number} (${formatINR(selectedInvoice.grandTotal)})`);
      }
    }, 750);
  };

  const activePhase = CRM_PHASES.find((p) => p.id === activePhaseId) || CRM_PHASES[0];

  return (
    <div>
      {/* Animated AI Hero Strip */}
      <div className="hero-card" style={{ marginBottom: 20 }}>
        <AINeuralCanvas />
        <div className="hero-content" style={{ position: "relative", zIndex: 2 }}>
          <div className="hero-eyebrow">
            <SparklesIcon size={13} /> SmartDesk • Smart Hub
          </div>
          <h2 className="hero-title">
            QR Invoice Scan &amp; CRM Architecture Roadmap
          </h2>
          <p className="hero-desc">
            Connected live to your {customers.length} CRM customers and {invoices.length} GST
            invoices — plus all 6 implementation phases in one control center.
          </p>
        </div>
        <div className="hero-right" style={{ position: "relative", zIndex: 2 }}>
          <div className="hero-progress-box">
            <div className="hero-progress-top">
              <span>CRM Architecture</span>
              <strong>6 / 6 Phases Active</strong>
            </div>
            <div className="hero-progress-track">
              <div className="hero-progress-fill" style={{ width: "100%" }} />
            </div>
            <div style={{ fontSize: "11.5px", color: "#cbd5e1", marginTop: 8 }}>
              Basic CRM → GST Billing → Smart CRM → AI → UI → Pro Finish
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="filter-pills" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className={`filter-pill ${tab === "qr" ? "active" : ""}`}
          onClick={() => setTab("qr")}
        >
          <QrCodeIcon size={14} /> QR Invoice Scan
        </button>
        <button
          type="button"
          className={`filter-pill ${tab === "phases" ? "active" : ""}`}
          onClick={() => setTab("phases")}
        >
          <LayersIcon size={14} /> Phases 1–6 Roadmap
        </button>
      </div>

      {/* TAB 1: QR INVOICE SCAN */}
      {tab === "qr" && (
        <div className="smart-hub-grid">
          <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ width: "100%", display: "flex", gap: 8 }}>
              <input
                className="form-control"
                placeholder="Search or enter Invoice # (e.g. INV-2026-001)"
                value={qrQuery}
                onChange={(e) => setQrQuery(e.target.value)}
              />
              <button type="button" className="btn btn-primary" onClick={triggerQrScan}>
                <QrCodeIcon size={15} /> {isScanningQr ? "Scanning..." : "Scan QR"}
              </button>
            </div>

            {selectedInvoice ? (
              <>
                <QrMatrixSvg text={selectedInvoice.number} scanning={isScanningQr} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
                  {invoices.slice(0, 5).map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      className={`filter-pill ${selectedInvoice.id === inv.id ? "active" : ""}`}
                      onClick={() => {
                        setQrQuery("");
                        setSelectedInvId(inv.id);
                      }}
                    >
                      {inv.number}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ padding: 24, color: "var(--text-muted)" }}>
                Create an invoice first to generate and scan its GST QR code.
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Decoded GST QR Invoice</div>
                <div className="card-subtitle">Live status synced with Invoices &amp; Payments Ledger</div>
              </div>
              {selectedInvSummary && (
                <span
                  className={`badge ${
                    selectedInvSummary.status === "Paid"
                      ? "badge-paid"
                      : selectedInvSummary.status === "Overdue"
                        ? "badge-overdue"
                        : "badge-amber"
                  }`}
                >
                  {selectedInvSummary.status}
                </span>
              )}
            </div>

            {selectedInvoice && selectedInvSummary ? (
              <div style={{ display: "grid", gap: 10 }}>
                <div className="qr-decoded-row">
                  <span>Invoice Number</span>
                  <strong className="mono">{selectedInvoice.number}</strong>
                </div>
                <div className="qr-decoded-row">
                  <span>Customer</span>
                  <strong>{selectedInvoice.customerCompany || selectedInvoice.customerName}</strong>
                </div>
                <div className="qr-decoded-row">
                  <span>Invoice Date</span>
                  <strong>{formatDate(selectedInvoice.date)}</strong>
                </div>
                <div className="qr-decoded-row">
                  <span>Grand Total (incl. GST)</span>
                  <strong className="tabular">{formatINR(selectedInvoice.grandTotal)}</strong>
                </div>
                <div className="qr-decoded-row">
                  <span>Paid Amount</span>
                  <strong className="tabular" style={{ color: "var(--success)" }}>
                    {formatINR(selectedInvSummary.paid)}
                  </strong>
                </div>
                <div className="qr-decoded-row" style={{ borderBottom: "none" }}>
                  <span>Balance Due</span>
                  <strong className="tabular" style={{ color: "var(--warning)" }}>
                    {formatINR(selectedInvSummary.balance)}
                  </strong>
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => onPreviewInvoice(selectedInvoice)}
                  >
                    <EyeIcon size={15} /> Preview PDF
                  </button>
                  {selectedInvSummary.balance > 0 && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => onRecordPayment(selectedInvoice)}
                    >
                      Record Payment
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No invoice selected.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PHASES 1-6 ARCHITECTURE */}
      {tab === "phases" && (
        <div style={{ display: "grid", gap: 18 }}>
          <div className="phases-grid-dash">
            {CRM_PHASES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`phase-dash-card ${activePhaseId === p.id ? "active" : ""}`}
                onClick={() => setActivePhaseId(p.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span className="badge badge-sent">{p.phase}</span>
                  <span className="badge badge-paid">Active</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{p.title}</div>
                <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>{p.subtitle}</div>
              </button>
            ))}
          </div>

          <div className="card" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 18 }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span className="badge badge-sent">{activePhase.phase}</span>
                <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>{activePhase.title}</h3>
              </div>
              <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginBottom: 10 }}>
                {activePhase.details}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {activePhase.items.map((item) => (
                  <span key={item} className="badge badge-paid">
                    <CheckIcon size={12} /> {item}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate(activePhase.targetPage)}
            >
              Open {activePhase.title} Module →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
