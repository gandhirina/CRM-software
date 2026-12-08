import { useState, useEffect, useCallback, useMemo } from "react";
import "./App.css";
import {
  BarChartIcon,
  CheckIcon,
  CreditCardIcon,
  DashboardIcon,
  FileTextIcon,
  KanbanIcon,
  LayersIcon,
  MenuIcon,
  MoonIcon,
  PackageIcon,
  PlusIcon,
  QrCodeIcon,
  ReceiptIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  TruckIcon,
  UsersIcon,
  ZapIcon,
} from "./components/Icons";
import DocumentModal from "./components/DocumentModal";
import DocumentPreviewModal from "./components/DocumentPreviewModal";
import PaymentModal from "./components/PaymentModal";
import WhatsAppBillModal from "./components/WhatsAppBillModal";
import AIChatWidget from "./components/AIChatWidget";
import { SeturakshBrand } from "./components/SeturakshBrand";
import { createDemoDataset, DEFAULT_SETTINGS } from "./data/demoData";
import CustomersPage from "./pages/CustomersPage";
import DashboardPage from "./pages/DashboardPage";
import DocumentsPage from "./pages/DocumentsPage";
import PaymentsPage from "./pages/PaymentsPage";
import ProductsPage from "./pages/ProductsPage";
import ReportsPage from "./pages/ReportsPage";
import SalesPipelinePage from "./pages/SalesPipelinePage";
import SettingsPage from "./pages/SettingsPage";
import SmartHubPage from "./pages/SmartHubPage";
import SmartBillingPage from "./pages/SmartBillingPage";
import { formatINR, generateDocNumber, getInvoicePaymentSummary, todayISO } from "./utils/format";
import { getTranslations, LANGUAGES } from "./utils/translations";

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialData() {
  const initialized = localStorage.getItem("crm_initialized");
  const hasExisting =
    localStorage.getItem("customers") ||
    localStorage.getItem("products") ||
    localStorage.getItem("quotations") ||
    localStorage.getItem("invoices");

  if (!initialized && !hasExisting) {
    localStorage.setItem("crm_initialized", "true");
    return createDemoDataset();
  }

  const savedCustomers = readStorage("customers", []);
  const savedPipelineRaw = localStorage.getItem("crm_pipeline");
  const pipeline =
    savedPipelineRaw !== null
      ? readStorage("crm_pipeline", [])
      : savedCustomers.some((c) => c.id === 1001)
        ? createDemoDataset().pipeline
        : [];

  const savedChallansRaw = localStorage.getItem("challans");
  const challans =
    savedChallansRaw !== null
      ? readStorage("challans", [])
      : savedCustomers.some((c) => c.id === 1001)
        ? createDemoDataset().challans
        : [];

  return {
    customers: savedCustomers,
    products: readStorage("products", []),
    quotations: readStorage("quotations", []),
    invoices: readStorage("invoices", []),
    challans,
    payments: readStorage("payments", []),
    pipeline,
  };
}

const PAGE_META = {
  Dashboard: { title: "Dashboard", subtitle: "Client relationships, billing velocity & smart growth" },
  Customers: { title: "Customers", subtitle: "Client directory, GSTIN & billing details" },
  Products: { title: "Products & Services", subtitle: "Catalog with HSN/SAC codes & GST slabs" },
  Pipeline: { title: "Sales Pipeline", subtitle: "Track regular product deals & generate quotations" },
  Quotations: { title: "Quotations", subtitle: "Create proposals & convert to tax invoices" },
  Challans: { title: "Delivery Challans", subtitle: "Dispatch slips, goods movement, Tally print & invoice conversion" },
  Invoices: { title: "GST Tax Invoices", subtitle: "Generate, print PDF & track collections" },
  SmartBilling: { title: "AI Smart Billing", subtitle: "Natural-language GST invoice & quotation generator" },
  Payments: { title: "Payments Ledger", subtitle: "UPI, bank transfer & settlement tracking" },
  Reports: { title: "Reports & GST Summary", subtitle: "Output GST liability & revenue insights" },
  SmartHub: { title: "SmartDesk Hub", subtitle: "QR invoice scan, WhatsApp billing & Phases 1–6" },
  Settings: { title: "Settings", subtitle: "Company profile, bank details & data backup" },
};

export default function App() {
  const [initial] = useState(getInitialData);
  const [page, setPage] = useState("Dashboard");
  const [smartHubTab, setSmartHubTab] = useState("qr");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("crm_theme") || "light");
  const [lang, setLang] = useState(() => localStorage.getItem("crm_lang") || "en");
  const [globalQuery, setGlobalQuery] = useState("");
  const t = getTranslations(lang);

  const [customers, setCustomers] = useState(initial.customers);
  const [products, setProducts] = useState(initial.products);
  const [quotations, setQuotations] = useState(initial.quotations);
  const [invoices, setInvoices] = useState(initial.invoices);
  const [challans, setChallans] = useState(initial.challans || []);
  const [payments, setPayments] = useState(initial.payments);
  const [pipeline, setPipeline] = useState(initial.pipeline || []);
  const [settings, setSettings] = useState(() => {
    const saved = readStorage("crm_settings", {});
    const isLegacyDefault = saved.companyName === "Apex Cloud Solutions Pvt. Ltd.";
    const needsTallyDefault = !saved.defaultTemplate || saved.defaultTemplate === "executive";
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      ...(isLegacyDefault
        ? {
            companyName: DEFAULT_SETTINGS.companyName,
            tagline: DEFAULT_SETTINGS.tagline,
          }
        : {}),
      ...(needsTallyDefault ? { defaultTemplate: "tally" } : {}),
    };
  });

  const [docModal, setDocModal] = useState(null); // { type: 'quotation' | 'invoice', doc: object | null }
  const [previewState, setPreviewState] = useState(null); // { type, doc }
  const [whatsAppModal, setWhatsAppModal] = useState(null); // { mode: 'single' | 'batch', docType, doc }
  const [paymentModalInv, setPaymentModalInv] = useState(undefined); // undefined=closed, null=open select, object=open preselected
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem("customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("quotations", JSON.stringify(quotations));
  }, [quotations]);

  useEffect(() => {
    localStorage.setItem("invoices", JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem("challans", JSON.stringify(challans));
  }, [challans]);

  useEffect(() => {
    localStorage.setItem("payments", JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem("crm_pipeline", JSON.stringify(pipeline));
  }, [pipeline]);

  useEffect(() => {
    localStorage.setItem("crm_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("crm_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("crm_lang", lang);
  }, [lang]);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    for (const inv of invoices) {
      if (
        (inv.number || "").toLowerCase().includes(q) ||
        (inv.customerCompany || "").toLowerCase().includes(q) ||
        (inv.customerName || "").toLowerCase().includes(q)
      ) {
        results.push({
          key: `inv-${inv.id}`,
          kind: "Invoice",
          title: inv.number,
          sub: inv.customerCompany || inv.customerName,
          right: formatINR(inv.grandTotal),
          onSelect: () => setPreviewState({ type: "invoice", doc: inv }),
        });
      }
    }
    for (const qt of quotations) {
      if (
        (qt.number || "").toLowerCase().includes(q) ||
        (qt.customerCompany || "").toLowerCase().includes(q) ||
        (qt.customerName || "").toLowerCase().includes(q)
      ) {
        results.push({
          key: `qt-${qt.id}`,
          kind: "Quote",
          title: qt.number,
          sub: qt.customerCompany || qt.customerName,
          right: formatINR(qt.grandTotal),
          onSelect: () => setPreviewState({ type: "quotation", doc: qt }),
        });
      }
    }
    for (const dc of challans) {
      if (
        (dc.number || "").toLowerCase().includes(q) ||
        (dc.customerCompany || "").toLowerCase().includes(q) ||
        (dc.customerName || "").toLowerCase().includes(q) ||
        (dc.vehicleNo || "").toLowerCase().includes(q)
      ) {
        results.push({
          key: `dc-${dc.id}`,
          kind: "Challan",
          title: dc.number,
          sub: dc.customerCompany || dc.customerName,
          right: formatINR(dc.grandTotal),
          onSelect: () => setPreviewState({ type: "challan", doc: dc }),
        });
      }
    }
    for (const c of customers) {
      if (
        (c.name || "").toLowerCase().includes(q) ||
        (c.company || "").toLowerCase().includes(q) ||
        (c.gstin || "").toLowerCase().includes(q)
      ) {
        results.push({
          key: `cust-${c.id}`,
          kind: "Client",
          title: c.company || c.name,
          sub: c.email,
          right: c.state || "Client",
          onSelect: () => setPage("Customers"),
        });
      }
    }
    return results.slice(0, 8);
  }, [globalQuery, invoices, quotations, challans, customers]);

  const notify = useCallback((message, variant = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  function navigateTo(target) {
    setPage(target);
    setSidebarOpen(false);
  }

  function openSmartHub(tabName = "qr") {
    setSmartHubTab(tabName);
    setPage("SmartHub");
    setSidebarOpen(false);
  }

  // Customer handlers
  function handleSaveCustomer(customer) {
    setCustomers((prev) => {
      const exists = prev.some((c) => c.id === customer.id);
      return exists ? prev.map((c) => (c.id === customer.id ? customer : c)) : [customer, ...prev];
    });
    notify(`Customer "${customer.company || customer.name}" saved.`);
  }

  function handleDeleteCustomer(id) {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    notify("Customer removed.", "info");
  }

  // Product handlers
  function handleSaveProduct(product) {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [product, ...prev];
    });
    notify(`Item "${product.productName}" saved.`);
  }

  function handleDeleteProduct(id) {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    notify("Product removed from catalog.", "info");
  }

  // Pipeline handlers
  function handleSaveDeal(deal) {
    setPipeline((prev) => {
      const exists = prev.some((d) => d.id === deal.id);
      return exists ? prev.map((d) => (d.id === deal.id ? deal : d)) : [deal, ...prev];
    });
    notify(`Pipeline deal "${deal.title}" saved.`);
  }

  function handleDeleteDeal(id) {
    setPipeline((prev) => prev.filter((d) => d.id !== id));
    notify("Pipeline deal removed.", "info");
  }

  function handleDealStageChange(id, stage) {
    setPipeline((prev) => prev.map((d) => (d.id === id ? { ...d, stage } : d)));
    notify(`Deal moved to ${stage}.`);
  }

  function handleMakeQuotationFromDeal(deal) {
    setDocModal({
      type: "quotation",
      doc: {
        customerId: deal.customerId,
        pipelineDealId: deal.id,
        status: "Sent",
        notes: deal.notes || `Prepared from pipeline deal: ${deal.title}`,
        items: (deal.items || []).map((item) => ({ ...item, id: Date.now() + Math.random() })),
      },
    });
  }

  // Quotation & Invoice handlers
  function openNewDocument(type, prefillCustomerId = null) {
    if (customers.length === 0) {
      notify("Add a customer first before creating a document.", "error");
      navigateTo("Customers");
      return;
    }
    const stub = prefillCustomerId ? { customerId: prefillCustomerId } : null;
    setDocModal({ type, doc: stub });
  }

  function handleSaveDocument(docOrType, maybeDoc = null) {
    const isTwoArgCall = typeof docOrType === "string" && maybeDoc;
    const resolvedType = isTwoArgCall ? docOrType : docModal?.type || "invoice";
    const docData = isTwoArgCall ? maybeDoc : docOrType;
    const isInvoice = resolvedType === "invoice";
    const isChallan = resolvedType === "challan";
    const setter = isInvoice ? setInvoices : isChallan ? setChallans : setQuotations;

    setter((prev) => {
      const exists = prev.some((d) => d.id === docData.id);
      return exists ? prev.map((d) => (d.id === docData.id ? docData : d)) : [docData, ...prev];
    });

    if (resolvedType === "quotation" && docData.pipelineDealId) {
      setPipeline((prev) =>
        prev.map((d) =>
          d.id === docData.pipelineDealId
            ? {
                ...d,
                quotationId: docData.id,
                quotationNumber: docData.number,
                stage: d.stage === "Won" ? "Won" : "Quote Sent",
              }
            : d
        )
      );
    }

    const typeLabel = isInvoice ? "Invoice" : isChallan ? "Delivery Challan" : "Quotation";
    notify(`${typeLabel} ${docData.number} saved.`);
    setDocModal(null);
  }

  function handleDeleteDocument(type, id) {
    if (type === "invoice") {
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      setPayments((prev) => prev.filter((p) => p.invoiceId !== id));
      notify("Invoice deleted.", "info");
    } else if (type === "challan") {
      setChallans((prev) => prev.filter((c) => c.id !== id));
      notify("Delivery Challan deleted.", "info");
    } else {
      setQuotations((prev) => prev.filter((q) => q.id !== id));
      notify("Quotation deleted.", "info");
    }
  }

  function handleQuotationStatusChange(id, status) {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    notify(`Quotation status updated to ${status}.`);
  }

  function handleChallanStatusChange(id, status) {
    setChallans((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    notify(`Delivery Challan status updated to ${status}.`);
  }

  function handleConvertToInvoice(sourceDoc, sourceType = "quotation") {
    const newNumber = generateDocNumber(settings.invoicePrefix || "INV", invoices);
    const isFromChallan = sourceType === "challan" || Boolean(sourceDoc.dispatchDate || sourceDoc.challanType);
    const newInvoice = {
      ...sourceDoc,
      id: Date.now(),
      number: newNumber,
      ...(isFromChallan ? { challanNumber: sourceDoc.number } : { quotationNumber: sourceDoc.number }),
      date: todayISO(),
      dueDate: todayISO(15),
      status: "Unpaid",
    };
    delete newInvoice.validUntil;
    delete newInvoice.dispatchDate;

    setInvoices((prev) => [newInvoice, ...prev]);
    if (isFromChallan) {
      setChallans((prev) =>
        prev.map((c) => (c.id === sourceDoc.id ? { ...c, status: "Converted" } : c))
      );
    } else {
      setQuotations((prev) =>
        prev.map((q) => (q.id === sourceDoc.id ? { ...q, status: "Converted" } : q))
      );
    }
    setPreviewState({ type: "invoice", doc: newInvoice });
    notify(`Converted ${sourceDoc.number} to Tax Invoice ${newNumber}!`);
  }

  // Payment handlers
  function handleSavePayment(payment) {
    setPayments((prev) => [payment, ...prev]);
    notify(`Payment of ₹${payment.amount.toLocaleString("en-IN")} recorded for ${payment.invoiceNumber}.`);
    setPaymentModalInv(undefined);
  }

  function handleDeletePayment(id) {
    setPayments((prev) => prev.filter((p) => p.id !== id));
    notify("Payment entry deleted.", "info");
  }

  // Settings & Data management
  function handleSaveSettings(nextSettings) {
    setSettings(nextSettings);
    notify("Business settings saved.");
  }

  function handleLoadDemo() {
    const demo = createDemoDataset();
    setCustomers(demo.customers);
    setProducts(demo.products);
    setQuotations(demo.quotations);
    setInvoices(demo.invoices);
    setChallans(demo.challans || []);
    setPayments(demo.payments);
    setPipeline(demo.pipeline || []);
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem("crm_initialized", "true");
    notify("Sample CRM & GST billing data loaded!");
  }

  function handleExportBackup() {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      customers,
      products,
      pipeline,
      quotations,
      challans,
      invoices,
      payments,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `billflow-crm-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("JSON backup downloaded.");
  }

  function handleResetAll() {
    setCustomers([]);
    setProducts([]);
    setQuotations([]);
    setChallans([]);
    setInvoices([]);
    setPayments([]);
    setPipeline([]);
    localStorage.setItem("crm_initialized", "true");
    notify("All CRM records cleared.", "info");
  }

  const openQuotesCount = quotations.filter(
    (q) => q.status !== "Converted" && q.status !== "Rejected"
  ).length;
  const openChallansCount = challans.filter(
    (c) => c.status !== "Converted" && c.status !== "Cancelled"
  ).length;
  const unpaidInvoicesCount = invoices.filter(
    (inv) => getInvoicePaymentSummary(inv, payments).balance > 0
  ).length;

  const navGroups = [
    {
      label: t.navMain,
      items: [{ id: "Dashboard", label: t.Dashboard, icon: <DashboardIcon /> }],
    },
    {
      label: t.navCrm,
      items: [
        { id: "Customers", label: t.Customers, icon: <UsersIcon />, badge: customers.length || null },
        { id: "Products", label: t.Products, icon: <PackageIcon />, badge: products.length || null },
      ],
    },
    {
      label: t.navBilling,
      items: [
        { id: "Pipeline", label: t.Pipeline, icon: <KanbanIcon />, badge: pipeline.filter((d) => d.stage !== "Won").length || null },
        { id: "Quotations", label: t.Quotations, icon: <FileTextIcon />, badge: openQuotesCount || null },
        { id: "Challans", label: t.Challans, icon: <TruckIcon />, badge: openChallansCount || null },
        { id: "Invoices", label: t.Invoices, icon: <ReceiptIcon />, badge: unpaidInvoicesCount || null },
        { id: "SmartBilling", label: t.SmartBilling, icon: <ZapIcon /> },
        { id: "Payments", label: t.Payments, icon: <CreditCardIcon /> },
      ],
    },
    {
      label: t.navSmart,
      items: [
        { id: "SmartHub-qr", targetPage: "SmartHub", tab: "qr", label: t.qrScan, icon: <QrCodeIcon /> },
        { id: "SmartHub-phases", targetPage: "SmartHub", tab: "phases", label: t.phases16, icon: <LayersIcon /> },
      ],
    },
    {
      label: t.navInsights,
      items: [
        { id: "Reports", label: t.Reports, icon: <BarChartIcon /> },
        { id: "Settings", label: t.Settings, icon: <SettingsIcon /> },
      ],
    },
  ];

  const meta = t.pageMeta[page] || PAGE_META[page] || PAGE_META.Dashboard;
  const previewCustomer = previewState
    ? customers.find((c) => c.id === previewState.doc.customerId)
    : null;

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-overlay no-print" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar no-print ${sidebarOpen ? "open" : ""}`}>
        <div className="brand brand--lockup">
          <SeturakshBrand variant="sidebar" />
        </div>

        {navGroups.map((group) => (
          <div key={group.label} className="nav-section">
            <div className="nav-section-label">{group.label}</div>
            {group.items.map((item) => {
              const isActive = item.targetPage
                ? page === item.targetPage && smartHubTab === item.tab
                : page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() =>
                    item.targetPage ? openSmartHub(item.tab) : navigateTo(item.id)
                  }
                >
                  <span className="nav-item-left">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? <span className="nav-badge tabular">{item.badge}</span> : null}
                </button>
              );
            })}
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="sidebar-company-status">
            <span className="status-pulse" />
            <span>GST Billing Active</span>
          </div>
          <div className="sidebar-company-name">{settings.companyName}</div>
          <div className="sidebar-company-gst mono">
            {settings.gstin ? `GSTIN: ${settings.gstin}` : "Configure GSTIN in Settings"}
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon />
            </button>
            <div>
              <h1 className="topbar-title">{meta.title}</h1>
              <div className="topbar-subtitle">{meta.subtitle}</div>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="global-search">
              <span className="global-search-icon">
                <SearchIcon size={15} />
              </span>
              <input
                className="global-search-input"
                placeholder={t.searchPlaceholder}
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
              />
              {globalQuery.trim() && (
                <div className="global-search-dropdown">
                  {searchResults.length === 0 ? (
                    <div style={{ padding: "10px 12px", fontSize: "12.5px", color: "var(--text-muted)" }}>
                      No matching invoices, quotes, or clients.
                    </div>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.key}
                        type="button"
                        className="search-result-item"
                        onClick={() => {
                          res.onSelect();
                          setGlobalQuery("");
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "13px" }}>
                            <span className="badge badge-sent" style={{ marginRight: "6px" }}>
                              {res.kind}
                            </span>
                            {res.title}
                          </div>
                          <div className="cell-sub">{res.sub}</div>
                        </div>
                        <span className="tabular" style={{ fontSize: "12px", fontWeight: 600 }}>
                          {res.right}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="lang-switcher" role="group" aria-label="Language switcher">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`lang-btn ${lang === item.code ? "active" : ""}`}
                  onClick={() => setLang(item.code)}
                  title={item.label}
                >
                  {item.short}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              aria-label="Toggle theme"
            >
              {theme === "light" ? <MoonIcon /> : <SunIcon />}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openNewDocument("quotation")}
            >
              <PlusIcon size={15} /> {t.newQuotation}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openNewDocument("invoice")}
            >
              <PlusIcon size={15} /> {t.newInvoice}
            </button>
          </div>
        </header>

        <main className="content no-print">
          {page === "Dashboard" && (
            <DashboardPage
              customers={customers}
              products={products}
              quotations={quotations}
              invoices={invoices}
              payments={payments}
              lang={lang}
              onNavigate={navigateTo}
              onOpenSmartHub={openSmartHub}
              onNewQuotation={() => openNewDocument("quotation")}
              onNewInvoice={() => openNewDocument("invoice")}
              onPreviewDoc={(doc, type) => setPreviewState({ doc, type })}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {page === "SmartHub" && (
            <SmartHubPage
              activeTab={smartHubTab}
              onTabChange={setSmartHubTab}
              customers={customers}
              invoices={invoices}
              payments={payments}
              onSaveCustomer={handleSaveCustomer}
              onNavigate={navigateTo}
              onPreviewInvoice={(inv) => setPreviewState({ type: "invoice", doc: inv })}
              onRecordPayment={(inv) => setPaymentModalInv(inv)}
              onNotify={notify}
            />
          )}

          {page === "Customers" && (
            <CustomersPage
              customers={customers}
              invoices={invoices}
              onSaveCustomer={handleSaveCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onCreateQuoteFor={(custId) => openNewDocument("quotation", custId)}
              onCreateInvoiceFor={(custId) => openNewDocument("invoice", custId)}
            />
          )}

          {page === "Products" && (
            <ProductsPage
              products={products}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {page === "Pipeline" && (
            <SalesPipelinePage
              deals={pipeline}
              customers={customers}
              products={products}
              quotations={quotations}
              onSaveDeal={handleSaveDeal}
              onDeleteDeal={handleDeleteDeal}
              onStageChange={handleDealStageChange}
              onMakeQuotation={handleMakeQuotationFromDeal}
              onPreviewQuotation={(qt) => setPreviewState({ type: "quotation", doc: qt })}
            />
          )}

          {page === "Quotations" && (
            <DocumentsPage
              type="quotation"
              docs={quotations}
              onNew={() => openNewDocument("quotation")}
              onEdit={(doc) => setDocModal({ type: "quotation", doc })}
              onPreview={(doc) => setPreviewState({ type: "quotation", doc })}
              onSendWhatsApp={(doc) =>
                setWhatsAppModal({ mode: "single", docType: "quotation", doc })
              }
              onAutoWhatsAppAll={() =>
                setWhatsAppModal({ mode: "batch", docType: "quotation" })
              }
              onDelete={(id) => handleDeleteDocument("quotation", id)}
              onConvertToInvoice={(doc) => handleConvertToInvoice(doc, "quotation")}
              onStatusChange={handleQuotationStatusChange}
            />
          )}

          {page === "Challans" && (
            <DocumentsPage
              type="challan"
              docs={challans}
              onNew={() => openNewDocument("challan")}
              onEdit={(doc) => setDocModal({ type: "challan", doc })}
              onPreview={(doc, tplOverride) =>
                setPreviewState({ type: "challan", doc, templateOverride: tplOverride })
              }
              onSendWhatsApp={(doc) =>
                setWhatsAppModal({ mode: "single", docType: "challan", doc })
              }
              onAutoWhatsAppAll={() =>
                setWhatsAppModal({ mode: "batch", docType: "challan" })
              }
              onDelete={(id) => handleDeleteDocument("challan", id)}
              onConvertToInvoice={(doc) => handleConvertToInvoice(doc, "challan")}
              onStatusChange={handleChallanStatusChange}
            />
          )}

          {page === "Invoices" && (
            <DocumentsPage
              type="invoice"
              docs={invoices}
              payments={payments}
              onNew={() => openNewDocument("invoice")}
              onEdit={(doc) => setDocModal({ type: "invoice", doc })}
              onPreview={(doc, tplOverride) =>
                setPreviewState({ type: "invoice", doc, templateOverride: tplOverride })
              }
              onSendWhatsApp={(doc) =>
                setWhatsAppModal({ mode: "single", docType: "invoice", doc })
              }
              onAutoWhatsAppAll={() =>
                setWhatsAppModal({ mode: "batch", docType: "invoice" })
              }
              onDelete={(id) => handleDeleteDocument("invoice", id)}
              onRecordPayment={(doc) => setPaymentModalInv(doc)}
            />
          )}

          {page === "SmartBilling" && (
            <SmartBillingPage
              customers={customers}
              products={products}
              invoices={invoices}
              quotations={quotations}
              settings={settings}
              onSaveDocument={handleSaveDocument}
              onPreviewDoc={(doc, type) => setPreviewState({ doc, type })}
              onSendWhatsApp={(doc, docType) =>
                setWhatsAppModal({ mode: "single", docType, doc })
              }
              onNotify={notify}
            />
          )}

          {page === "Payments" && (
            <PaymentsPage
              invoices={invoices}
              payments={payments}
              onOpenPaymentModal={(inv) => setPaymentModalInv(inv)}
              onDeletePayment={handleDeletePayment}
            />
          )}

          {page === "Reports" && (
            <ReportsPage
              customers={customers}
              quotations={quotations}
              invoices={invoices}
              payments={payments}
            />
          )}

          {page === "Settings" && (
            <SettingsPage
              key={settings.companyName + settings.gstin}
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onLoadDemo={handleLoadDemo}
              onExportBackup={handleExportBackup}
              onResetAll={handleResetAll}
            />
          )}
        </main>
      </div>

      {docModal && (
        <DocumentModal
          type={docModal.type}
          initialDoc={docModal.doc}
          customers={customers}
          products={products}
          existingDocs={
            docModal.type === "invoice"
              ? invoices
              : docModal.type === "challan"
                ? challans
                : quotations
          }
          settings={settings}
          onSave={handleSaveDocument}
          onClose={() => setDocModal(null)}
        />
      )}

      {previewState && (
        <DocumentPreviewModal
          doc={previewState.doc}
          type={previewState.type}
          initialTemplate={previewState.templateOverride}
          lang={lang}
          customer={previewCustomer}
          settings={settings}
          payments={payments}
          onClose={() => setPreviewState(null)}
          onConvertToInvoice={(srcDoc) => handleConvertToInvoice(srcDoc, previewState.type)}
          onRecordPayment={(inv) => setPaymentModalInv(inv)}
          onNotify={notify}
        />
      )}

      {whatsAppModal && (
        <WhatsAppBillModal
          isOpen={Boolean(whatsAppModal)}
          mode={whatsAppModal.mode}
          docType={whatsAppModal.docType}
          initialDoc={whatsAppModal.doc}
          docs={
            whatsAppModal.docType === "invoice"
              ? invoices
              : whatsAppModal.docType === "challan"
                ? challans
                : quotations
          }
          customers={customers}
          payments={payments}
          settings={settings}
          lang={lang}
          onClose={() => setWhatsAppModal(null)}
          onNotify={notify}
        />
      )}

      {paymentModalInv !== undefined && (
        <PaymentModal
          invoices={invoices}
          payments={payments}
          initialInvoice={paymentModalInv}
          onSave={handleSavePayment}
          onClose={() => setPaymentModalInv(undefined)}
        />
      )}

      <AIChatWidget
        customers={customers}
        products={products}
        quotations={quotations}
        invoices={invoices}
        payments={payments}
        pipeline={pipeline}
        lang={lang}
        onNavigate={navigateTo}
        onOpenSmartHub={openSmartHub}
      />

      <div className="toast-stack no-print" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.variant}`}>
            <CheckIcon size={15} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
