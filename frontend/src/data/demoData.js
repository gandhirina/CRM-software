import { calculateDocumentTotals, todayISO } from "../utils/format";

export const INVOICE_TEMPLATES = [
  { id: "tally", name: "Tally Invoice", desc: "Classic TallyPrime layout with UPI QR & Bank box" },
  { id: "executive", name: "Executive Classic", desc: "Corporate header & structured cards" },
  { id: "modern", name: "Modern Minimal", desc: "Clean SaaS layout with airy spacing" },
  { id: "gstpro", name: "GST Tax Bill Pro", desc: "Full grid with CGST/SGST columns" },
  { id: "compact", name: "Compact Bill", desc: "Sleek receipt-style retail bill" },
];

export const BRAND_COLORS = [
  { id: "#000000", name: "Pure Black" },
  { id: "#1f2937", name: "Charcoal" },
  { id: "#374151", name: "Slate" },
  { id: "#525252", name: "Graphite" },
];

export const PIPELINE_STAGES = [
  { id: "New Lead", label: "New Lead", color: "#64748b" },
  { id: "Qualified", label: "Qualified", color: "#0284c7" },
  { id: "Proposal Ready", label: "Proposal Ready", color: "#4f46e5" },
  { id: "Quote Sent", label: "Quote Sent", color: "#2563eb" },
  { id: "Negotiation", label: "Negotiation", color: "#d97706" },
  { id: "Won", label: "Won", color: "#16a34a" },
];

export const DEFAULT_SEGMENTS = [
  {
    id: "seg-vip",
    name: "Enterprise VIP",
    color: "#4f46e5",
    discountPercent: 10,
    paymentDays: 30,
    defaultTemplate: "tally",
    minSpend: 50000,
    description: "High-value enterprise accounts with 10% loyalty discount & Net 30 terms.",
  },
  {
    id: "seg-wholesale",
    name: "Regular Wholesale",
    color: "#2563eb",
    discountPercent: 5,
    paymentDays: 15,
    defaultTemplate: "tally",
    minSpend: 25000,
    description: "Repeat B2B stockists with 5% volume discount & Tally Tax Invoice format.",
  },
  {
    id: "seg-growth",
    name: "SMB Growth",
    color: "#059669",
    discountPercent: 2,
    paymentDays: 15,
    defaultTemplate: "tally",
    minSpend: 10000,
    description: "Growing mid-market clients using Tally Tax Invoice billing.",
  },
  {
    id: "seg-retail",
    name: "Retail Walk-in",
    color: "#d97706",
    discountPercent: 0,
    paymentDays: 0,
    defaultTemplate: "tally",
    minSpend: 0,
    description: "Instant billing on receipt with compact bill layout.",
  },
];

export const DEFAULT_SETTINGS = {
  companyName: "SETURAKSH SUSTAINABLE EngiSafe Private Limited",
  tagline: "Sustainable Environment, Safety & Fire Advisory",
  gstin: "27AABCA9021D1Z5",
  pan: "AABCA9021D",
  address: "402, Sapphire Business Park, Baner Road, Pune - 411045",
  state: "Maharashtra",
  email: "billing@apexcloud.in",
  phone: "+91 98220 45120",
  bankName: "HDFC Bank — Baner Branch",
  accountNumber: "50200048192014",
  ifsc: "HDFC0001824",
  upiId: "apexcloud@hdfcbank",
  quotationPrefix: "QT",
  challanPrefix: "DC",
  invoicePrefix: "INV",
  defaultTemplate: "tally",
  accentColor: "#000000",
  defaultTerms:
    "1. Payment due within 15 days of invoice date.\n2. Goods/services once delivered are subject to standard warranty terms.\n3. Subject to Pune jurisdiction only.",
};

export const CRM_PHASES = [
  {
    id: "phase-1",
    phase: "Phase 1",
    title: "Basic CRM",
    targetPage: "Customers",
    subtitle: "Client Directory, Contacts & Product Catalog",
    details: "Manage customer profiles, GSTIN, billing addresses, segments, and HSN/SAC product catalog.",
    items: ["Customers Directory", "Products & Services", "Global Quick Search"],
  },
  {
    id: "phase-2",
    phase: "Phase 2",
    title: "GST Billing",
    targetPage: "Invoices",
    subtitle: "Quotations, Tax Invoices, QR Scan & Payments",
    details: "Create itemized quotations, convert to CGST/SGST/IGST tax invoices, scan QR invoices, and record payments.",
    items: ["Quotations & Proposals", "GST Tax Invoices", "Payments & QR Verification"],
  },
  {
    id: "phase-3",
    phase: "Phase 3",
    title: "Smart CRM",
    targetPage: "Pipeline",
    subtitle: "Sales Pipeline & Follow-Up Alerts",
    details: "Track deals across pipeline stages, automate WhatsApp billing messages, and catch overdue balances early.",
    items: ["Visual Sales Pipeline", "WhatsApp Bill Messaging", "Overdue Follow-Up Alerts"],
  },
  {
    id: "phase-4",
    phase: "Phase 4",
    title: "AI Features",
    targetPage: "SmartBilling",
    subtitle: "Natural Language Billing & Auto GST",
    details: "Generate GST bills automatically, parse natural-language invoice prompts, and automate WhatsApp client messages.",
    items: ["AI Invoice Parser", "Auto GST Calculator", "WhatsApp Bill Generator"],
  },
  {
    id: "phase-5",
    phase: "Phase 5",
    title: "UI & Design",
    targetPage: "Dashboard",
    subtitle: "Black & White Clean UI & Dark Mode",
    details: "Borderless monochrome workspace, QR invoice verification, and Light/Dark theme switching.",
    items: ["Clean Monochrome UI", "QR Invoice Scan", "Light / Dark Themes"],
  },
  {
    id: "phase-6",
    phase: "Phase 6",
    title: "Professional Finishing",
    targetPage: "Settings",
    subtitle: "GST Reports, PDF Export & Data Backup",
    details: "Output GST summary reports, multi-template PDF printing, JSON backup/restore, and company branding.",
    items: ["GST Summary Reports", "Multi-Template PDF", "Backup & Restore"],
  },
];

export function createDemoDataset() {
  const customers = [
    {
      id: 1001,
      name: "Aarav Mehta",
      company: "Mehta Retail & Distributors",
      email: "aarav@mehtaretail.in",
      phone: "+91 98112 34012",
      gstin: "27AAACM4412K1Z8",
      address: "Plot 18, MIDC Phase II, Pune",
      state: "Maharashtra",
      segmentId: "seg-vip",
    },
    {
      id: 1002,
      name: "Priya Nair",
      company: "Verve Logistics Pvt. Ltd.",
      email: "accounts@vervelogistics.com",
      phone: "+91 99451 88210",
      gstin: "29AABCV3320L1Z2",
      address: "74, Indiranagar 100ft Road, Bengaluru",
      state: "Karnataka",
      segmentId: "seg-vip",
    },
    {
      id: 1003,
      name: "Rohan Deshmukh",
      company: "Kaveri Agro Industries",
      email: "rohan@kaveriagro.co.in",
      phone: "+91 97650 11290",
      gstin: "27AABCK8810M1Z9",
      address: "Sector 9, Chakan Industrial Area, Pune",
      state: "Maharashtra",
      segmentId: "seg-wholesale",
    },
    {
      id: 1004,
      name: "Neha Kapoor",
      company: "Horizon Design Studio",
      email: "neha@horizondesign.in",
      phone: "+91 98109 77341",
      gstin: "07AAACH1920P1Z4",
      address: "B-14, Okhla Phase III, New Delhi",
      state: "Delhi",
      segmentId: "seg-growth",
    },
  ];

  const products = [
    {
      id: 2001,
      productName: "CRM Cloud Enterprise License (Annual)",
      hsnCode: "998314",
      unit: "License",
      price: 24000,
      gstRate: "18",
      isRegular: true,
      description: "Multi-user CRM + GST invoicing portal subscription",
    },
    {
      id: 2002,
      productName: "Custom ERP & API Integration",
      hsnCode: "998313",
      unit: "Project",
      price: 45000,
      gstRate: "18",
      isRegular: false,
      description: "Accounting & payment gateway webhook setup",
    },
    {
      id: 2003,
      productName: "Thermal Receipt Printer — 80mm",
      hsnCode: "844332",
      unit: "Unit",
      price: 6800,
      gstRate: "18",
      isRegular: true,
      description: "High-speed USB + LAN POS thermal printer",
    },
    {
      id: 2004,
      productName: "Staff Onboarding & Training Workshop",
      hsnCode: "999293",
      unit: "Session",
      price: 8500,
      gstRate: "18",
      isRegular: false,
      description: "On-site or remote 4-hour team training",
    },
    {
      id: 2005,
      productName: "Barcode Label Rolls (Pack of 10)",
      hsnCode: "482110",
      unit: "Pack",
      price: 1200,
      gstRate: "12",
      isRegular: true,
      description: "50x25mm direct thermal self-adhesive labels",
    },
  ];

  const qt1Items = [
    { id: 1, productId: 2001, name: products[0].productName, hsnCode: "998314", qty: 2, rate: 24000, gstRate: 18 },
    { id: 2, productId: 2004, name: products[3].productName, hsnCode: "999293", qty: 1, rate: 8500, gstRate: 18 },
  ];
  const qt1Totals = calculateDocumentTotals(qt1Items, 5, "intra");

  const qt2Items = [
    { id: 1, productId: 2002, name: products[1].productName, hsnCode: "998313", qty: 1, rate: 45000, gstRate: 18 },
    { id: 2, productId: 2003, name: products[2].productName, hsnCode: "844332", qty: 3, rate: 6800, gstRate: 18 },
  ];
  const qt2Totals = calculateDocumentTotals(qt2Items, 0, "inter");

  const quotations = [
    {
      id: 3001,
      number: "QT-2026-001",
      customerId: 1001,
      customerName: "Aarav Mehta",
      customerCompany: "Mehta Retail & Distributors",
      date: todayISO(-12),
      validUntil: todayISO(18),
      taxMode: "intra",
      discountPercent: 5,
      status: "Converted",
      notes: "Includes priority email & WhatsApp support for 12 months.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: qt1Items,
      ...qt1Totals,
    },
    {
      id: 3002,
      number: "QT-2026-002",
      customerId: 1002,
      customerName: "Priya Nair",
      customerCompany: "Verve Logistics Pvt. Ltd.",
      date: todayISO(-4),
      validUntil: todayISO(11),
      taxMode: "inter",
      discountPercent: 0,
      status: "Sent",
      notes: "Delivery within 5 working days of PO confirmation.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: qt2Items,
      ...qt2Totals,
    },
  ];

  const inv1Items = qt1Items;
  const inv1Totals = qt1Totals;

  const inv2Items = [
    { id: 1, productId: 2003, name: products[2].productName, hsnCode: "844332", qty: 4, rate: 6800, gstRate: 18 },
    { id: 2, productId: 2005, name: products[4].productName, hsnCode: "482110", qty: 5, rate: 1200, gstRate: 12 },
  ];
  const inv2Totals = calculateDocumentTotals(inv2Items, 0, "intra");

  const inv3Items = [
    { id: 1, productId: 2001, name: products[0].productName, hsnCode: "998314", qty: 1, rate: 24000, gstRate: 18 },
  ];
  const inv3Totals = calculateDocumentTotals(inv3Items, 0, "inter");

  const invoices = [
    {
      id: 4001,
      number: "INV-2026-001",
      quotationNumber: "QT-2026-001",
      customerId: 1001,
      customerName: "Aarav Mehta",
      customerCompany: "Mehta Retail & Distributors",
      date: todayISO(-10),
      dueDate: todayISO(5),
      taxMode: "intra",
      discountPercent: 5,
      status: "Paid",
      notes: "Thank you for your business!",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: inv1Items,
      ...inv1Totals,
    },
    {
      id: 4002,
      number: "INV-2026-002",
      customerId: 1003,
      customerName: "Rohan Deshmukh",
      customerCompany: "Kaveri Agro Industries",
      date: todayISO(-6),
      dueDate: todayISO(9),
      taxMode: "intra",
      discountPercent: 0,
      status: "Partial",
      notes: "Balance 50% due upon installation.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: inv2Items,
      ...inv2Totals,
    },
    {
      id: 4003,
      number: "INV-2026-003",
      customerId: 1004,
      customerName: "Neha Kapoor",
      customerCompany: "Horizon Design Studio",
      date: todayISO(-20),
      dueDate: todayISO(-5),
      taxMode: "inter",
      discountPercent: 0,
      status: "Overdue",
      notes: "Annual SaaS renewal.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: inv3Items,
      ...inv3Totals,
    },
  ];

  const payments = [
    {
      id: 5001,
      invoiceId: 4001,
      invoiceNumber: "INV-2026-001",
      customerName: "Mehta Retail & Distributors",
      amount: inv1Totals.grandTotal,
      date: todayISO(-8),
      method: "NEFT / Bank Transfer",
      reference: "HDFCN2609184421",
      notes: "Full settlement received",
    },
    {
      id: 5002,
      invoiceId: 4002,
      invoiceNumber: "INV-2026-002",
      customerName: "Kaveri Agro Industries",
      amount: 20000,
      date: todayISO(-4),
      method: "UPI",
      reference: "UPI/6118294021",
      notes: "Advance 50% payment",
    },
  ];

  const pipeline = [
    {
      id: 6001,
      title: "POS Thermal Printers & Labels Replenishment",
      customerId: 1003,
      customerName: "Rohan Deshmukh",
      customerCompany: "Kaveri Agro Industries",
      stage: "Proposal Ready",
      expectedCloseDate: todayISO(6),
      notes: "Quarterly regular supply order for 2 warehouse billing desks.",
      items: [
        { id: 1, productId: 2003, name: products[2].productName, hsnCode: "844332", qty: 2, rate: 6800, gstRate: 18 },
        { id: 2, productId: 2005, name: products[4].productName, hsnCode: "482110", qty: 10, rate: 1200, gstRate: 12 },
      ],
    },
    {
      id: 6002,
      title: "Multi-Branch CRM Annual Seat Expansion",
      customerId: 1001,
      customerName: "Aarav Mehta",
      customerCompany: "Mehta Retail & Distributors",
      stage: "Qualified",
      expectedCloseDate: todayISO(10),
      notes: "Adding 3 new retail store licenses for Q2 rollout.",
      items: [
        { id: 1, productId: 2001, name: products[0].productName, hsnCode: "998314", qty: 3, rate: 24000, gstRate: 18 },
      ],
    },
    {
      id: 6003,
      title: "Logistics ERP + Printer Hardware Bundle",
      customerId: 1002,
      customerName: "Priya Nair",
      customerCompany: "Verve Logistics Pvt. Ltd.",
      stage: "Quote Sent",
      quotationNumber: "QT-2026-002",
      quotationId: 3002,
      expectedCloseDate: todayISO(4),
      notes: "Quotation QT-2026-002 shared; awaiting PO sign-off.",
      items: qt2Items,
    },
    {
      id: 6004,
      title: "Design Studio CRM Subscription",
      customerId: 1004,
      customerName: "Neha Kapoor",
      customerCompany: "Horizon Design Studio",
      stage: "New Lead",
      expectedCloseDate: todayISO(14),
      notes: "Inbound inquiry for annual CRM + barcode pack.",
      items: [
        { id: 1, productId: 2001, name: products[0].productName, hsnCode: "998314", qty: 1, rate: 24000, gstRate: 18 },
        { id: 2, productId: 2005, name: products[4].productName, hsnCode: "482110", qty: 4, rate: 1200, gstRate: 12 },
      ],
    },
  ];

  const challans = [
    {
      id: 4501,
      number: "DC-2026-001",
      customerId: 1001,
      customerName: "Aarav Mehta",
      customerCompany: "Mehta Retail & Distributors",
      date: todayISO(-11),
      dispatchDate: todayISO(-10),
      challanType: "Supply of Goods",
      dispatchMode: "Road Transport",
      vehicleNo: "MH-12-TR-4821",
      taxMode: "intra",
      discountPercent: 0,
      status: "Delivered",
      notes: "Dispatched 2 license kits & 1 thermal printer unit in sealed box.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: inv1Items,
      ...calculateDocumentTotals(inv1Items, 0, "intra"),
    },
    {
      id: 4502,
      number: "DC-2026-002",
      customerId: 1002,
      customerName: "Priya Nair",
      customerCompany: "Verve Logistics Pvt. Ltd.",
      date: todayISO(-2),
      dispatchDate: todayISO(0),
      challanType: "Job Work / Hardware Dispatch",
      dispatchMode: "Courier / Express",
      vehicleNo: "KA-01-DL-9044",
      taxMode: "inter",
      discountPercent: 0,
      status: "Dispatched",
      notes: "Pre-billing consignment dispatch for Bengaluru hub.",
      terms: DEFAULT_SETTINGS.defaultTerms,
      items: inv2Items,
      ...calculateDocumentTotals(inv2Items, 0, "inter"),
    },
  ];

  return { customers, products, quotations, invoices, challans, payments, pipeline };
}
