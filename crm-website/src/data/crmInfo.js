export const HERO_AI_PROMPTS = [
  'Analyzing 1,240 inbound leads... 38 high-intent deals prioritized.',
  'Predicting Q4 pipeline closure: 92% win probability on Mehta Retail.',
  'Drafting personalized GST quotation follow-up & renewal reminder...',
  'Detecting churn signal on dormant account — scheduling AI call brief.',
];

export const CRM_PILLARS = [
  {
    id: 'customer-360',
    icon: 'users',
    title: 'Customer 360° Unified Hub',
    description:
      'Store every client profile, GSTIN, decision maker, call log, email thread, and past purchase inside one searchable record.',
    bullets: [
      'Complete contact & organization hierarchy',
      'Instant interaction timeline across teams',
      'Duplicate detection & auto-enrichment',
    ],
  },
  {
    id: 'sales-pipeline',
    icon: 'chart',
    title: 'Visual Sales Pipeline & Deals',
    description:
      'Track every opportunity from first inquiry to closed-won with drag-ready deal stages and weighted revenue forecasting.',
    bullets: [
      'Lead → Qualified → Proposal → Won stages',
      'AI deal health & close-date predictions',
      'Automated stage alerts for stagnant deals',
    ],
  },
  {
    id: 'ai-automation',
    icon: 'zap',
    title: 'AI Workflows & Follow-Up Automation',
    description:
      'Eliminate manual busywork with smart lead assignment, auto-scheduled reminders, and AI-written customer follow-ups.',
    bullets: [
      'Zero missed follow-ups with SLA timers',
      'Smart lead routing by territory & load',
      'One-click AI email & WhatsApp drafts',
    ],
  },
  {
    id: 'billing-gst',
    icon: 'invoice',
    title: 'Quotations, GST Invoices & Payments',
    description:
      'Convert approved deals into branded quotations and GST-compliant tax invoices in seconds, with UPI and bank ledger tracking.',
    bullets: [
      '1-click Quotation to Tax Invoice conversion',
      'HSN/SAC codes & CGST/SGST/IGST splits',
      'Partial payment & overdue tracking',
    ],
  },
  {
    id: 'ai-analytics',
    icon: 'brain',
    title: 'Predictive AI Revenue Intelligence',
    description:
      'Turn raw sales activity into executive clarity with win/loss insights, rep leaderboard metrics, and churn early-warning radar.',
    bullets: [
      'Real-time monthly & quarterly revenue forecasts',
      'Customer lifetime value (LTV) tracking',
      'Automated anomaly & drop-off alerts',
    ],
  },
  {
    id: 'security-scale',
    icon: 'shield',
    title: 'Role Security, Audit Logs & Backups',
    description:
      'Protect sensitive customer and financial records with role-based permissions, activity trails, and instant JSON/CSV exports.',
    bullets: [
      'Role-based access for Sales, Billing & Admin',
      'Encrypted cloud sync & local backups',
      'Full audit log of edits & approvals',
    ],
  },
];

export const AI_WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Capture & Unify Leads',
    description:
      'Automatically ingest inquiries from web forms, WhatsApp, email, and referrals into clean CRM SOFTWARE profiles.',
  },
  {
    step: '02',
    title: 'AI Score & Prioritize',
    description:
      'Machine learning evaluates company size, engagement speed, and budget intent to rank hot leads from 0–100.',
  },
  {
    step: '03',
    title: 'Copilot Nurture & Quote',
    description:
      'AI drafts tailored outreach, suggests ideal product bundles, and generates ready-to-send GST quotations.',
  },
  {
    step: '04',
    title: 'Close, Invoice & Retain',
    description:
      'Convert won deals into invoices, track payments, and trigger proactive renewal reminders before churn happens.',
  },
];

export const INITIAL_AI_LEADS = [
  {
    id: 'l-1',
    company: 'Mehta Retail Mart',
    contact: 'Rajesh Mehta • Head of Ops',
    dealValue: '₹2,40,000',
    score: 94,
    intent: 'Hot Intent',
    signal: 'Requested GST quote & 15 CRM seats',
  },
  {
    id: 'l-2',
    company: 'Aether Logistics Pvt Ltd',
    contact: 'Simran Kaur • VP Sales',
    dealValue: '₹1,85,000',
    score: 81,
    intent: 'Warm Lead',
    signal: 'Opened proposal 4 times in 24 hrs',
  },
  {
    id: 'l-3',
    company: 'Vanguard EduTech',
    contact: 'Nikhil Rao • Founder',
    dealValue: '₹95,000',
    score: 68,
    intent: 'Nurturing',
    signal: 'Downloaded ERP & CRM comparison PDF',
  },
];

export const COPILOT_SCENARIOS = {
  followup: {
    label: 'Proposal Follow-Up',
    content: `Subject: Next steps on your CRM SOFTWARE rollout — Mehta Retail Mart\n\nHi Rajesh,\n\nThank you for reviewing Quotation #QT-2026-041 for 15 CRM seats and automated billing workflows. Based on your multi-store setup, our AI onboarding team can migrate your existing Excel customer records in under 2 hours.\n\nShall we schedule a quick 15-minute walkthrough tomorrow at 11:00 AM to finalize the rollout?\n\nBest regards,\nCRM SOFTWARE Copilot`,
  },
  renewal: {
    label: 'Retention Check-In',
    content: `Subject: Unlocking 2x faster invoicing before your Q4 renewal\n\nHi Simran,\n\nWe noticed Aether Logistics closed 34 deals this month using CRM SOFTWARE’s pipeline automation! Before your upcoming annual renewal, we’ve unlocked AI Lead Scoring for your sales team at no extra cost this week.\n\nReply "YES" and I’ll activate it on your workspace right away.`,
  },
  overdue: {
    label: 'Polite Payment Reminder',
    content: `Subject: Friendly reminder: Invoice #INV-2026-108 (Due in 2 days)\n\nHi Nikhil,\n\nHope your team’s onboarding is going smoothly! This is a quick courtesy reminder for Invoice #INV-2026-108 (₹95,000 incl. 18% GST). You can settle instantly via UPI or NEFT using the link attached.\n\nLet us know if you need a revised PO copy.`,
  },
};

export const PRICING_PLANS = [
  {
    name: 'Starter CRM',
    tagline: 'Essential CRM for solo founders & small teams',
    inr: '₹0',
    usd: '$0',
    period: 'forever',
    featured: false,
    features: [
      'Up to 250 customer profiles',
      'Visual sales pipeline board',
      'Basic quotations & GST invoices',
      'CSV / JSON data export',
    ],
  },
  {
    name: 'AI Growth CRM',
    tagline: 'Full AI automation & revenue forecasting for growing teams',
    inr: '₹1,499',
    usd: '$19',
    period: '/month',
    featured: true,
    features: [
      'Unlimited customers, products & deals',
      'AI Lead Scoring & Win Predictor',
      'AI Copilot email & follow-up writer',
      'Automated GST tax summary & payment ledger',
    ],
  },
  {
    name: 'Enterprise Suite',
    tagline: 'Custom workflows, SLA controls & dedicated support',
    inr: 'Custom',
    usd: 'Custom',
    period: 'annual',
    featured: false,
    features: [
      'Multi-branch & multi-GSTIN workspaces',
      'Custom AI model & webhook APIs',
      'Role-based access & audit compliance',
      'Dedicated onboarding engineer',
    ],
  },
];


export const CRM_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Basic CRM',
    subtitle: 'Core Customer & Lead Foundation',
    completion: '100% Ready',
    summary:
      'Establish a clean, searchable Customer 360° database replacing scattered Excel sheets with structured contacts, organizations, and interaction logs.',
    deliverables: [
      'Customer & Company Directory with GSTIN / Contact fields',
      'Lead Capture & Inquiry Notes Timeline',
      'Product & Service Catalog Management',
      'Quick Global Search across records',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'GST Billing',
    subtitle: 'Quotations, Tax Invoices & QR Payments',
    completion: '100% Ready',
    summary:
      'Generate GST-compliant quotations and tax invoices with automatic CGST/SGST/IGST breakdowns, QR invoice verification, and payment settlement tracking.',
    deliverables: [
      '1-Click Quotation to GST Tax Invoice conversion',
      'HSN/SAC codes & automated GST slab calculation',
      'QR Invoice Scan & UPI/NEFT verification ledger',
      'Print-ready PDF invoice templates',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Smart CRM',
    subtitle: 'Pipeline Velocity & Customer Reminders',
    completion: '100% Ready',
    summary:
      'Keep every deal moving with visual pipeline stages, automated customer birthday & renewal reminders, and proactive follow-up scheduling.',
    deliverables: [
      'Kanban Sales Pipeline (Lead → Qualified → Proposal → Won)',
      'Customer Birthday & Anniversary Reminder Radar',
      'Follow-up SLA alerts & overdue invoice nudges',
      'Duplicate contact guard & quick filters',
    ],
  },
  {
    phase: 'Phase 4',
    title: 'AI Features',
    subtitle: 'Voice Commands, Scoring & Copilot',
    completion: '100% Ready',
    summary:
      'Supercharge productivity with natural-language invoice creation, hands-free Voice Commands, AI Lead Scoring, and streaming Copilot email drafts.',
    deliverables: [
      'AI Voice Commands for hands-free navigation & queries',
      '0–100 AI Lead Scoring & Win-Probability predictor',
      'AI Copilot for follow-up emails & birthday wishes',
      'Predictive revenue & churn-risk radar',
    ],
  },
  {
    phase: 'Phase 5',
    title: 'UI & Animation',
    subtitle: 'Neural Canvas & Fluid Micro-Interactions',
    completion: '100% Ready',
    summary:
      'Deliver an unforgettable modern experience with real-time HTML5 neural constellation graphics, laser QR/forecast scan sweeps, and glassmorphism.',
    deliverables: [
      'Interactive AI Neural Constellation background canvas',
      'Laser scan beams on AI core & QR Invoice scanner',
      'Live voice equalizer waveform & typewriter streams',
      'Responsive dark-glass layout across desktop & mobile',
    ],
  },
  {
    phase: 'Phase 6',
    title: 'Professional Finishing',
    subtitle: 'Security, Audit Polish & Production Readiness',
    completion: '100% Ready',
    summary:
      'Harden the platform for real business operations with role access controls, full data backup/restore, accessibility focus, and production build checks.',
    deliverables: [
      'Role-based permissions & edit audit trail',
      'JSON/CSV backup, export & instant restore',
      'Accessible keyboard navigation & validation feedback',
      'Optimized Vite production bundle & clean telemetry',
    ],
  },
];

export const INITIAL_BIRTHDAY_CUSTOMERS = [
  {
    id: 'bday-1',
    name: 'Priya Mehta',
    company: 'Mehta Retail Mart',
    dateLabel: 'Today • Dec 07',
    isToday: true,
    tier: 'VIP Gold',
    offer: '15% Loyalty Renewal Discount',
    wished: false,
  },
  {
    id: 'bday-2',
    name: 'Arjun Malhotra',
    company: 'Skyline Logistics Pvt Ltd',
    dateLabel: 'Today • Dec 07',
    isToday: true,
    tier: 'Enterprise',
    offer: 'Complimentary 2 AI Copilot Seats',
    wished: false,
  },
  {
    id: 'bday-3',
    name: 'Sneha Kulkarni',
    company: 'Kulkarni Pharma Distributors',
    dateLabel: 'In 2 Days • Dec 09',
    isToday: false,
    tier: 'Growth Partner',
    offer: '₹2,000 Annual Billing Credit',
    wished: false,
  },
];

export const SAMPLE_QR_INVOICES = [
  {
    id: 'qr-inv-108',
    invoiceNo: 'INV-2026-108',
    customer: 'Mehta Retail Mart',
    gstin: '27AABCM4821K1Z5',
    hsn: '998314',
    taxable: '₹2,03,390',
    gstBreakdown: 'CGST 9% + SGST 9% (₹36,610)',
    total: '₹2,40,000',
    status: 'Verified • Paid via UPI',
    seed: 17,
  },
  {
    id: 'qr-inv-114',
    invoiceNo: 'INV-2026-114',
    customer: 'Aether Logistics Pvt Ltd',
    gstin: '07AAACA9120L1Z2',
    hsn: '998313',
    taxable: '₹1,56,780',
    gstBreakdown: 'IGST 18% (₹28,220)',
    total: '₹1,85,000',
    status: 'Pending Settlement',
    seed: 31,
  },
  {
    id: 'qr-inv-121',
    invoiceNo: 'INV-2026-121',
    customer: 'Vanguard EduTech',
    gstin: '29AABCV7712M1Z9',
    hsn: '998314',
    taxable: '₹80,508',
    gstBreakdown: 'CGST 9% + SGST 9% (₹14,492)',
    total: '₹95,000',
    status: 'Verified • NEFT Cleared',
    seed: 43,
  },
];

export const VOICE_COMMAND_PRESETS = [
  {
    phrase: 'Show customer birthdays',
    action: 'birthday',
    reply: 'Opening Customer Birthday Reminders — 2 VIP birthdays are scheduled today.',
  },
  {
    phrase: 'Scan QR invoice',
    action: 'qr',
    reply: 'Activating AI QR Invoice Scanner for GST invoice verification.',
  },
  {
    phrase: 'Open Phase 2 GST Billing',
    action: 'phase-2',
    reply: 'Highlighting Phase 2: GST Billing, HSN codes, and tax invoice automation.',
  },
  {
    phrase: 'Open Phase 4 AI Features',
    action: 'phase-4',
    reply: 'Highlighting Phase 4: AI Features including Voice Commands and Lead Scoring.',
  },
  {
    phrase: 'Book live AI demo',
    action: 'demo',
    reply: 'Opening the CRM SOFTWARE free trial and demo request dialog.',
  },
];
