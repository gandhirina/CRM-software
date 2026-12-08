import { useState, useMemo } from "react";
import { PlusIcon, TrashIcon, XIcon } from "./Icons";
import { calculateDocumentTotals, formatINR, generateDocNumber, todayISO } from "../utils/format";

function createEmptyLine(products) {
  if (products.length > 0) {
    const p = products[0];
    return {
      id: Date.now() + Math.random(),
      productId: p.id,
      name: p.productName,
      hsnCode: p.hsnCode || "",
      qty: 1,
      rate: Number(p.price) || 0,
      gstRate: Number(p.gstRate) || 18,
    };
  }
  return {
    id: Date.now() + Math.random(),
    productId: "",
    name: "",
    hsnCode: "",
    qty: 1,
    rate: 0,
    gstRate: 18,
  };
}

export default function DocumentModal({
  type,
  initialDoc,
  customers,
  products,
  existingDocs,
  settings,
  onSave,
  onClose,
}) {
  const isInvoice = type === "invoice";
  const isChallan = type === "challan";
  const docLabel = isInvoice ? "Invoice" : isChallan ? "Delivery Challan" : "Quotation";
  const isEditing = Boolean(initialDoc?.id);
  const prefix = isInvoice
    ? settings.invoicePrefix || "INV"
    : isChallan
      ? settings.challanPrefix || "DC"
      : settings.quotationPrefix || "QT";

  const [number, setNumber] = useState(
    initialDoc?.number || generateDocNumber(prefix, existingDocs)
  );
  const [customerId, setCustomerId] = useState(
    initialDoc?.customerId ? String(initialDoc.customerId) : customers[0] ? String(customers[0].id) : ""
  );
  const [date, setDate] = useState(initialDoc?.date || todayISO());
  const [secondDate, setSecondDate] = useState(
    isInvoice
      ? initialDoc?.dueDate || todayISO(15)
      : isChallan
        ? initialDoc?.dispatchDate || todayISO(0)
        : initialDoc?.validUntil || todayISO(15)
  );
  const [challanType, setChallanType] = useState(initialDoc?.challanType || "Supply of Goods");
  const [dispatchMode, setDispatchMode] = useState(initialDoc?.dispatchMode || "Road Transport");
  const [vehicleNo, setVehicleNo] = useState(initialDoc?.vehicleNo || "");
  const [taxMode, setTaxMode] = useState(() => {
    if (initialDoc?.taxMode) return initialDoc.taxMode;
    const cust = customers.find((c) => String(c.id) === String(initialDoc?.customerId || customers[0]?.id));
    if (cust?.state && settings.state && cust.state.toLowerCase() !== settings.state.toLowerCase()) {
      return "inter";
    }
    return "intra";
  });
  const [status, setStatus] = useState(
    initialDoc?.status || (isInvoice ? "Unpaid" : isChallan ? "Dispatched" : "Draft")
  );
  const [discountPercent, setDiscountPercent] = useState(initialDoc?.discountPercent ?? 0);
  const [notes, setNotes] = useState(initialDoc?.notes || "");
  const [terms, setTerms] = useState(initialDoc?.terms ?? settings.defaultTerms ?? "");
  const [items, setItems] = useState(
    initialDoc?.items?.length ? initialDoc.items : [createEmptyLine(products)]
  );
  const [error, setError] = useState("");

  const totals = useMemo(
    () => calculateDocumentTotals(items, discountPercent, taxMode),
    [items, discountPercent, taxMode]
  );

  function handleCustomerChange(val) {
    setCustomerId(val);
    const cust = customers.find((c) => String(c.id) === val);
    if (cust?.state && settings.state) {
      setTaxMode(cust.state.toLowerCase() === settings.state.toLowerCase() ? "intra" : "inter");
    }
  }

  function handleSelectProduct(rowId, prodId) {
    const product = products.find((p) => String(p.id) === String(prodId));
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== rowId) return item;
        if (!product) {
          return { ...item, productId: "" };
        }
        return {
          ...item,
          productId: product.id,
          name: product.productName,
          hsnCode: product.hsnCode || "",
          rate: Number(product.price) || 0,
          gstRate: Number(product.gstRate) || 18,
        };
      })
    );
  }

  function updateItem(rowId, field, value) {
    setItems((prev) =>
      prev.map((item) => (item.id === rowId ? { ...item, [field]: value } : item))
    );
  }

  function addRow() {
    setItems((prev) => [...prev, createEmptyLine(products)]);
  }

  function removeRow(rowId) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((i) => i.id !== rowId));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!customerId) {
      setError("Please select a customer first (or add one in Customers).");
      return;
    }
    const validItems = items.filter((i) => i.name.trim() && Number(i.qty) > 0);
    if (validItems.length === 0) {
      setError("Add at least one line item with a name and quantity greater than 0.");
      return;
    }

    const customer = customers.find((c) => String(c.id) === String(customerId));
    const finalTotals = calculateDocumentTotals(validItems, discountPercent, taxMode);

    onSave({
      id: initialDoc?.id || Date.now(),
      number: number.trim() || generateDocNumber(prefix, existingDocs),
      quotationNumber: initialDoc?.quotationNumber,
      pipelineDealId: initialDoc?.pipelineDealId,
      customerId: customer.id,
      customerName: customer.name,
      customerCompany: customer.company || customer.name,
      date,
      ...(isInvoice
        ? { dueDate: secondDate }
        : isChallan
          ? {
              dispatchDate: secondDate,
              challanType,
              dispatchMode,
              vehicleNo: vehicleNo.trim(),
            }
          : { validUntil: secondDate }),
      taxMode,
      discountPercent: Number(discountPercent) || 0,
      status,
      notes,
      terms,
      ...finalTotals,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">
              {isEditing ? `Edit ${docLabel}` : `Create New ${docLabel}`}
            </h3>
          </div>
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
                  fontWeight: 500,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-grid-3">
              <div className="field">
                <label>{`${docLabel} Number`}</label>
                <input
                  className="input mono"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Customer *</label>
                <select
                  className="select"
                  value={customerId}
                  onChange={(e) => handleCustomerChange(e.target.value)}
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
                <label>Status</label>
                <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                  {isInvoice ? (
                    <>
                      <option value="Draft">Draft</option>
                      <option value="Unpaid">Unpaid</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                    </>
                  ) : isChallan ? (
                    <>
                      <option value="Draft">Draft</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Converted">Converted</option>
                      <option value="Cancelled">Cancelled</option>
                    </>
                  ) : (
                    <>
                      <option value="Draft">Draft</option>
                      <option value="Sent">Sent</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Converted">Converted</option>
                    </>
                  )}
                </select>
              </div>

              <div className="field">
                <label>Issue Date</label>
                <input
                  type="date"
                  className="input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>{isInvoice ? "Due Date" : isChallan ? "Dispatch Date" : "Valid Until"}</label>
                <input
                  type="date"
                  className="input"
                  value={secondDate}
                  onChange={(e) => setSecondDate(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>GST Tax Mode</label>
                <select className="select" value={taxMode} onChange={(e) => setTaxMode(e.target.value)}>
                  <option value="intra">Intra-State (CGST + SGST)</option>
                  <option value="inter">Inter-State (IGST)</option>
                </select>
              </div>
            </div>

            {isChallan && (
              <div className="form-grid-3" style={{ marginTop: "12px" }}>
                <div className="field">
                  <label>Challan Reason / Purpose</label>
                  <select
                    className="select"
                    value={challanType}
                    onChange={(e) => setChallanType(e.target.value)}
                  >
                    <option value="Supply of Goods">Supply of Goods</option>
                    <option value="Job Work / Hardware Dispatch">Job Work / Hardware Dispatch</option>
                    <option value="Approval / Demo">Approval / Demo</option>
                    <option value="Stock Transfer">Stock Transfer</option>
                  </select>
                </div>
                <div className="field">
                  <label>Dispatch Mode</label>
                  <select
                    className="select"
                    value={dispatchMode}
                    onChange={(e) => setDispatchMode(e.target.value)}
                  >
                    <option value="Road Transport">Road Transport</option>
                    <option value="Own Fleet">Own Fleet</option>
                    <option value="Courier / Express">Courier / Express</option>
                    <option value="Hand Delivery">Hand Delivery</option>
                  </select>
                </div>
                <div className="field">
                  <label>Vehicle / LR No.</label>
                  <input
                    className="input mono"
                    placeholder="e.g. MH-12-TR-4821"
                    value={vehicleNo}
                    onChange={(e) => setVehicleNo(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="line-items-box">
              <div className="line-items-head">
                <strong style={{ fontSize: "13px" }}>Line Items</strong>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
                  <PlusIcon size={14} /> Add Line
                </button>
              </div>

              <div className="table-wrap">
                <table className="line-items-table">
                  <thead>
                    <tr>
                      <th style={{ width: "22%" }}>Catalog Item</th>
                      <th style={{ width: "25%" }}>Description *</th>
                      <th style={{ width: "12%" }}>HSN/SAC</th>
                      <th style={{ width: "9%" }}>Qty</th>
                      <th style={{ width: "13%" }}>Rate (₹)</th>
                      <th style={{ width: "9%" }}>GST %</th>
                      <th style={{ width: "10%", textAlign: "right" }}>Total</th>
                      <th style={{ width: "36px" }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => {
                      const computed = totals.items[idx];
                      return (
                        <tr key={item.id}>
                          <td>
                            <select
                              className="select"
                              value={item.productId || ""}
                              onChange={(e) => handleSelectProduct(item.id, e.target.value)}
                            >
                              <option value="">Custom Item</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.productName}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <input
                              className="input"
                              placeholder="Item or service name"
                              value={item.name}
                              onChange={(e) => updateItem(item.id, "name", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              className="input mono"
                              placeholder="HSN"
                              value={item.hsnCode}
                              onChange={(e) => updateItem(item.id, "hsnCode", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              className="input tabular"
                              value={item.qty}
                              onChange={(e) => updateItem(item.id, "qty", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="input tabular"
                              value={item.rate}
                              onChange={(e) => updateItem(item.id, "rate", e.target.value)}
                            />
                          </td>
                          <td>
                            <select
                              className="select tabular"
                              value={item.gstRate}
                              onChange={(e) => updateItem(item.id, "gstRate", Number(e.target.value))}
                            >
                              <option value={0}>0%</option>
                              <option value={5}>5%</option>
                              <option value={12}>12%</option>
                              <option value={18}>18%</option>
                              <option value={28}>28%</option>
                            </select>
                          </td>
                          <td className="text-right tabular" style={{ fontWeight: 600, paddingTop: "14px" }}>
                            {formatINR(computed?.lineTotal || 0)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() => removeRow(item.id)}
                              disabled={items.length <= 1}
                              title="Remove row"
                            >
                              <TrashIcon size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="doc-summary-grid">
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div className="field">
                  <label>Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    className="input tabular"
                    style={{ maxWidth: "160px" }}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Customer Notes</label>
                  <textarea
                    className="textarea"
                    placeholder="Delivery timeline, PO reference, or thank-you note..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Terms &amp; Conditions</label>
                  <textarea
                    className="textarea"
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                  />
                </div>
              </div>

              <div className="totals-card tabular">
                <div className="totals-row">
                  <span>Subtotal</span>
                  <span>{formatINR(totals.subtotal)}</span>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="totals-row" style={{ color: "var(--success)" }}>
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{formatINR(totals.discountAmount)}</span>
                  </div>
                )}
                <div className="totals-row">
                  <span>Taxable Value</span>
                  <span>{formatINR(totals.taxableTotal)}</span>
                </div>
                {taxMode === "intra" ? (
                  <>
                    <div className="totals-row">
                      <span>CGST</span>
                      <span>{formatINR(totals.cgst)}</span>
                    </div>
                    <div className="totals-row">
                      <span>SGST</span>
                      <span>{formatINR(totals.sgst)}</span>
                    </div>
                  </>
                ) : (
                  <div className="totals-row">
                    <span>IGST</span>
                    <span>{formatINR(totals.igst)}</span>
                  </div>
                )}
                <div className="totals-row grand">
                  <span>Grand Total</span>
                  <span>{formatINR(totals.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? "Save Changes" : `Save ${docLabel}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
