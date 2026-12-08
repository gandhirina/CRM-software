import { useState, useMemo } from "react";
import { EditIcon, PackageIcon, PlusIcon, SearchIcon, TrashIcon, XIcon } from "../components/Icons";
import { formatINR } from "../utils/format";

const EMPTY_PRODUCT = {
  productName: "",
  hsnCode: "",
  unit: "Unit",
  price: "",
  gstRate: "18",
  isRegular: true,
  description: "",
};

export default function ProductsPage({ products, onSaveProduct, onDeleteProduct }) {
  const [search, setSearch] = useState("");
  const [gstFilter, setGstFilter] = useState("ALL");
  const [regularOnly, setRegularOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (regularOnly && !p.isRegular) return false;
      if (gstFilter !== "ALL" && String(p.gstRate) !== gstFilter) return false;
      if (!q) return true;
      return (
        (p.productName || "").toLowerCase().includes(q) ||
        (p.hsnCode || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, gstFilter, regularOnly]);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setError("");
    setModalOpen(true);
  }

  function openEdit(p) {
    setEditingId(p.id);
    setForm({
      productName: p.productName || "",
      hsnCode: p.hsnCode || "",
      unit: p.unit || "Unit",
      price: String(p.price ?? ""),
      gstRate: String(p.gstRate ?? "18"),
      isRegular: Boolean(p.isRegular),
      description: p.description || "",
    });
    setError("");
    setModalOpen(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.productName.trim() || form.price === "" || Number(form.price) < 0) {
      setError("Product name and a valid rate are required.");
      return;
    }
    onSaveProduct({
      id: editingId || Date.now(),
      productName: form.productName.trim(),
      hsnCode: form.hsnCode.trim(),
      unit: form.unit.trim() || "Unit",
      price: Number(form.price),
      gstRate: String(form.gstRate),
      isRegular: Boolean(form.isRegular),
      description: form.description.trim(),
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
              placeholder="Search products, services, HSN/SAC..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="tabs">
            {["ALL", "0", "5", "12", "18", "28"].map((slab) => (
              <button
                key={slab}
                type="button"
                className={`tab-btn ${gstFilter === slab ? "active" : ""}`}
                onClick={() => setGstFilter(slab)}
              >
                {slab === "ALL" ? "All Slabs" : `${slab}% GST`}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`btn btn-sm ${regularOnly ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setRegularOnly((v) => !v)}
          >
            Regular Products Only
          </button>
        </div>

        <button type="button" className="btn btn-primary" onClick={openNew}>
          <PlusIcon /> Add Product / Service
        </button>
      </div>

      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <PackageIcon size={22} />
            </div>
            <div className="empty-title">
              {products.length === 0 ? "Your catalog is empty" : "No matching items"}
            </div>
            <div className="empty-desc">
              {products.length === 0
                ? "Add products or services with HSN/SAC codes and GST slabs to auto-fill line items in quotations and invoices."
                : "Try clearing the search or GST filter."}
            </div>
            {products.length === 0 && (
              <button type="button" className="btn btn-primary" onClick={openNew}>
                <PlusIcon /> Add First Product
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product / Service</th>
                  <th>HSN / SAC</th>
                  <th>Unit</th>
                  <th className="text-right">Base Rate</th>
                  <th className="text-right">GST Slab</th>
                  <th className="text-right">Incl. GST</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const base = Number(p.price) || 0;
                  const gst = Number(p.gstRate) || 0;
                  const incl = base * (1 + gst / 100);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className="cell-main" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span>{p.productName}</span>
                          {p.isRegular && <span className="badge badge-sent">Regular</span>}
                        </div>
                        {p.description && <div className="cell-sub">{p.description}</div>}
                      </td>
                      <td className="mono">{p.hsnCode || "—"}</td>
                      <td>{p.unit || "Unit"}</td>
                      <td className="text-right tabular">{formatINR(base)}</td>
                      <td className="text-right tabular">
                        <span className="badge badge-draft">{gst}%</span>
                      </td>
                      <td className="text-right tabular" style={{ fontWeight: 600 }}>
                        {formatINR(incl)}
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(p)}>
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete"
                            onClick={() => onDeleteProduct(p.id)}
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
              <h3 className="modal-title">
                {editingId ? "Edit Product / Service" : "Add Product / Service"}
              </h3>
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
                  <div className="field span-2">
                    <label>Product / Service Name *</label>
                    <input
                      className="input"
                      placeholder="e.g. CRM Cloud Enterprise License"
                      value={form.productName}
                      onChange={(e) => setForm({ ...form, productName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>HSN / SAC Code</label>
                    <input
                      className="input mono"
                      placeholder="e.g. 998314"
                      value={form.hsnCode}
                      onChange={(e) => setForm({ ...form, hsnCode: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Unit</label>
                    <input
                      className="input"
                      placeholder="Unit, License, Hour, Kg..."
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Unit Rate (₹, Excl. Tax) *</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input tabular"
                      placeholder="0.00"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>GST Slab (%)</label>
                    <select
                      className="select"
                      value={form.gstRate}
                      onChange={(e) => setForm({ ...form, gstRate: e.target.value })}
                    >
                      <option value="0">0% (Exempt)</option>
                      <option value="5">5% GST</option>
                      <option value="12">12% GST</option>
                      <option value="18">18% GST</option>
                      <option value="28">28% GST</option>
                    </select>
                  </div>
                  <div className="field span-2">
                    <label>Description</label>
                    <textarea
                      className="textarea"
                      placeholder="Short specification or service scope"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>
                  <div className="field span-2">
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={form.isRegular}
                        onChange={(e) => setForm({ ...form, isRegular: e.target.checked })}
                      />
                      <span>Mark as Regular Product (featured in Sales Pipeline quick-quote)</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Update Item" : "Save Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
