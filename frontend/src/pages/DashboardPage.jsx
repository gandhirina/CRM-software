import {
  CreditCardIcon,
  EyeIcon,
  FileTextIcon,
  PlusIcon,
  ReceiptIcon,
  UsersIcon,
} from "../components/Icons";
import { formatDate, formatINR, getInvoicePaymentSummary } from "../utils/format";
import { getTranslations } from "../utils/translations";

export default function DashboardPage({
  customers,
  products,
  quotations,
  invoices,
  payments,
  lang = "en",
  onNavigate,
  onNewQuotation,
  onNewInvoice,
  onPreviewDoc,
}) {
  const t = getTranslations(lang);
  const totalInvoiced = invoices.reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0);
  const totalCollected = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const pendingReceivable = invoices.reduce(
    (sum, inv) => sum + getInvoicePaymentSummary(inv, payments).balance,
    0
  );
  const openQuotes = quotations.filter((q) => q.status !== "Converted" && q.status !== "Rejected");
  const openQuoteValue = openQuotes.reduce((sum, q) => sum + (Number(q.grandTotal) || 0), 0);

  const isEmpty =
    customers.length === 0 &&
    products.length === 0 &&
    quotations.length === 0 &&
    invoices.length === 0;

  return (
    <div>
      {isEmpty && (
        <div className="demo-banner">
          <div>
            <div style={{ fontWeight: 700, fontSize: "15px", color: "var(--text-primary)" }}>
              Welcome to SETURAKSH SUSTAINABLE EngiSafe CRM Workspace
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "3px" }}>
              Add your customers, products, quotations, delivery challans, and GST invoices to get started.
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate("Customers")}>
              Add First Customer
            </button>
            <button type="button" className="btn btn-primary" onClick={onNewInvoice}>
              <PlusIcon size={15} /> Create Invoice
            </button>
          </div>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">{t.totalBilled}</span>
            <div className="kpi-icon blue">
              <ReceiptIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(totalInvoiced)}</div>
          <div className="kpi-meta">{invoices.length} invoices generated</div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-header">
            <span className="kpi-label">{t.paymentsCollected}</span>
            <div className="kpi-icon green">
              <CreditCardIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(totalCollected)}</div>
          <div className="kpi-meta">{payments.length} recorded transactions</div>
        </div>

        <div className="kpi-card amber">
          <div className="kpi-header">
            <span className="kpi-label">{t.pendingReceivables}</span>
            <div className="kpi-icon amber">
              <FileTextIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(pendingReceivable)}</div>
          <div className="kpi-meta">
            Open quotes: {formatINR(openQuoteValue)} ({openQuotes.length})
          </div>
        </div>

        <div className="kpi-card sky">
          <div className="kpi-header">
            <span className="kpi-label">Customers &amp; Catalog</span>
            <div className="kpi-icon sky">
              <UsersIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{customers.length}</div>
          <div className="kpi-meta">{products.length} products &amp; services in catalog</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Recent Invoices</div>
              <div className="panel-subtitle">Latest GST tax invoices &amp; payment status</div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("Invoices")}>
                View All
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={onNewInvoice}>
                <PlusIcon size={14} /> Invoice
              </button>
            </div>
          </div>
          {invoices.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <ReceiptIcon size={22} />
              </div>
              <div className="empty-title">No invoices yet</div>
              <div className="empty-desc">Create your first GST tax invoice or convert an accepted quotation.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th className="text-right">Amount</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 5).map((inv) => {
                    const summary = getInvoicePaymentSummary(inv, payments);
                    const label = inv.customerCompany || inv.customerName;
                    return (
                      <tr key={inv.id}>
                        <td>
                          <div className="cell-main mono">{inv.number}</div>
                          <div className="cell-sub">{formatDate(inv.date)}</div>
                        </td>
                        <td>
                          <div className="cell-main">{label}</div>
                          <div className="cell-sub">Due {formatDate(inv.dueDate)}</div>
                        </td>
                        <td className="text-right tabular">
                          <div className="cell-main">{formatINR(inv.grandTotal)}</div>
                          {summary.balance > 0 && (
                            <div className="cell-sub">Bal: {formatINR(summary.balance)}</div>
                          )}
                        </td>
                        <td>
                          <span className={`badge badge-${summary.status.toLowerCase()}`}>
                            {summary.status}
                          </span>
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Preview & Print"
                            onClick={() => onPreviewDoc(inv, "invoice")}
                          >
                            <EyeIcon />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Recent Quotations</div>
              <div className="panel-subtitle">Proposals &amp; estimates ready to convert</div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("Quotations")}>
                View All
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={onNewQuotation}>
                <PlusIcon size={14} /> Quotation
              </button>
            </div>
          </div>
          {quotations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileTextIcon size={22} />
              </div>
              <div className="empty-title">No quotations yet</div>
              <div className="empty-desc">Draft professional quotations and convert them into tax invoices in one click.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Quote #</th>
                    <th>Customer</th>
                    <th className="text-right">Amount</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {quotations.slice(0, 5).map((qt) => {
                    const label = qt.customerCompany || qt.customerName;
                    return (
                      <tr key={qt.id}>
                        <td>
                          <div className="cell-main mono">{qt.number}</div>
                          <div className="cell-sub">{formatDate(qt.date)}</div>
                        </td>
                        <td>
                          <div className="cell-main">{label}</div>
                          <div className="cell-sub">Valid till {formatDate(qt.validUntil)}</div>
                        </td>
                        <td className="text-right tabular">
                          <div className="cell-main">{formatINR(qt.grandTotal)}</div>
                        </td>
                        <td>
                          <span className={`badge badge-${qt.status.toLowerCase()}`}>{qt.status}</span>
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="icon-btn"
                            title="Preview & Print"
                            onClick={() => onPreviewDoc(qt, "quotation")}
                          >
                            <EyeIcon />
                          </button>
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
    </div>
  );
}
