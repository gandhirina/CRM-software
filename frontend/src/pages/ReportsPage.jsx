import { useMemo } from "react";
import { DonutChart } from "../components/Charts";
import { BarChartIcon, DownloadIcon } from "../components/Icons";
import { downloadCSV, formatINR, getInvoicePaymentSummary } from "../utils/format";

export default function ReportsPage({ customers, quotations, invoices, payments }) {
  const stats = useMemo(() => {
    const totalBilled = invoices.reduce((s, i) => s + (Number(i.grandTotal) || 0), 0);
    const totalTaxable = invoices.reduce((s, i) => s + (Number(i.taxableTotal) || 0), 0);
    const cgst = invoices.reduce((s, i) => s + (Number(i.cgst) || 0), 0);
    const sgst = invoices.reduce((s, i) => s + (Number(i.sgst) || 0), 0);
    const igst = invoices.reduce((s, i) => s + (Number(i.igst) || 0), 0);
    const totalCollected = payments.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const totalOutstanding = invoices.reduce(
      (s, i) => s + getInvoicePaymentSummary(i, payments).balance,
      0
    );

    const convertedQuotes = quotations.filter((q) => q.status === "Converted").length;
    const conversionRate =
      quotations.length > 0 ? Math.round((convertedQuotes / quotations.length) * 100) : 0;

    const customerTotals = customers
      .map((c) => {
        const billed = invoices
          .filter((inv) => inv.customerId === c.id)
          .reduce((sum, inv) => sum + (Number(inv.grandTotal) || 0), 0);
        return {
          id: c.id,
          label: c.company || c.name,
          billed,
        };
      })
      .filter((c) => c.billed > 0)
      .sort((a, b) => b.billed - a.billed)
      .slice(0, 6);

    const maxCustomerBilled = customerTotals[0]?.billed || 1;

    return {
      totalBilled,
      totalTaxable,
      cgst,
      sgst,
      igst,
      totalGST: cgst + sgst + igst,
      totalCollected,
      totalOutstanding,
      convertedQuotes,
      conversionRate,
      customerTotals,
      maxCustomerBilled,
    };
  }, [customers, quotations, invoices, payments]);

  function exportInvoicesCSV() {
    downloadCSV(
      "gst-invoices-report.csv",
      ["Invoice #", "Date", "Customer", "Tax Mode", "Taxable Value", "CGST", "SGST", "IGST", "Grand Total", "Status"],
      invoices.map((inv) => [
        inv.number,
        inv.date,
        inv.customerCompany || inv.customerName,
        inv.taxMode === "inter" ? "IGST" : "CGST+SGST",
        Number(inv.taxableTotal || 0).toFixed(2),
        Number(inv.cgst || 0).toFixed(2),
        Number(inv.sgst || 0).toFixed(2),
        Number(inv.igst || 0).toFixed(2),
        Number(inv.grandTotal || 0).toFixed(2),
        getInvoicePaymentSummary(inv, payments).status,
      ])
    );
  }

  return (
    <div>
      <div className="toolbar">
        <div>
          <div style={{ fontWeight: 700, fontSize: "15px" }}>Financial &amp; GST Analytics</div>
          <div style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
            Real-time tax summary, receivables, and customer revenue ranking
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={exportInvoicesCSV}
          disabled={invoices.length === 0}
        >
          <DownloadIcon /> Export GST Invoice CSV
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Taxable Revenue</span>
            <div className="kpi-icon blue">
              <BarChartIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(stats.totalTaxable)}</div>
          <div className="kpi-meta">Gross billed: {formatINR(stats.totalBilled)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total GST Collected</span>
            <div className="kpi-icon sky">
              <BarChartIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(stats.totalGST)}</div>
          <div className="kpi-meta">Output tax liability</div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-header">
            <span className="kpi-label">Quote Conversion</span>
            <div className="kpi-icon green">
              <BarChartIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{stats.conversionRate}%</div>
          <div className="kpi-meta">
            {stats.convertedQuotes} of {quotations.length} quotes converted
          </div>
        </div>

        <div className="kpi-card amber">
          <div className="kpi-header">
            <span className="kpi-label">Outstanding Dues</span>
            <div className="kpi-icon amber">
              <BarChartIcon />
            </div>
          </div>
          <div className="kpi-value tabular">{formatINR(stats.totalOutstanding)}</div>
          <div className="kpi-meta">Collected: {formatINR(stats.totalCollected)}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">GST Output Tax Breakdown</div>
              <div className="panel-subtitle">Split by CGST, SGST, and IGST</div>
            </div>
          </div>
          <div className="panel-body">
            <DonutChart
              centerLabel="Total GST"
              centerValue={formatINR(stats.totalGST)}
              segments={[
                { label: "CGST (Central)", value: stats.cgst, color: "#2563eb" },
                { label: "SGST (State)", value: stats.sgst, color: "#0ea5e9" },
                { label: "IGST (Integrated)", value: stats.igst, color: "#16a34a" },
              ]}
            />
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Top Customers by Revenue</div>
              <div className="panel-subtitle">Highest-billing accounts</div>
            </div>
          </div>
          <div className="panel-body">
            {stats.customerTotals.length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                Generate invoices to view customer revenue rankings.
              </div>
            ) : (
              stats.customerTotals.map((c) => (
                <div key={c.id} className="bar-row">
                  <div className="bar-meta">
                    <span>{c.label}</span>
                    <strong className="tabular">{formatINR(c.billed)}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(c.billed / stats.maxCustomerBilled) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
