import { useState } from "react";
import { XIcon } from "./Icons";
import { formatINR, getInvoicePaymentSummary, todayISO } from "../utils/format";

export default function PaymentModal({ invoices, payments, initialInvoice, onSave, onClose }) {
  const unpaidInvoices = invoices.filter((inv) => getInvoicePaymentSummary(inv, payments).balance > 0);
  const defaultInv = initialInvoice || unpaidInvoices[0] || invoices[0];

  const [invoiceId, setInvoiceId] = useState(defaultInv ? String(defaultInv.id) : "");
  const selectedInvoice = invoices.find((inv) => String(inv.id) === String(invoiceId));
  const summary = selectedInvoice ? getInvoicePaymentSummary(selectedInvoice, payments) : { balance: 0 };

  const [amount, setAmount] = useState(summary.balance ? String(summary.balance) : "");
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState("UPI");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function handleInvoiceChange(val) {
    setInvoiceId(val);
    const inv = invoices.find((i) => String(i.id) === val);
    if (inv) {
      const s = getInvoicePaymentSummary(inv, payments);
      setAmount(String(s.balance || inv.grandTotal || ""));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedInvoice) {
      setError("Please select an invoice.");
      return;
    }
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError("Enter a valid payment amount greater than 0.");
      return;
    }
    onSave({
      id: Date.now(),
      invoiceId: selectedInvoice.id,
      invoiceNumber: selectedInvoice.number,
      customerName: selectedInvoice.customerCompany || selectedInvoice.customerName,
      amount: numAmount,
      date,
      method,
      reference: reference.trim() || `PAY-${Date.now().toString().slice(-6)}`,
      notes: notes.trim(),
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Record Payment</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <XIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "contents" }}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  background: "var(--danger-soft)",
                  color: "var(--danger)",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  marginBottom: "14px",
                  fontSize: "13px",
                }}
              >
                {error}
              </div>
            )}

            <div className="form-grid">
              <div className="field span-2">
                <label>Invoice *</label>
                <select
                  className="select"
                  value={invoiceId}
                  onChange={(e) => handleInvoiceChange(e.target.value)}
                >
                  <option value="">-- Select Invoice --</option>
                  {invoices.map((inv) => {
                    const s = getInvoicePaymentSummary(inv, payments);
                    return (
                      <option key={inv.id} value={inv.id}>
                        {inv.number} — {inv.customerCompany || inv.customerName} (Balance: {formatINR(s.balance)})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="field">
                <label>Amount Received (₹) *</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className="input tabular"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Payment Date</label>
                <input
                  type="date"
                  className="input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Payment Method</label>
                <select className="select" value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option value="UPI">UPI</option>
                  <option value="NEFT / Bank Transfer">NEFT / Bank Transfer</option>
                  <option value="Card">Credit / Debit Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div className="field">
                <label>Reference / Transaction ID</label>
                <input
                  className="input mono"
                  placeholder="e.g. UTR / UPI Ref"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              <div className="field span-2">
                <label>Notes</label>
                <input
                  className="input"
                  placeholder="Optional payment remarks"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success">
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
