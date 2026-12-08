import { BarColumnChart, DonutChart } from "../components/Charts";
import {
  BarChartIcon,
  CreditCardIcon,
  EyeIcon,
  FileTextIcon,
  LayersIcon,
  PlusIcon,
  QrCodeIcon,
  ReceiptIcon,
  SparklesIcon,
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
  onOpenSmartHub,
  onNewQuotation,
  onNewInvoice,
  onPreviewDoc,
  onLoadDemo,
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
  const collectionPct = totalInvoiced > 0 ? Math.min(100, Math.round((totalCollected / totalInvoiced) * 100)) : 0;

  let paidAmount = 0;
  let partialOrUnpaid = 0;
  let overdueAmount = 0;
  for (const inv of invoices) {
    const s = getInvoicePaymentSummary(inv, payments);
    paidAmount += s.paid;
    if (s.status === "Overdue") {
      overdueAmount += s.balance;
    } else {
      partialOrUnpaid += s.balance;
    }
  }

  const pipelineBars = [
    {
      label: "Quotations",
      value: quotations.reduce((s, q) => s + (Number(q.grandTotal) || 0), 0),
      gradient: "linear-gradient(180deg, #000000 0%, #262626 100%)",
    },
    {
      label: "Invoiced",
      value: totalInvoiced,
      gradient: "linear-gradient(180deg, #262626 0%, #404040 100%)",
    },
    {
      label: "Collected",
      value: totalCollected,
      gradient: "linear-gradient(180deg, #525252 0%, #737373 100%)",
    },
    {
      label: "Pending",
      value: pendingReceivable,
      gradient: "linear-gradient(180deg, #737373 0%, #a3a3a3 100%)",
    },
  ];

  const isEmpty =
    customers.length === 0 &&
    products.length === 0 &&
    quotations.length === 0 &&
    invoices.length === 0;

  return (
    <div>
      {!isEmpty && (
        <div className="hero-card">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <SparklesIcon size={13} /> {t.heroEyebrow}
            </div>
            <h2 className="hero-title">
              {openQuotes.length > 0
                ? `${openQuotes.length} active quotation${openQuotes.length > 1 ? "s" : ""} worth ${formatINR(openQuoteValue)}`
                : t.heroWorkspace}
            </h2>
            <p className="hero-desc">{t.heroDesc}</p>
            <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={onNewInvoice}>
                <PlusIcon size={15} /> {t.createTaxInvoice}
              </button>
              <button type="button" className="btn btn-glass" onClick={onNewQuotation}>
                <PlusIcon size={15} /> {t.createQuotation}
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => onNavigate("SmartBilling")}
              >
                {t.SmartBilling}
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => onOpenSmartHub && onOpenSmartHub("qr")}
              >
                <QrCodeIcon size={15} /> {t.qrScan}
              </button>
            </div>
          </div>

          <div className="hero-right">
            <div className="hero-progress-box">
              <div className="hero-progress-top">
                <span>{t.collectionProgress}</span>
                <strong className="tabular">{collectionPct}%</strong>
              </div>
              <div className="hero-progress-track">
                <div className="hero-progress-fill" style={{ width: `${collectionPct}%` }} />
              </div>
              <div style={{ fontSize: "11.5px", color: "#cbd5e1", marginTop: "8px" }} className="tabular">
                {formatINR(totalCollected)} collected of {formatINR(totalInvoiced)}
              </div>
            </div>
          </div>
        </div>
      )}

      {isEmpty && (
        <div className="demo-banner">
          <div>
            <div style={{ fontWeight: 700, fontSize: "15px", color: "var(--text-primary)" }}>
              Welcome to BillFlow CRM &amp; GST Billing Suite
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "3px" }}>
              Start adding your own customers and products, or load realistic sample CRM data to explore quotations, GST invoices, payments, and reports immediately.
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="button" className="btn btn-primary" onClick={onLoadDemo}>
              <SparklesIcon size={15} /> Load Sample CRM Data
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate("Customers")}>
              Add First Customer
            </button>
          </div>
        </div>
      )}

      <div className="quick-strip">
        <button type="button" className="quick-tile" onClick={onNewQuotation}>
          <div className="kpi-icon blue">
            <FileTextIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.newQuotation}</div>
            <div className="quick-tile-sub">Draft &amp; send proposal</div>
          </div>
        </button>

        <button type="button" className="quick-tile" onClick={onNewInvoice}>
          <div className="kpi-icon green">
            <ReceiptIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.tallyInvoice}</div>
            <div className="quick-tile-sub">Tax billing &amp; PDF</div>
          </div>
        </button>

        <button type="button" className="quick-tile" onClick={() => onNavigate("Customers")}>
          <div className="kpi-icon sky">
            <UsersIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.manageClients}</div>
            <div className="quick-tile-sub">{customers.length} active accounts</div>
          </div>
        </button>

        <button type="button" className="quick-tile" onClick={() => onNavigate("SmartBilling")}>
          <div className="kpi-icon amber">
            <BarChartIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.autoGstCalc}</div>
            <div className="quick-tile-sub">Instant tax &amp; smart bill</div>
          </div>
        </button>
      </div>

      {/* Smart CRM AI Quick Hub Strip */}
      <div className="quick-strip" style={{ marginBottom: 18 }}>
        <button
          type="button"
          className="quick-tile"
          onClick={() => onOpenSmartHub && onOpenSmartHub("qr")}
        >
          <div className="kpi-icon green">
            <QrCodeIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.qrScan}</div>
            <div className="quick-tile-sub">Instant QR verify</div>
          </div>
        </button>

        <button
          type="button"
          className="quick-tile"
          onClick={() => onOpenSmartHub && onOpenSmartHub("phases")}
        >
          <div className="kpi-icon sky">
            <LayersIcon />
          </div>
          <div>
            <div className="quick-tile-title">{t.phases16}</div>
            <div className="quick-tile-sub">Basic CRM to Pro Finish</div>
          </div>
        </button>
      </div>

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

      <div className="grid-3-1">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Billing Pipeline Summary</div>
              <div className="panel-subtitle">Quotations vs Invoiced vs Collections</div>
            </div>
          </div>
          <div className="panel-body">
            <BarColumnChart bars={pipelineBars} height={165} />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Receivables Health</div>
              <div className="panel-subtitle">Invoice settlement split</div>
            </div>
          </div>
          <div className="panel-body">
            <DonutChart
              centerLabel="Collected"
              centerValue={`${collectionPct}%`}
              segments={[
                { label: "Paid", value: paidAmount, color: "#000000" },
                { label: "Unpaid / Partial", value: partialOrUnpaid, color: "#737373" },
                { label: "Overdue", value: overdueAmount, color: "#d4d4d4" },
              ]}
            />
          </div>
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
