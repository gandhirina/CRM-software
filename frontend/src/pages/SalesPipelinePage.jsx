import { useMemo, useState } from "react";
import {
  EditIcon,
  EyeIcon,
  FileTextIcon,
  KanbanIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
  XIcon,
} from "../components/Icons";
import { PIPELINE_STAGES } from "../data/demoData";
import {
  calculateDocumentTotals,
  formatDate,
  formatINR,
  todayISO,
} from "../utils/format";

function getDealTotal(deal) {
  return calculateDocumentTotals(deal.items || [], 0, "intra").grandTotal;
}

export default function SalesPipelinePage({
  deals,
  customers,
  products,
  quotations,
  onSaveDeal,
  onDeleteDeal,
  onStageChange,
  onMakeQuotation,
  onPreviewQuotation,
}) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" | "list"
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    customerId: "",
    stage: "New Lead",
    expectedCloseDate: todayISO(10),
    notes: "",
    items: [],
  });
  const [error, setError] = useState("");

  const regularProducts = useMemo(() => {
    const regs = products.filter((p) => p.isRegular);
    return regs.length > 0 ? regs : products.slice(0, 4);
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deals;
    return deals.filter(
      (d) =>
        (d.title || "").toLowerCase().includes(q) ||
        (d.customerCompany || "").toLowerCase().includes(q) ||
        (d.customerName || "").toLowerCase().includes(q) ||
        (d.items || []).some((i) => (i.name || "").toLowerCase().includes(q))
    );
  }, [deals, search]);

  const summary = useMemo(() => {
    let totalValue = 0;
    let wonValue = 0;
    let quoteReadyCount = 0;
    for (const d of deals) {
      const val = getDealTotal(d);
      totalValue += val;
      if (d.stage === "Won") wonValue += val;
      if (d.stage === "Proposal Ready" || d.stage === "Qualified") quoteReadyCount += 1;
    }
    return { totalValue, wonValue, quoteReadyCount };
  }, [deals]);

  const modalTotal = useMemo(
    () => calculateDocumentTotals(form.items, 0, "intra").grandTotal,
    [form.items]
  );

  function openNewDeal(seedProduct = null) {
    const initialItems = seedProduct
      ? [
          {
            id: Date.now(),
            productId: seedProduct.id,
            name: seedProduct.productName,
            hsnCode: seedProduct.hsnCode || "",
            qty: 1,
            rate: Number(seedProduct.price) || 0,
            gstRate: Number(seedProduct.gstRate) || 18,
          },
        ]
      : regularProducts[0]
        ? [
            {
              id: Date.now(),
              productId: regularProducts[0].id,
              name: regularProducts[0].productName,
              hsnCode: regularProducts[0].hsnCode || "",
              qty: 1,
              rate: Number(regularProducts[0].price) || 0,
              gstRate: Number(regularProducts[0].gstRate) || 18,
            },
          ]
        : [];

    setEditingId(null);
    setForm({
      title: seedProduct ? `${seedProduct.productName} Order` : "",
      customerId: customers[0] ? String(customers[0].id) : "",
      stage: seedProduct ? "Proposal Ready" : "New Lead",
      expectedCloseDate: todayISO(7),
      notes: "",
      items: initialItems,
    });
    setError("");
    setModalOpen(true);
  }

  function openEditDeal(deal) {
    setEditingId(deal.id);
    setForm({
      title: deal.title || "",
      customerId: deal.customerId ? String(deal.customerId) : "",
      stage: deal.stage || "New Lead",
      expectedCloseDate: deal.expectedCloseDate || todayISO(7),
      notes: deal.notes || "",
      items: (deal.items || []).map((i) => ({ ...i })),
    });
    setError("");
    setModalOpen(true);
  }

  function addRegularProductToForm(prod) {
    setForm((prev) => {
      const existing = prev.items.find((i) => String(i.productId) === String(prod.id));
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((i) =>
            String(i.productId) === String(prod.id)
              ? { ...i, qty: (Number(i.qty) || 1) + 1 }
              : i
          ),
        };
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            id: Date.now() + Math.random(),
            productId: prod.id,
            name: prod.productName,
            hsnCode: prod.hsnCode || "",
            qty: 1,
            rate: Number(prod.price) || 0,
            gstRate: Number(prod.gstRate) || 18,
          },
        ],
      };
    });
  }

  function updateFormItem(itemId, field, value) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === itemId ? { ...i, [field]: value } : i)),
    }));
  }

  function removeFormItem(itemId) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }));
  }

  function handleSaveForm(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a deal or opportunity title.");
      return;
    }
    if (!form.customerId) {
      setError("Please select a customer.");
      return;
    }
    if (form.items.length === 0) {
      setError("Select at least one regular product for this pipeline deal.");
      return;
    }

    const cust = customers.find((c) => String(c.id) === String(form.customerId));
    const existing = deals.find((d) => d.id === editingId);

    onSaveDeal({
      ...(existing || {}),
      id: editingId || Date.now(),
      title: form.title.trim(),
      customerId: cust.id,
      customerName: cust.name,
      customerCompany: cust.company || cust.name,
      stage: form.stage,
      expectedCloseDate: form.expectedCloseDate,
      notes: form.notes.trim(),
      items: form.items.map((i) => ({
        ...i,
        qty: Math.max(1, Number(i.qty) || 1),
        rate: Math.max(0, Number(i.rate) || 0),
        gstRate: Number(i.gstRate) || 0,
      })),
    });
    setModalOpen(false);
  }

  function findLinkedQuote(deal) {
    if (deal.quotationId) {
      return quotations.find((q) => q.id === deal.quotationId);
    }
    if (deal.quotationNumber) {
      return quotations.find((q) => q.number === deal.quotationNumber);
    }
    return null;
  }

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Pipeline Value</span>
            <div className="kpi-icon blue">
              <KanbanIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(summary.totalValue)}</div>
          <div className="kpi-meta">{deals.length} total opportunities</div>
        </div>

        <div className="kpi-card sky">
          <div className="kpi-header">
            <span className="kpi-label">Ready for Quotation</span>
            <div className="kpi-icon sky">
              <FileTextIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{summary.quoteReadyCount}</div>
          <div className="kpi-meta">Qualified &amp; proposal-ready deals</div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-header">
            <span className="kpi-label">Won Pipeline Value</span>
            <div className="kpi-icon green">
              <SparklesIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(summary.wonValue)}</div>
          <div className="kpi-meta">Closed deals ready for billing</div>
        </div>

        <div className="kpi-card amber">
          <div className="kpi-header">
            <span className="kpi-label">Regular Products</span>
            <div className="kpi-icon amber">
              <PlusIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{regularProducts.length}</div>
          <div className="kpi-meta">Quick-quote products available</div>
        </div>
      </div>

      {regularProducts.length > 0 && (
        <div className="regular-strip">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <SparklesIcon size={16} />
            <div>
              <div style={{ fontWeight: 700, fontSize: "13px" }}>
                Quick Pipeline from Regular Products
              </div>
              <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>
                Click any regular product to start a deal &amp; generate a quotation
              </div>
            </div>
          </div>
          <div className="regular-chips">
            {regularProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                className="regular-chip"
                onClick={() => openNewDeal(p)}
                disabled={customers.length === 0}
                title={`Start pipeline deal with ${p.productName}`}
              >
                <PlusIcon size={13} />
                <span>{p.productName}</span>
                <span className="tabular" style={{ opacity: 0.85 }}>
                  ({formatINR(p.price)})
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <SearchIcon />
            <input
              className="search-input"
              placeholder="Search deals, customer, regular product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${viewMode === "kanban" ? "active" : ""}`}
              onClick={() => setViewMode("kanban")}
            >
              Kanban Board
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              List View
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openNewDeal(null)}
          disabled={customers.length === 0}
        >
          <PlusIcon /> Add Pipeline Deal
        </button>
      </div>

      {deals.length === 0 ? (
        <div className="panel">
          <div className="empty-state">
            <div className="empty-icon">
              <KanbanIcon size={22} />
            </div>
            <div className="empty-title">No deals in your sales pipeline yet</div>
            <div className="empty-desc">
              Create pipeline opportunities with your regular products and convert them directly into GST quotations in one click.
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openNewDeal(null)}
              disabled={customers.length === 0}
            >
              <PlusIcon /> Create First Pipeline Deal
            </button>
          </div>
        </div>
      ) : viewMode === "kanban" ? (
        <div className="kanban-board">
          {PIPELINE_STAGES.map((stage) => {
            const colDeals = filtered.filter((d) => d.stage === stage.id);
            const colTotal = colDeals.reduce((sum, d) => sum + getDealTotal(d), 0);

            return (
              <div
                key={stage.id}
                className={`kanban-col ${dragOverStage === stage.id ? "drag-over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(stage.id);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={() => {
                  if (draggedId) {
                    onStageChange(draggedId, stage.id);
                  }
                  setDraggedId(null);
                  setDragOverStage(null);
                }}
              >
                <div className="kanban-col-head">
                  <div className="kanban-col-title">
                    <span className="chart-dot" style={{ background: stage.color }} />
                    <span>{stage.label}</span>
                    <span className="nav-badge tabular" style={{ background: "var(--border)", color: "var(--text-primary)" }}>
                      {colDeals.length}
                    </span>
                  </div>
                  <span className="kanban-col-total tabular">{formatINR(colTotal)}</span>
                </div>

                {colDeals.map((deal) => {
                  const total = getDealTotal(deal);
                  const party = deal.customerCompany || deal.customerName;
                  const linkedQuote = findLinkedQuote(deal);

                  return (
                    <div
                      key={deal.id}
                      className="deal-card"
                      draggable
                      onDragStart={() => setDraggedId(deal.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverStage(null);
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", alignItems: "flex-start" }}>
                        <div className="deal-title">{deal.title}</div>
                        <div style={{ display: "flex", gap: "2px", flexShrink: 0 }}>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit Deal"
                            onClick={() => openEditDeal(deal)}
                          >
                            <EditIcon size={13} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete Deal"
                            onClick={() => onDeleteDeal(deal.id)}
                          >
                            <TrashIcon size={13} />
                          </button>
                        </div>
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "12.5px",
                            fontWeight: 600,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {party}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                          Close: {formatDate(deal.expectedCloseDate)}
                        </div>
                      </div>

                      <div className="deal-products">
                        {(deal.items || []).map((item, idx) => (
                          <span key={item.id || idx} className="deal-prod-pill">
                            {item.qty}x {item.name}
                          </span>
                        ))}
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span
                          className="tabular"
                          style={{ fontFamily: "var(--display)", fontSize: "15px", fontWeight: 800 }}
                        >
                          {formatINR(total)}
                        </span>
                        <select
                          className="select"
                          style={{ width: "auto", padding: "3px 6px", fontSize: "11px" }}
                          value={deal.stage}
                          onChange={(e) => onStageChange(deal.id, e.target.value)}
                          aria-label="Move stage"
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="deal-footer">
                        {linkedQuote ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ width: "100%" }}
                            onClick={() => onPreviewQuotation(linkedQuote)}
                          >
                            <EyeIcon size={13} /> Quote {linkedQuote.number}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ width: "100%" }}
                            onClick={() => onMakeQuotation(deal)}
                          >
                            <FileTextIcon size={13} /> Make Quotation
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Deal &amp; Customer</th>
                  <th>Regular Products</th>
                  <th>Stage</th>
                  <th>Expected Close</th>
                  <th className="text-right">Est. Value (Incl. GST)</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((deal) => {
                  const party = deal.customerCompany || deal.customerName;
                  const linkedQuote = findLinkedQuote(deal);

                  return (
                    <tr key={deal.id}>
                      <td>
                        <div className="cell-main">{deal.title}</div>
                        <div className="cell-sub">{party}</div>
                      </td>
                      <td>
                        <div className="deal-products">
                          {(deal.items || []).map((item, idx) => (
                            <span key={item.id || idx} className="deal-prod-pill">
                              {item.qty}x {item.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ width: "auto", padding: "5px 8px", fontSize: "12px" }}
                          value={deal.stage}
                          onChange={(e) => onStageChange(deal.id, e.target.value)}
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="tabular">{formatDate(deal.expectedCloseDate)}</td>
                      <td className="text-right tabular" style={{ fontWeight: 700 }}>
                        {formatINR(getDealTotal(deal))}
                      </td>
                      <td>
                        <div className="actions-cell">
                          {linkedQuote ? (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => onPreviewQuotation(linkedQuote)}
                            >
                              <EyeIcon size={13} /> {linkedQuote.number}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => onMakeQuotation(deal)}
                            >
                              <FileTextIcon size={13} /> Make Quotation
                            </button>
                          )}
                          <button
                            type="button"
                            className="icon-btn"
                            title="Edit"
                            onClick={() => openEditDeal(deal)}
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete"
                            onClick={() => onDeleteDeal(deal.id)}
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
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingId ? "Edit Pipeline Deal" : "New Pipeline Opportunity"}
              </h3>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <XIcon />
              </button>
            </div>
            <form onSubmit={handleSaveForm} style={{ display: "contents" }}>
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
                    <label>Opportunity / Deal Title *</label>
                    <input
                      className="input"
                      placeholder="e.g. Monthly Thermal Paper & CRM Renewal"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="field">
                    <label>Customer *</label>
                    <select
                      className="select"
                      value={form.customerId}
                      onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                    >
                      <option value="">-- Select Customer --</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.company ? `${c.company} (${c.name})` : c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Pipeline Stage</label>
                    <select
                      className="select"
                      value={form.stage}
                      onChange={(e) => setForm({ ...form, stage: e.target.value })}
                    >
                      {PIPELINE_STAGES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Expected Close Date</label>
                    <input
                      type="date"
                      className="input"
                      value={form.expectedCloseDate}
                      onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label>Notes</label>
                    <input
                      className="input"
                      placeholder="Follow-up notes or delivery requirement"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginTop: "16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-secondary)", marginBottom: "8px" }}>
                    Add Regular Products (click to add or increment qty):
                  </div>
                  <div className="regular-chips">
                    {products.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        className="regular-chip"
                        onClick={() => addRegularProductToForm(prod)}
                      >
                        <PlusIcon size={12} />
                        <span>{prod.productName}</span>
                        {prod.isRegular && <span style={{ fontSize: "10px" }}>★</span>}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="line-items-box">
                  <div className="line-items-head">
                    <strong style={{ fontSize: "13px" }}>Selected Regular Products</strong>
                    <strong className="tabular" style={{ fontSize: "13px" }}>
                      Est. Total (incl. GST): {formatINR(modalTotal)}
                    </strong>
                  </div>
                  {form.items.length === 0 ? (
                    <div style={{ padding: "16px", fontSize: "12.5px", color: "var(--text-muted)" }}>
                      Click a regular product above to include it in this pipeline deal.
                    </div>
                  ) : (
                    <table className="line-items-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th style={{ width: "90px" }}>Qty</th>
                          <th style={{ width: "120px" }}>Rate (₹)</th>
                          <th style={{ width: "90px" }}>GST %</th>
                          <th style={{ width: "40px" }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {form.items.map((item) => (
                          <tr key={item.id}>
                            <td style={{ fontWeight: 600, paddingTop: "12px" }}>{item.name}</td>
                            <td>
                              <input
                                type="number"
                                min="1"
                                className="input tabular"
                                value={item.qty}
                                onChange={(e) => updateFormItem(item.id, "qty", e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                className="input tabular"
                                value={item.rate}
                                onChange={(e) => updateFormItem(item.id, "rate", e.target.value)}
                              />
                            </td>
                            <td className="tabular" style={{ paddingTop: "12px" }}>
                              {item.gstRate}%
                            </td>
                            <td>
                              <button
                                type="button"
                                className="icon-btn danger"
                                onClick={() => removeFormItem(item.id)}
                              >
                                <TrashIcon size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Save Deal" : "Add to Pipeline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
