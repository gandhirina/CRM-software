import { amountToWords, formatINR } from "../utils/format";
import { getTranslations } from "../utils/translations";
import { SeturakshBrand } from "./SeturakshBrand";

function formatTallyDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatReadableDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function TallyQrSvg({ value = "upi://pay" }) {
  const size = 11;
  const seed = Array.from(String(value)).reduce((acc, ch) => acc + ch.charCodeAt(0), 29);
  const cells = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const isFinder =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      const filled = isFinder
        ? !(
            (r === 1 && c === 1) ||
            (r === 1 && c === size - 2) ||
            (r === size - 2 && c === 1)
          )
        : (r * 11 + c * 7 + seed) % 5 < 2;
      if (filled) cells.push({ r, c });
    }
  }
  return (
    <svg width="68" height="68" viewBox={`0 0 ${size} ${size}`} aria-label="UPI Payment QR">
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((cell, i) => (
        <rect key={i} x={cell.c + 0.1} y={cell.r + 0.1} width="0.8" height="0.8" fill="#000000" />
      ))}
    </svg>
  );
}

function BankBlock({ settings }) {
  return (
    <div>
      <div className="sheet-muted">
        <strong>Bank:</strong> {settings.bankName || "—"}
      </div>
      <div className="sheet-muted tabular">
        <strong>A/C No:</strong> {settings.accountNumber || "—"}
      </div>
      <div className="sheet-muted mono">
        <strong>IFSC:</strong> {settings.ifsc || "—"}
      </div>
      {settings.upiId && (
        <div className="sheet-muted">
          <strong>UPI ID:</strong> {settings.upiId}
        </div>
      )}
    </div>
  );
}

function TotalsBox({ doc, isInvoice, paymentInfo, accentColor }) {
  return (
    <div className="sheet-totals tabular">
      <div className="sheet-total-row">
        <span>Subtotal</span>
        <span>{formatINR(doc.subtotal)}</span>
      </div>
      {Number(doc.discountAmount) > 0 && (
        <div className="sheet-total-row">
          <span>Discount ({doc.discountPercent}%)</span>
          <span style={{ color: "#15803d" }}>-{formatINR(doc.discountAmount)}</span>
        </div>
      )}
      <div className="sheet-total-row">
        <span>Taxable Value</span>
        <span>{formatINR(doc.taxableTotal)}</span>
      </div>
      {doc.taxMode === "inter" ? (
        <div className="sheet-total-row">
          <span>IGST</span>
          <span>{formatINR(doc.igst)}</span>
        </div>
      ) : (
        <>
          <div className="sheet-total-row">
            <span>CGST</span>
            <span>{formatINR(doc.cgst)}</span>
          </div>
          <div className="sheet-total-row">
            <span>SGST</span>
            <span>{formatINR(doc.sgst)}</span>
          </div>
        </>
      )}
      <div
        className="sheet-total-row final"
        style={{ background: accentColor }}
      >
        <span>Grand Total</span>
        <span>{formatINR(doc.grandTotal)}</span>
      </div>
      {isInvoice && (
        <>
          <div className="sheet-total-row">
            <span>Amount Paid</span>
            <span style={{ color: "#15803d", fontWeight: 600 }}>{formatINR(paymentInfo.paid)}</span>
          </div>
          <div className="sheet-total-row" style={{ fontWeight: 700 }}>
            <span>Balance Due</span>
            <span style={{ color: paymentInfo.balance > 0 ? "#b91c1c" : "#15803d" }}>
              {formatINR(paymentInfo.balance)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default function InvoiceTemplateView({
  sheetRef,
  templateId = "tally",
  accentColor = "#000000",
  lang = "en",
  doc,
  type,
  customer,
  settings,
  paymentInfo,
}) {
  const t = getTranslations(lang);
  const formatDate = formatReadableDate;
  const isInvoice = type === "invoice";
  const isChallan = type === "challan";
  const docLabel = isInvoice
    ? t.taxInvoiceTitle
    : isChallan
      ? t.challanTitle || "DELIVERY CHALLAN"
      : t.quotationTitle;
  const displayStatus = isInvoice ? paymentInfo.status : doc.status;
  const partyName = customer?.company || doc.customerCompany || doc.customerName;

  if (templateId === "tally") {
    const items = doc.items || [];
    const isInter = doc.taxMode === "inter";
    const jurisdictionLabel = `SUBJECT TO ${(settings.state || "LOCAL").toUpperCase()} JURISDICTION`;
    const stateCodeMatch = String(settings.gstin || "").match(/^(\d{2})/);
    const stateCode = stateCodeMatch ? `, Code : ${stateCodeMatch[1]},` : "";

    return (
      <div ref={sheetRef} className="print-sheet tpl-tally">
        <div className="tally-watermark" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i}>{settings.companyName}</span>
          ))}
        </div>

        <div className="tally-top-title tally-top-title--centered">
          <strong>{docLabel}</strong>
        </div>

        <div className="tally-outer-box">
          {/* Top 2-Col: Seller Logo + Name + Info on Left, 2x4 Voucher Grid on Right */}
          <div className="tally-header-grid">
            <div className="tally-left-parties">
              <div className="tally-party-cell tally-seller-flex">
                <img
                  src="/seturaksh-logo.png"
                  alt="Seturaksh Logo"
                  className="tally-logo-img"
                />
                <div className="tally-seller-details">
                  {String(settings.companyName || "").toUpperCase().includes("SETURAKSH") ? (
                    <div className="tally-firm-wordmark">
                      <div className="tally-firm-main">SETURAKSH</div>
                      <div className="tally-firm-sub-row">
                        <span className="tally-firm-rule" aria-hidden="true" />
                        <span className="tally-firm-sub">SUSTAINABLE</span>
                        <span className="tally-firm-rule" aria-hidden="true" />
                      </div>
                      <div className="tally-firm-entity">EngiSafe Private Limited</div>
                    </div>
                  ) : (
                    <div className="tally-firm-main" style={{ marginBottom: "4px" }}>
                      {settings.companyName}
                    </div>
                  )}
                  {settings.address && <div className="tally-small">{settings.address}</div>}
                  {settings.phone && <div className="tally-small">Mobile: {settings.phone}</div>}
                  {settings.email && <div className="tally-small">Email: {settings.email}</div>}
                  {settings.gstin && (
                    <div className="tally-small" style={{ marginTop: "4px" }}>
                      <strong>GSTIN / REG NUMBER:</strong> {settings.gstin}
                    </div>
                  )}
                  {settings.state && (
                    <div className="tally-small">
                      State Name : {settings.state}
                      {stateCode}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="tally-meta-grid tabular">
              <div className="tally-meta-cell">
                <div className="tally-label">
                  {isInvoice ? t.invoiceNo : isChallan ? t.challanNo || "Challan No." : "Quotation No."}
                </div>
                <div className="tally-meta-val mono">{doc.number}</div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{t.dated}</div>
                <div className="tally-meta-val">{formatTallyDate(doc.date)}</div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{isChallan ? "Dispatch / LR Note" : t.deliveryNote}</div>
                <div className="tally-meta-val">
                  {isChallan ? doc.challanType || "Supply" : doc.challanNumber || doc.quotationNumber || ""}
                </div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{isChallan ? "Dispatched Through" : t.paymentMode}</div>
                <div className="tally-meta-val">
                  {isChallan
                    ? doc.dispatchMode || "ROAD"
                    : isInvoice && paymentInfo?.balance === 0
                      ? "PAID"
                      : "IMMEDIATE"}
                </div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{isChallan ? "Motor Vehicle No." : t.refNoDate}</div>
                <div className="tally-meta-val">
                  {isChallan ? doc.vehicleNo || "—" : doc.challanNumber || doc.quotationNumber || ""}
                </div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{t.otherRefs}</div>
                <div className="tally-meta-val">{isInter ? "IGST" : "CGST + SGST"}</div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{t.buyersOrderNo}</div>
                <div className="tally-meta-val">{doc.orderNo || ""}</div>
              </div>
              <div className="tally-meta-cell">
                <div className="tally-label">{isChallan ? "Dispatch Date" : t.dated}</div>
                <div className="tally-meta-val">
                  {isChallan
                    ? formatTallyDate(doc.dispatchDate || doc.date)
                    : doc.orderDate
                      ? formatTallyDate(doc.orderDate)
                      : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Buyer (Bill to) Full-Width Row */}
          <div className="tally-buyer-row">
            <div className="tally-label">{t.buyerBillTo}</div>
            <div className="tally-firm-name" style={{ fontSize: "13px", marginTop: "2px" }}>
              {partyName}
            </div>
            {(customer?.email || doc.customerEmail) && (
              <div className="tally-small">Email: {customer?.email || doc.customerEmail}</div>
            )}
            {customer?.phone && <div className="tally-small">Mobile: {customer.phone}</div>}
            {(customer?.gstin || doc.customerGstin) && (
              <div className="tally-small">GSTIN: {customer?.gstin || doc.customerGstin}</div>
            )}
            {customer?.address && <div className="tally-small">{customer.address}</div>}
          </div>

          {/* Particulars Table matching Tally Services Layout */}
          <table className="tally-table tabular">
            <thead>
              <tr>
                <th style={{ width: "44px" }}>{t.slNo}</th>
                <th>{t.descServices}</th>
                <th className="text-center" style={{ width: "86px" }}>Start Date</th>
                <th className="text-center" style={{ width: "86px" }}>End Date</th>
                <th className="text-center" style={{ width: "84px" }}>Duration</th>
                <th className="text-right" style={{ width: "88px" }}>{t.rate}</th>
                <th className="text-right" style={{ width: "96px" }}>{t.amount}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const rowBase = Number(item.qty || 0) * Number(item.rate || 0);
                const startVal = formatTallyDate(item.startDate || doc.date);
                const endVal = formatTallyDate(
                  item.endDate ||
                    (isInvoice
                      ? doc.dueDate
                      : isChallan
                        ? doc.dispatchDate || doc.date
                        : doc.validUntil)
                );
                const durationVal = item.duration || `${item.qty} ${item.unit || "Nos"}`;
                return (
                  <tr key={item.id || idx}>
                    <td className="text-center">{idx + 1}</td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                      {item.hsnCode && (
                        <span className="tally-small" style={{ marginLeft: "6px" }}>
                          (HSN: {item.hsnCode})
                        </span>
                      )}
                    </td>
                    <td className="text-center">{startVal}</td>
                    <td className="text-center">{endVal}</td>
                    <td className="text-center" style={{ fontWeight: 700 }}>{durationVal}</td>
                    <td className="text-right">{formatINR(item.rate)}</td>
                    <td className="text-right" style={{ fontWeight: 700 }}>
                      {formatINR(item.taxable ?? rowBase)}
                    </td>
                  </tr>
                );
              })}

              {Number(doc.discountAmount) > 0 && (
                <tr className="tally-ledger-row">
                  <td />
                  <td style={{ textAlign: "right", fontStyle: "italic" }}>
                    Discount ({doc.discountPercent}%)
                  </td>
                  <td />
                  <td />
                  <td />
                  <td />
                  <td className="text-right">-{formatINR(doc.discountAmount)}</td>
                </tr>
              )}

              {Number(doc.totalTax) > 0 &&
                (isInter ? (
                  <tr className="tally-ledger-row">
                    <td />
                    <td style={{ textAlign: "right", fontWeight: 700 }}>Output IGST</td>
                    <td />
                    <td />
                    <td />
                    <td />
                    <td className="text-right" style={{ fontWeight: 700 }}>
                      {formatINR(doc.igst)}
                    </td>
                  </tr>
                ) : (
                  <>
                    <tr className="tally-ledger-row">
                      <td />
                      <td style={{ textAlign: "right", fontWeight: 700 }}>Output CGST</td>
                      <td />
                      <td />
                      <td />
                      <td />
                      <td className="text-right" style={{ fontWeight: 700 }}>
                        {formatINR(doc.cgst)}
                      </td>
                    </tr>
                    <tr className="tally-ledger-row">
                      <td />
                      <td style={{ textAlign: "right", fontWeight: 700 }}>Output SGST</td>
                      <td />
                      <td />
                      <td />
                      <td />
                      <td className="text-right" style={{ fontWeight: 700 }}>
                        {formatINR(doc.sgst)}
                      </td>
                    </tr>
                  </>
                ))}

              {/* Classic Tally Vertical Body Spacer */}
              <tr className="tally-spacer-row">
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
                <td />
              </tr>
            </tbody>
            <tfoot>
              <tr className="tally-summary-block">
                <td colSpan="4" className="text-right" style={{ verticalAlign: "top" }}>
                  <div style={{ fontWeight: 800 }}>{t.total}</div>
                  {isInvoice && (
                    <>
                      <div style={{ fontWeight: 700, marginTop: "3px" }}>{t.paidAmount}</div>
                      <div style={{ fontWeight: 800, marginTop: "3px" }}>{t.balanceDue}</div>
                    </>
                  )}
                </td>
                <td className="text-center" style={{ verticalAlign: "top", fontWeight: 700 }}>
                  {items.length} Services
                </td>
                <td />
                <td className="text-right" style={{ verticalAlign: "top" }}>
                  <div style={{ fontWeight: 800, fontSize: "12px" }}>
                    {formatINR(doc.grandTotal)}
                  </div>
                  {isInvoice && (
                    <>
                      <div style={{ marginTop: "3px" }}>- {formatINR(paymentInfo.paid)}</div>
                      <div style={{ fontWeight: 800, marginTop: "3px" }}>
                        {formatINR(paymentInfo.balance)}
                      </div>
                      <div style={{ fontSize: "9.5px", marginTop: "3px" }}>
                        Due: {formatTallyDate(doc.dueDate)}
                      </div>
                    </>
                  )}
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Amount Chargeable in Words */}
          <div className="tally-words-bar">
            <div>
              <span>{t.amountInWords}: </span>
              <strong>{amountToWords(doc.grandTotal)}</strong>
            </div>
          </div>

          {/* Bottom 2-Col Split: QR + Declaration (Left) | Bank + Signatory (Right) */}
          <div className="tally-bottom-grid">
            <div className="tally-bottom-left">
              <div className="tally-upi-row">
                <div className="tally-upi-qr-card">
                  <div className="tally-upi-qr-head">
                    {String(settings.companyName || "SETURAKSH").split(/\s+/)[0].toUpperCase()}
                  </div>
                  <TallyQrSvg
                    value={`upi://pay?pa=${settings.upiId || "smartdesk@upi"}&pn=${settings.companyName}&am=${doc.grandTotal}`}
                  />
                  <div className="tally-upi-qr-foot">Scan &amp; Pay</div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "11px" }}>{t.scanToPayUpi}</div>
                  <div className="tally-small" style={{ marginTop: "3px" }}>
                    UPI ID: <strong>{settings.upiId || "smartdesk@upi"}</strong>
                  </div>
                </div>
              </div>

              <div className="tally-declaration-box">
                <div style={{ fontWeight: 700, textDecoration: "underline", fontSize: "10.5px" }}>
                  {t.declaration}
                </div>
                <div className="tally-small" style={{ marginTop: "4px", lineHeight: 1.45 }}>
                  {t.declarationText}
                </div>
                <div className="tally-small" style={{ marginTop: "8px", fontWeight: 700 }}>
                  NOTE:{" "}
                  {doc.notes ||
                    settings.defaultTerms?.split("\n")[0] ||
                    "After due date, applicable late fee terms apply."}
                </div>
              </div>
            </div>

            <div className="tally-bottom-right">
              <div className="tally-bank-wrap">
                <div style={{ fontWeight: 700, textDecoration: "underline", fontSize: "10.5px", marginBottom: "6px" }}>
                  {t.companyBankDetails}
                </div>
                <div className="tally-bank-grid">
                  <span>A/c Holder&apos;s Name</span>
                  <strong>: {settings.companyName}</strong>
                  <span>Bank Name</span>
                  <strong>: {settings.bankName || "—"}</strong>
                  <span>A/c No.</span>
                  <strong className="tabular">: {settings.accountNumber || "—"}</strong>
                  <span>Branch &amp; IFS Code</span>
                  <strong className="mono">: {settings.ifsc || "—"}</strong>
                </div>
              </div>

              <div className="tally-sign-box">
                <div style={{ fontSize: "10.5px", fontWeight: 700 }}>
                  for {settings.companyName}
                </div>
                <div className="tally-sign-graphic" aria-hidden="true">
                  <svg width="96" height="32" viewBox="0 0 96 32">
                    <path
                      d="M10 22 C18 8, 28 24, 38 14 C44 8, 52 24, 62 12 C70 6, 76 20, 88 14"
                      fill="none"
                      stroke="#000000"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <text
                      x="48"
                      y="29"
                      textAnchor="middle"
                      fontSize="7"
                      fontWeight="800"
                      letterSpacing="1.2"
                      fill="#000000"
                    >
                      AUTHORIZED
                    </text>
                  </svg>
                </div>
                <div className="tally-sign-label">{t.authorisedSignatory}</div>
              </div>
            </div>
          </div>

          {/* Bottom Jurisdiction Bar */}
          <div className="tally-jurisdiction-bar">
            <span>{jurisdictionLabel}</span>
            <span>{t.computerGenerated}</span>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "compact") {
    return (
      <div ref={sheetRef} className="print-sheet tpl-compact" style={{ borderTopColor: accentColor }}>
        <div className="tpl-compact-head">
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "6px" }}>
            <SeturakshBrand variant="invoice" />
          </div>
          {settings.companyName &&
            !settings.companyName.toUpperCase().includes("SETURAKSH") && (
              <div style={{ fontFamily: "var(--display)", fontSize: "19px", fontWeight: 800 }}>
                {settings.companyName}
              </div>
            )}
          {settings.tagline && <div className="sheet-muted">{settings.tagline}</div>}
          <div className="sheet-muted" style={{ marginTop: "4px" }}>
            {settings.address} {settings.state ? `, ${settings.state}` : ""}
          </div>
          <div className="sheet-muted">
            {settings.phone} {settings.gstin ? `• GSTIN: ${settings.gstin}` : ""}
          </div>
          <div
            className="tpl-compact-pill"
            style={{ background: accentColor }}
          >
            {isInvoice ? "BILL / TAX INVOICE" : isChallan ? "DELIVERY CHALLAN" : "ESTIMATE / QUOTATION"} &bull; {doc.number}
          </div>
        </div>

        <div className="tpl-compact-meta">
          <div>
            <div className="sheet-box-label">Billed To</div>
            <div style={{ fontWeight: 700, fontSize: "13px" }}>{partyName}</div>
            {customer?.phone && <div className="sheet-muted">{customer.phone}</div>}
            {customer?.gstin && <div className="sheet-muted mono">GSTIN: {customer.gstin}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="sheet-muted">
              <strong>Date:</strong> {formatDate(doc.date)}
            </div>
            <div className="sheet-muted">
              <strong>{isInvoice ? "Due:" : "Valid:"}</strong>{" "}
              {formatDate(isInvoice ? doc.dueDate : doc.validUntil)}
            </div>
            <div style={{ marginTop: "4px" }}>
              <span className={`badge badge-${displayStatus.toLowerCase()}`}>{displayStatus}</span>
            </div>
          </div>
        </div>

        <table className="tpl-compact-table tabular">
          <thead>
            <tr>
              <th>Item</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Rate</th>
              <th className="text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {(doc.items || []).map((item, idx) => (
              <tr key={item.id || idx}>
                <td>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: "11px", color: "#64748b" }}>
                    {item.hsnCode ? `HSN ${item.hsnCode} • ` : ""}GST {item.gstRate}%
                  </div>
                </td>
                <td className="text-right">{item.qty}</td>
                <td className="text-right">{formatINR(item.rate)}</td>
                <td className="text-right" style={{ fontWeight: 600 }}>
                  {formatINR(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: "14px" }}>
          <TotalsBox doc={doc} isInvoice={isInvoice} paymentInfo={paymentInfo} accentColor={accentColor} />
        </div>

        <div className="sheet-words" style={{ borderLeftColor: accentColor, marginTop: "12px" }}>
          <strong>In Words:</strong> {amountToWords(doc.grandTotal)}
        </div>

        <div className="tpl-compact-foot">
          {settings.upiId && (
            <div className="sheet-muted">
              <strong>Pay via UPI:</strong> <span className="mono">{settings.upiId}</span>
            </div>
          )}
          <div style={{ fontWeight: 700, fontSize: "12px", marginTop: "6px", color: accentColor }}>
            Thank you for your business!
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "gstpro") {
    const isInter = doc.taxMode === "inter";
    return (
      <div ref={sheetRef} className="print-sheet tpl-gstpro" style={{ borderTopColor: accentColor }}>
        <div className="tpl-gst-banner" style={{ borderColor: "#0f172a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: accentColor, color: "#fff" }}>
            <span style={{ fontFamily: "var(--display)", fontWeight: 800, fontSize: "15px", letterSpacing: "0.06em" }}>
              {docLabel}
            </span>
            <span style={{ fontSize: "11.5px", fontWeight: 600 }}>
              {isInter ? "INTER-STATE SUPPLY (IGST)" : "INTRA-STATE SUPPLY (CGST + SGST)"}
            </span>
          </div>

          <div className="tpl-gst-grid2">
            <div style={{ padding: "12px 14px" }}>
              <SeturakshBrand variant="invoice" />
              {settings.companyName &&
                !settings.companyName.toUpperCase().includes("SETURAKSH") && (
                  <div className="sheet-company-name" style={{ fontSize: "16px", marginTop: "4px" }}>
                    {settings.companyName}
                  </div>
                )}
              <div className="sheet-muted" style={{ marginTop: "6px" }}>
                {settings.address}{settings.state ? `, ${settings.state}` : ""}
              </div>
              <div className="sheet-muted">
                <strong>GSTIN:</strong> <span className="mono">{settings.gstin || "—"}</span>
                {settings.pan ? ` • PAN: ${settings.pan}` : ""}
              </div>
              <div className="sheet-muted">
                {settings.email} {settings.phone ? `• ${settings.phone}` : ""}
              </div>
            </div>

            <div style={{ padding: "12px 14px" }}>
              <table className="tpl-gst-meta tabular">
                <tbody>
                  <tr>
                    <td>{isInvoice ? "Invoice No" : isChallan ? "Challan No" : "Quotation No"}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>{doc.number}</td>
                  </tr>
                  <tr>
                    <td>Issue Date</td>
                    <td>{formatDate(doc.date)}</td>
                  </tr>
                  <tr>
                    <td>{isInvoice ? "Due Date" : "Valid Until"}</td>
                    <td>{formatDate(isInvoice ? doc.dueDate : doc.validUntil)}</td>
                  </tr>
                  <tr>
                    <td>Place of Supply</td>
                    <td>{customer?.state || settings.state || "—"}</td>
                  </tr>
                  <tr>
                    <td>Status</td>
                    <td><strong>{displayStatus}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="tpl-gst-grid2">
            <div style={{ padding: "11px 14px" }}>
              <div className="sheet-box-label">Details of Receiver / Billed To</div>
              <div style={{ fontWeight: 700, fontSize: "13.5px" }}>{partyName}</div>
              <div className="sheet-muted">Contact: {customer?.name || doc.customerName}</div>
              {customer?.address && (
                <div className="sheet-muted">
                  {customer.address}{customer.state ? `, ${customer.state}` : ""}
                </div>
              )}
              <div className="sheet-muted">
                <strong>GSTIN:</strong> <span className="mono">{customer?.gstin || "Unregistered"}</span>
              </div>
            </div>
            <div style={{ padding: "11px 14px" }}>
              <div className="sheet-box-label">Bank &amp; Remittance Details</div>
              <BankBlock settings={settings} />
            </div>
          </div>
        </div>

        <table className="tpl-gst-table tabular">
          <thead>
            <tr style={{ background: "#f1f5f9" }}>
              <th>#</th>
              <th>Item Description</th>
              <th>HSN/SAC</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Rate</th>
              <th className="text-right">Taxable</th>
              {isInter ? (
                <th className="text-right">IGST</th>
              ) : (
                <>
                  <th className="text-right">CGST</th>
                  <th className="text-right">SGST</th>
                </>
              )}
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(doc.items || []).map((item, idx) => {
              const halfTax = (Number(item.taxAmount) || 0) / 2;
              const halfRate = (Number(item.gstRate) || 0) / 2;
              return (
                <tr key={item.id || idx}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 600 }}>{item.name}</td>
                  <td className="mono">{item.hsnCode || "—"}</td>
                  <td className="text-right">{item.qty}</td>
                  <td className="text-right">{formatINR(item.rate)}</td>
                  <td className="text-right">{formatINR(item.taxable)}</td>
                  {isInter ? (
                    <td className="text-right">
                      <div>{formatINR(item.taxAmount)}</div>
                      <div style={{ fontSize: "10px", color: "#64748b" }}>{item.gstRate}%</div>
                    </td>
                  ) : (
                    <>
                      <td className="text-right">
                        <div>{formatINR(halfTax)}</div>
                        <div style={{ fontSize: "10px", color: "#64748b" }}>{halfRate}%</div>
                      </td>
                      <td className="text-right">
                        <div>{formatINR(halfTax)}</div>
                        <div style={{ fontSize: "10px", color: "#64748b" }}>{halfRate}%</div>
                      </td>
                    </>
                  )}
                  <td className="text-right" style={{ fontWeight: 700 }}>
                    {formatINR(item.lineTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="sheet-bottom">
          <div>
            <div className="sheet-words" style={{ borderLeftColor: accentColor }}>
              <strong>Total Invoice Amount in Words:</strong>
              <div>{amountToWords(doc.grandTotal)}</div>
            </div>
            {doc.notes && (
              <div style={{ marginTop: "10px" }}>
                <div className="sheet-box-label">Remarks</div>
                <div className="sheet-muted">{doc.notes}</div>
              </div>
            )}
            {doc.terms && (
              <div style={{ marginTop: "10px" }}>
                <div className="sheet-box-label">Terms &amp; Conditions</div>
                <div className="sheet-muted" style={{ whiteSpace: "pre-line" }}>{doc.terms}</div>
              </div>
            )}
          </div>
          <TotalsBox doc={doc} isInvoice={isInvoice} paymentInfo={paymentInfo} accentColor={accentColor} />
        </div>

        <div className="sheet-footer">
          <div className="sheet-muted">Certified that the particulars given above are true and correct.</div>
          <div className="sheet-sign">
            <div style={{ fontSize: "12px", fontWeight: 700 }}>For {settings.companyName}</div>
            <div className="sheet-sign-line">Authorised Signatory</div>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === "modern") {
    return (
      <div ref={sheetRef} className="print-sheet tpl-modern" style={{ borderTopColor: accentColor, borderTop: "none" }}>
        <div className="tpl-modern-stripe" style={{ background: accentColor }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "24px" }}>
          <div>
            <div
              style={{
                display: "inline-block",
                padding: 0,
                background: "transparent",
                color: accentColor,
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "0.08em",
                marginBottom: "8px",
              }}
            >
              {docLabel}
            </div>
            <SeturakshBrand variant="invoice" />
            {settings.companyName &&
              !settings.companyName.toUpperCase().includes("SETURAKSH") && (
                <div className="sheet-company-name" style={{ fontSize: "18px", marginTop: "6px" }}>
                  {settings.companyName}
                </div>
              )}
            <div className="sheet-muted" style={{ marginTop: "6px", maxWidth: "330px" }}>
              {settings.address}{settings.state ? `, ${settings.state}` : ""}
            </div>
            <div className="sheet-muted">
              {settings.gstin ? `GSTIN: ${settings.gstin} • ` : ""}{settings.email}
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div className="mono" style={{ fontSize: "20px", fontWeight: 700, color: accentColor }}>
              {doc.number}
            </div>
            <div style={{ marginTop: "6px" }}>
              <span className={`badge badge-${displayStatus.toLowerCase()}`}>{displayStatus}</span>
            </div>
            <div className="sheet-muted tabular" style={{ marginTop: "10px" }}>
              Issued: <strong>{formatDate(doc.date)}</strong>
            </div>
            <div className="sheet-muted tabular">
              {isInvoice ? "Due:" : "Valid Until:"}{" "}
              <strong>{formatDate(isInvoice ? doc.dueDate : doc.validUntil)}</strong>
            </div>
          </div>
        </div>

        <div className="tpl-modern-billbar">
          <div>
            <div className="sheet-box-label">Billed To</div>
            <div style={{ fontWeight: 700, fontSize: "14.5px" }}>{partyName}</div>
            <div className="sheet-muted">
              {customer?.name || doc.customerName} {customer?.phone ? `• ${customer.phone}` : ""}
            </div>
            {customer?.address && <div className="sheet-muted">{customer.address}</div>}
            {customer?.gstin && <div className="sheet-muted mono">GSTIN: {customer.gstin}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="sheet-box-label">{isInvoice ? "Amount Due" : "Quoted Total"}</div>
            <div
              className="tabular"
              style={{
                fontFamily: "var(--display)",
                fontSize: "24px",
                fontWeight: 800,
                color: accentColor,
              }}
            >
              {formatINR(isInvoice ? paymentInfo.balance : doc.grandTotal)}
            </div>
            <div className="sheet-muted">
              {doc.taxMode === "inter" ? "IGST Applied" : "CGST + SGST Applied"}
            </div>
          </div>
        </div>

        <table className="tpl-modern-table tabular">
          <thead>
            <tr style={{ borderBottomColor: accentColor }}>
              <th>Description</th>
              <th>HSN/SAC</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Rate</th>
              <th className="text-right">GST</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(doc.items || []).map((item, idx) => (
              <tr key={item.id || idx}>
                <td style={{ fontWeight: 600 }}>{item.name}</td>
                <td className="mono">{item.hsnCode || "—"}</td>
                <td className="text-right">{item.qty}</td>
                <td className="text-right">{formatINR(item.rate)}</td>
                <td className="text-right">{item.gstRate}%</td>
                <td className="text-right" style={{ fontWeight: 700 }}>
                  {formatINR(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="sheet-bottom">
          <div>
            <div className="sheet-box" style={{ marginBottom: "12px" }}>
              <div className="sheet-box-label">Payment Instructions</div>
              <BankBlock settings={settings} />
            </div>
            <div className="sheet-words" style={{ borderLeftColor: accentColor }}>
              <strong>In Words:</strong> {amountToWords(doc.grandTotal)}
            </div>
            {doc.terms && (
              <div style={{ marginTop: "10px" }}>
                <div className="sheet-box-label">Terms</div>
                <div className="sheet-muted" style={{ whiteSpace: "pre-line" }}>{doc.terms}</div>
              </div>
            )}
          </div>
          <TotalsBox doc={doc} isInvoice={isInvoice} paymentInfo={paymentInfo} accentColor={accentColor} />
        </div>

        <div className="sheet-footer">
          <div className="sheet-muted">{doc.notes || "Thank you for partnering with us."}</div>
          <div className="sheet-sign">
            <div style={{ fontSize: "12px", fontWeight: 700 }}>For {settings.companyName}</div>
            <div className="sheet-sign-line">Authorized Signatory</div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Executive Classic
  return (
    <div ref={sheetRef} className="print-sheet" style={{ borderTopColor: accentColor }}>
      <div className="sheet-top">
        <div>
          <SeturakshBrand variant="invoice" />
          {settings.companyName &&
            !settings.companyName.toUpperCase().includes("SETURAKSH") && (
              <div className="sheet-company-name" style={{ marginTop: "6px" }}>
                {settings.companyName}
              </div>
            )}
          {settings.tagline && <div className="sheet-muted" style={{ marginTop: "4px" }}>{settings.tagline}</div>}
          <div className="sheet-muted" style={{ marginTop: "6px", maxWidth: "360px" }}>
            {settings.address}
            {settings.state ? `, ${settings.state}` : ""}
          </div>
          <div className="sheet-muted">
            {settings.gstin && (
              <span>
                GSTIN: <strong>{settings.gstin}</strong>
              </span>
            )}
            {settings.pan && <span> &bull; PAN: {settings.pan}</span>}
          </div>
          <div className="sheet-muted">
            {settings.email} {settings.phone ? `• ${settings.phone}` : ""}
          </div>
        </div>

        <div>
          <div className="sheet-doc-type" style={{ color: accentColor }}>
            {docLabel}
          </div>
          <table className="sheet-meta-table tabular">
            <tbody>
              <tr>
                <td>{isInvoice ? "Invoice #" : isChallan ? "Challan #" : "Quotation #"}</td>
                <td className="mono">{doc.number}</td>
              </tr>
              <tr>
                <td>Date</td>
                <td>{formatDate(doc.date)}</td>
              </tr>
              <tr>
                <td>{isInvoice ? "Due Date" : "Valid Until"}</td>
                <td>{formatDate(isInvoice ? doc.dueDate : doc.validUntil)}</td>
              </tr>
              {doc.quotationNumber && (
                <tr>
                  <td>Ref. Quote</td>
                  <td className="mono">{doc.quotationNumber}</td>
                </tr>
              )}
              <tr>
                <td>Tax Regime</td>
                <td>{doc.taxMode === "inter" ? "IGST (Inter-State)" : "CGST + SGST"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="sheet-parties">
        <div className="sheet-box">
          <div className="sheet-box-label">Bill To</div>
          <div style={{ fontWeight: 700, fontSize: "14px" }}>{partyName}</div>
          <div className="sheet-muted">Attn: {customer?.name || doc.customerName}</div>
          {customer?.address && (
            <div className="sheet-muted">
              {customer.address}
              {customer.state ? `, ${customer.state}` : ""}
            </div>
          )}
          {customer?.gstin && (
            <div className="sheet-muted">
              GSTIN: <strong>{customer.gstin}</strong>
            </div>
          )}
          <div className="sheet-muted">
            {customer?.phone} {customer?.email ? `• ${customer.email}` : ""}
          </div>
        </div>

        <div className="sheet-box">
          <div className="sheet-box-label">Bank &amp; Payment Details</div>
          <BankBlock settings={settings} />
        </div>
      </div>

      <table className="sheet-table tabular">
        <thead>
          <tr>
            <th style={{ width: "34px" }}>#</th>
            <th>Item &amp; Description</th>
            <th>HSN/SAC</th>
            <th className="text-right">Qty</th>
            <th className="text-right">Rate</th>
            <th className="text-right">GST</th>
            <th className="text-right">Tax Amt</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {(doc.items || []).map((item, idx) => (
            <tr key={item.id || idx}>
              <td>{idx + 1}</td>
              <td style={{ fontWeight: 600 }}>{item.name}</td>
              <td className="mono">{item.hsnCode || "—"}</td>
              <td className="text-right">{item.qty}</td>
              <td className="text-right">{formatINR(item.rate)}</td>
              <td className="text-right">{item.gstRate}%</td>
              <td className="text-right">{formatINR(item.taxAmount)}</td>
              <td className="text-right" style={{ fontWeight: 600 }}>
                {formatINR(item.lineTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="sheet-bottom">
        <div>
          <div className="sheet-words" style={{ borderLeftColor: accentColor }}>
            <strong>Amount in Words:</strong> {amountToWords(doc.grandTotal)}
          </div>
          {doc.notes && (
            <div style={{ marginTop: "12px" }}>
              <div className="sheet-box-label">Notes</div>
              <div className="sheet-muted">{doc.notes}</div>
            </div>
          )}
          {doc.terms && (
            <div style={{ marginTop: "12px" }}>
              <div className="sheet-box-label">Terms &amp; Conditions</div>
              <div className="sheet-muted" style={{ whiteSpace: "pre-line" }}>
                {doc.terms}
              </div>
            </div>
          )}
        </div>

        <TotalsBox doc={doc} isInvoice={isInvoice} paymentInfo={paymentInfo} accentColor={accentColor} />
      </div>

      <div className="sheet-footer">
        <div className="sheet-muted">
          This is a computer-generated {isInvoice ? "tax invoice" : isChallan ? "delivery challan" : "quotation"}.
        </div>
        <div className="sheet-sign">
          <div style={{ fontSize: "12px", fontWeight: 700 }}>For {settings.companyName}</div>
          <div className="sheet-sign-line">Authorized Signatory</div>
        </div>
      </div>
    </div>
  );
}
