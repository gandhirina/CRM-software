import { useState, useMemo } from "react";
import {
  EditIcon,
  FileTextIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
  XIcon,
} from "../components/Icons";
import { formatINR } from "../utils/format";

const EMPTY_FORM = {
  name: "",
  company: "",
  email: "",
  phone: "",
  gstin: "",
  state: "Maharashtra",
  address: "",
};

export default function CustomersPage({
  customers,
  invoices,
  onSaveCustomer,
  onDeleteCustomer,
  onCreateQuoteFor,
  onCreateInvoiceFor,
}) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const billedByCustomer = useMemo(() => {
    const map = {};
    for (const inv of invoices) {
      map[inv.customerId] = (map[inv.customerId] || 0) + (Number(inv.grandTotal) || 0);
    }
    return map;
  }, [invoices]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(q) ||
        (c.company || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (c.gstin || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditingId(c.id);
    setForm({
      name: c.name || "",
      company: c.company || "",
      email: c.email || "",
      phone: c.phone || "",
      gstin: c.gstin || "",
      state: c.state || "",
      address: c.address || "",
    });
    setError("");
    setModalOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Name, email, and phone number are required.");
      return;
    }
    onSaveCustomer({
      id: editingId || Date.now(),
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      gstin: form.gstin.trim().toUpperCase(),
      state: form.state.trim(),
      address: form.address.trim(),
    });
    setModalOpen(false);
  }

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <SearchIcon />
            <input
              className="search-input"
              placeholder="Search customers, company, GSTIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <PlusIcon /> Add Customer
        </button>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <UsersIcon size={22} />
            </div>
            <div className="empty-title">
              {customers.length === 0 ? "No customers yet" : "No matching customers"}
            </div>
            <div className="empty-desc">
              {customers.length === 0
                ? "Add your clients with their GSTIN and billing address to start generating quotations and invoices."
                : "Try adjusting your search query."}
            </div>
            {customers.length === 0 && (
              <button type="button" className="btn btn-primary" onClick={openNew}>
                <PlusIcon /> Add First Customer
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company &amp; Contact</th>
                  <th>Contact Info</th>
                  <th>GSTIN &amp; State</th>
                  <th className="text-right">Total Billed</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const label = c.company || c.name;
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="cell-main">{label}</div>
                        <div className="cell-sub">{c.company ? c.name : "Individual Client"}</div>
                      </td>
                    <td>
                      <div className="cell-main" style={{ fontWeight: 500 }}>
                        {c.email}
                      </div>
                      <div className="cell-sub tabular">{c.phone}</div>
                    </td>
                    <td>
                      <div className="cell-main mono">{c.gstin || "Unregistered"}</div>
                      <div className="cell-sub">{c.state || "—"}</div>
                    </td>
                    <td className="text-right tabular" style={{ fontWeight: 600 }}>
                      {formatINR(billedByCustomer[c.id] || 0)}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="New Quotation"
                          onClick={() => onCreateQuoteFor(c.id)}
                        >
                          <FileTextIcon size={13} /> Quote
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          title="New Invoice"
                          onClick={() => onCreateInvoiceFor(c.id)}
                        >
                          <ReceiptIcon size={13} /> Invoice
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Customer"
                          onClick={() => openEdit(c)}
                        >
                          <EditIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete Customer"
                          onClick={() => onDeleteCustomer(c.id)}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editingId ? "Edit Customer" : "Add New Customer"}</h3>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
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
                  <div className="field">
                    <label>Contact Person Name *</label>
                    <input
                      className="input"
                      placeholder="e.g. Aarav Mehta"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Company / Business Name</label>
                    <input
                      className="input"
                      placeholder="e.g. Mehta Distributors"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      className="input"
                      placeholder="accounts@company.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Phone Number *</label>
                    <input
                      className="input"
                      placeholder="+91 98XXXXXXXX"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>GSTIN</label>
                    <input
                      className="input mono"
                      placeholder="27AABCU9603R1ZM"
                      value={form.gstin}
                      onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>State (for CGST/SGST vs IGST)</label>
                    <input
                      className="input"
                      placeholder="e.g. Maharashtra"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </div>
                  <div className="field span-2">
                    <label>Billing Address</label>
                    <textarea
                      className="textarea"
                      placeholder="Street, Area, City, PIN Code"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Update Customer" : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
