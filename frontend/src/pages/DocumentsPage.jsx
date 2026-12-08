import { useState, useMemo } from "react";
import {
  ArrowRightIcon,
  CreditCardIcon,
  EditIcon,
  EyeIcon,
  FileTextIcon,
  MessageSquareIcon,
  PlusIcon,
  ReceiptIcon,
  SearchIcon,
  TrashIcon,
  TruckIcon,
} from "../components/Icons";
import { formatDate, formatINR, getInvoicePaymentSummary } from "../utils/format";

const STATUS_OPTIONS = {
  invoice: ["Draft", "Unpaid", "Partial", "Paid", "Overdue"],
  quotation: ["Draft", "Sent", "Accepted", "Converted", "Rejected"],
  challan: ["Draft", "Dispatched", "Delivered", "Converted", "Cancelled"],
};

export default function DocumentsPage({
  type,
  docs,
  payments = [],
  onNew,
  onEdit,
  onPreview,
  onSendWhatsApp,
  onAutoWhatsAppAll,
  onDelete,
  onConvertToInvoice,
  onRecordPayment,
  onStatusChange,
}) {
  const isInvoice = type === "invoice";
  const isChallan = type === "challan";
  const docSingular = isInvoice ? "Invoice" : isChallan ? "Challan" : "Quotation";
  const docPlural = isInvoice ? "invoices" : isChallan ? "delivery challans" : "quotations";
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const statusTabs = ["ALL", ...(STATUS_OPTIONS[type] || STATUS_OPTIONS.quotation)];

  const enrichedDocs = useMemo(() => {
    return docs.map((doc) => {
      if (!isInvoice) return { ...doc, effectiveStatus: doc.status || "Draft" };
      const summary = getInvoicePaymentSummary(doc, payments);
      return { ...doc, ...summary, effectiveStatus: summary.status };
    });
  }, [docs, payments, isInvoice]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedDocs.filter((doc) => {
      if (statusFilter !== "ALL" && doc.effectiveStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        (doc.number || "").toLowerCase().includes(q) ||
        (doc.customerCompany || "").toLowerCase().includes(q) ||
        (doc.customerName || "").toLowerCase().includes(q)
      );
    });
  }, [enrichedDocs, search, statusFilter]);

  const totalValue = filtered.reduce((sum, d) => sum + (Number(d.grandTotal) || 0), 0);

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <SearchIcon />
            <input
              className="search-input"
              placeholder={`Search ${docPlural} or customer...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="tabs">
            {statusTabs.map((st) => (
              <button
                key={st}
                type="button"
                className={`tab-btn ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === "ALL" ? "All" : st}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {onAutoWhatsAppAll && (
            <button type="button" className="btn btn-secondary" onClick={onAutoWhatsAppAll}>
              <MessageSquareIcon size={15} /> Auto WhatsApp Bills
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onNew}>
            <PlusIcon /> New {docSingular}
          </button>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div>
            <div className="panel-title">
              {isInvoice ? "GST Tax Invoices" : isChallan ? "Delivery Challans" : "Sales Quotations"} ({filtered.length})
            </div>
            <div className="panel-subtitle tabular">
              Filtered total: <strong>{formatINR(totalValue)}</strong>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {isInvoice ? <ReceiptIcon size={22} /> : isChallan ? <TruckIcon size={22} /> : <FileTextIcon size={22} />}
            </div>
            <div className="empty-title">
              {docs.length === 0
                ? `No ${docPlural} created yet`
                : `No matching ${docPlural}`}
            </div>
            <div className="empty-desc">
              {isInvoice
                ? "Generate GST-ready tax invoices with CGST/SGST or IGST and print/export as PDF."
                : isChallan
                  ? "Create delivery challans for goods movement, job work, or consignment dispatch and convert to tax invoices in one click."
                  : "Create itemized quotations for clients and convert approved quotes straight into invoices."}
            </div>
            {docs.length === 0 && (
              <button type="button" className="btn btn-primary" onClick={onNew}>
                <PlusIcon /> Create {docSingular}
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{isInvoice ? "Invoice #" : isChallan ? "Challan #" : "Quote #"}</th>
                  <th>Customer</th>
                  <th>Issue Date</th>
                  <th>{isInvoice ? "Due Date" : isChallan ? "Dispatch Date" : "Valid Until"}</th>
                  <th className="text-right">{isChallan ? "Vehicle / Mode" : "Tax"}</th>
                  <th className="text-right">Grand Total</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((doc) => {
                  const label = doc.customerCompany || doc.customerName;
                  return (
                  <tr key={doc.id}>
                    <td>
                      <div className="cell-main mono">{doc.number}</div>
                      {doc.quotationNumber && (
                        <div className="cell-sub mono">From {doc.quotationNumber}</div>
                      )}
                      {doc.challanNumber && (
                        <div className="cell-sub mono">From {doc.challanNumber}</div>
                      )}
                    </td>
                    <td>
                      <div className="cell-main">{label}</div>
                      <div className="cell-sub">{doc.customerName}</div>
                    </td>
                    <td className="tabular">{formatDate(doc.date)}</td>
                    <td className="tabular">
                      {formatDate(isInvoice ? doc.dueDate : isChallan ? doc.dispatchDate || doc.date : doc.validUntil)}
                    </td>
                    <td className="text-right tabular">
                      {isChallan ? (
                        <>
                          <div>{doc.vehicleNo || "—"}</div>
                          <div className="cell-sub">{doc.dispatchMode || doc.challanType || "Supply"}</div>
                        </>
                      ) : (
                        <>
                          <div>{formatINR(doc.totalTax)}</div>
                          <div className="cell-sub">
                            {doc.taxMode === "inter" ? "IGST" : "CGST+SGST"}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="text-right tabular">
                      <div className="cell-main">{formatINR(doc.grandTotal)}</div>
                      {isInvoice && doc.balance > 0 && (
                        <div className="cell-sub">Due: {formatINR(doc.balance)}</div>
                      )}
                    </td>
                    <td>
                      {!isInvoice && onStatusChange ? (
                        <select
                          className="select"
                          style={{ width: "auto", padding: "4px 8px", fontSize: "12px" }}
                          value={doc.effectiveStatus}
                          onChange={(e) => onStatusChange(doc.id, e.target.value)}
                        >
                          {(STATUS_OPTIONS[type] || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={`badge badge-${doc.effectiveStatus.toLowerCase()}`}>
                          {doc.effectiveStatus}
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onPreview(doc)}
                          title="Choose Template, Print or Download PDF"
                        >
                          <EyeIcon size={13} /> PDF / Print
                        </button>
                        {(isInvoice || isChallan) && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onPreview(doc, "tally")}
                            title={`Open Classic Tally ${docSingular}`}
                          >
                            Tally
                          </button>
                        )}
                        {onSendWhatsApp && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onSendWhatsApp(doc)}
                            title="Auto-Generate WhatsApp Bill & Message"
                          >
                            <MessageSquareIcon size={13} /> WhatsApp
                          </button>
                        )}

                        {!isInvoice &&
                          doc.effectiveStatus !== "Converted" &&
                          doc.effectiveStatus !== "Cancelled" &&
                          doc.effectiveStatus !== "Rejected" && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => onConvertToInvoice(doc)}
                            title="Convert to Tax Invoice"
                          >
                            <ArrowRightIcon size={13} /> To Invoice
                          </button>
                        )}

                        {isInvoice && doc.balance > 0 && (
                          <button
                            type="button"
                            className="btn btn-success btn-sm"
                            onClick={() => onRecordPayment(doc)}
                            title="Record Payment"
                          >
                            <CreditCardIcon size={13} /> Pay
                          </button>
                        )}

                        <button type="button" className="icon-btn" title="Edit" onClick={() => onEdit(doc)}>
                          <EditIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete"
                          onClick={() => onDelete(doc.id)}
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
    </div>
  );
}
