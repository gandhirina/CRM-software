import { useState } from "react";
import { BRAND_COLORS, INVOICE_TEMPLATES } from "../data/demoData";
import { CheckIcon, DownloadIcon, SparklesIcon, TrashIcon } from "../components/Icons";

export default function SettingsPage({
  settings,
  onSaveSettings,
  onLoadDemo,
  onExportBackup,
  onResetAll,
}) {
  const [form, setForm] = useState(settings);

  function handleSubmit(e) {
    e.preventDefault();
    onSaveSettings(form);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <form className="panel" onSubmit={handleSubmit}>
        <div className="panel-header">
          <div>
            <div className="panel-title">Business &amp; Tax Profile</div>
            <div className="panel-subtitle">
              Shown on all printed Quotations and Tax Invoices
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            <CheckIcon /> Save Settings
          </button>
        </div>

        <div className="panel-body">
          <div className="form-grid">
            <div className="field">
              <label>Company / Trade Name</label>
              <input
                className="input"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Tagline / Subtitle</label>
              <input
                className="input"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div className="field">
              <label>GSTIN</label>
              <input
                className="input mono"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>PAN</label>
              <input
                className="input mono"
                value={form.pan}
                onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>Business Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Business Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Home State (for Intra-State GST)</label>
              <input
                className="input"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Address</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <div style={{ margin: "22px 0" }} />

          <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "14px" }}>
            Bank, UPI &amp; Document Numbering
          </div>

          <div className="form-grid">
            <div className="field">
              <label>Bank &amp; Branch Name</label>
              <input
                className="input"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Account Number</label>
              <input
                className="input mono"
                value={form.accountNumber}
                onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
              />
            </div>
            <div className="field">
              <label>IFSC Code</label>
              <input
                className="input mono"
                value={form.ifsc}
                onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>UPI ID</label>
              <input
                className="input"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Quotation Prefix</label>
              <input
                className="input mono"
                value={form.quotationPrefix}
                onChange={(e) => setForm({ ...form, quotationPrefix: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>Delivery Challan Prefix</label>
              <input
                className="input mono"
                value={form.challanPrefix || "DC"}
                onChange={(e) => setForm({ ...form, challanPrefix: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>Invoice Prefix</label>
              <input
                className="input mono"
                value={form.invoicePrefix}
                onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
              />
            </div>
            <div className="field">
              <label>Default Invoice / Bill Template</label>
              <select
                className="select"
                value={form.defaultTemplate || "tally"}
                onChange={(e) => setForm({ ...form, defaultTemplate: e.target.value })}
              >
                {INVOICE_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} — {tpl.desc}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Brand Accent Color</label>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", paddingTop: "6px" }}>
                {BRAND_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`color-swatch ${
                      (form.accentColor || "#000000") === c.id ? "active" : ""
                    }`}
                    style={{ background: c.id }}
                    title={c.name}
                    onClick={() => setForm({ ...form, accentColor: c.id })}
                  />
                ))}
              </div>
            </div>
            <div className="field span-2">
              <label>Default Terms &amp; Conditions</label>
              <textarea
                className="textarea"
                rows={4}
                value={form.defaultTerms}
                onChange={(e) => setForm({ ...form, defaultTerms: e.target.value })}
              />
            </div>
          </div>
        </div>
      </form>

      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">Workspace Data Management</div>
            <div className="panel-subtitle">
              All CRM records are stored locally in your browser
            </div>
          </div>
        </div>
        <div className="panel-body" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-secondary" onClick={onLoadDemo}>
            <SparklesIcon /> Load Sample CRM Data
          </button>
          <button type="button" className="btn btn-secondary" onClick={onExportBackup}>
            <DownloadIcon /> Download JSON Backup
          </button>
          <button type="button" className="btn btn-danger-ghost" onClick={onResetAll}>
            <TrashIcon /> Clear All Records
          </button>
        </div>
      </div>
    </div>
  );
}
