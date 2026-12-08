import { useState, useMemo } from "react";
import { CreditCardIcon, PlusIcon, SearchIcon, TrashIcon } from "../components/Icons";
import { formatDate, formatINR, getInvoicePaymentSummary } from "../utils/format";

export default function PaymentsPage({ invoices, payments, onOpenPaymentModal, onDeletePayment }) {
  const [search, setSearch] = useState("");

  const totalCollected = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalOutstanding = invoices.reduce(
    (sum, inv) => sum + getInvoicePaymentSummary(inv, payments).balance,
    0
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        (p.invoiceNumber || "").toLowerCase().includes(q) ||
        (p.customerName || "").toLowerCase().includes(q) ||
        (p.method || "").toLowerCase().includes(q) ||
        (p.reference || "").toLowerCase().includes(q)
    );
  }, [payments, search]);

  return (
    <div>
      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Received</span>
            <div className="kpi-icon green">
              <CreditCardIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(totalCollected)}</div>
          <div className="kpi-meta">{payments.length} payment entries</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Outstanding Receivables</span>
            <div className="kpi-icon amber">
              <CreditCardIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(totalOutstanding)}</div>
          <div className="kpi-meta">Across {invoices.length} invoices</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Collection Rate</span>
            <div className="kpi-icon blue">
              <CreditCardIcon />
            </div>
          </div>
          <div className="kpi-value tabular">
            {totalCollected + totalOutstanding > 0
              ? `${Math.round((totalCollected / (totalCollected + totalOutstanding)) * 100)}%`
              : "0%"}
          </div>
          <div className="kpi-meta">Share of billed revenue collected</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <SearchIcon />
            <input
              className="search-input"
              placeholder="Search invoice #, customer, UTR ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onOpenPaymentModal(null)}
          disabled={invoices.length === 0}
        >
          <PlusIcon /> Record Payment
        </button>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CreditCardIcon size={22} />
            </div>
            <div className="empty-title">No payments recorded yet</div>
            <div className="empty-desc">
              {invoices.length === 0
                ? "Create an invoice first, then record full or partial payments against it."
                : "Record UPI, NEFT, cash, or card settlements to keep invoice balances up to date."}
            </div>
            {invoices.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={() => onOpenPaymentModal(null)}>
                <PlusIcon /> Record First Payment
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Invoice #</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="tabular">{formatDate(p.date)}</td>
                    <td className="mono" style={{ fontWeight: 600 }}>
                      {p.invoiceNumber}
                    </td>
                    <td>
                      <div className="cell-main">{p.customerName}</div>
                      {p.notes && <div className="cell-sub">{p.notes}</div>}
                    </td>
                    <td>
                      <span className="badge badge-sent">{p.method}</span>
                    </td>
                    <td className="mono">{p.reference}</td>
                    <td className="text-right tabular" style={{ fontWeight: 700, color: "var(--success)" }}>
                      {formatINR(p.amount)}
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete payment record"
                        onClick={() => onDeletePayment(p.id)}
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
