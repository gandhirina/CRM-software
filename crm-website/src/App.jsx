import { useEffect, useState } from 'react';
import AINeuralCanvas from './components/AINeuralCanvas';
import AICrmShowcase from './components/AICrmShowcase';
import SmartToolsSection from './components/SmartToolsSection';
import {
  AI_WORKFLOW_STEPS,
  CRM_PHASES,
  CRM_PILLARS,
  HERO_AI_PROMPTS,
  PRICING_PLANS,
} from './data/crmInfo';
import {
  ArrowRightIcon,
  BrainIcon,
  ChartIcon,
  CheckIcon,
  CrmLogoIcon,
  FileInvoiceIcon,
  LayersIcon,
  MicIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon,
  ZapIcon,
} from './components/Icons';

function renderPillarIcon(iconKey) {
  switch (iconKey) {
    case 'users':
      return <UsersIcon size={20} />;
    case 'chart':
      return <ChartIcon size={20} />;
    case 'zap':
      return <ZapIcon size={20} />;
    case 'invoice':
      return <FileInvoiceIcon size={20} />;
    case 'brain':
      return <BrainIcon size={20} />;
    default:
      return <ShieldIcon size={20} />;
  }
}

export default function App() {
  const [promptIndex, setPromptIndex] = useState(0);
  const [typedPrompt, setTypedPrompt] = useState('');
  const [activeFlowStep, setActiveFlowStep] = useState(0);
  const [activeToolTab, setActiveToolTab] = useState('voice'); // 'voice' | 'birthdays' | 'qr'
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'

  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('AI Growth CRM');
  const [demoForm, setDemoForm] = useState({
    name: '',
    company: '',
    email: '',
    teamSize: '5–20 Users',
  });
  const [toast, setToast] = useState('');

  // Rotating AI typewriter inside Hero Hologram Card
  useEffect(() => {
    const full = HERO_AI_PROMPTS[promptIndex];
    let charIdx = 0;
    setTypedPrompt('');

    const typeTimer = setInterval(() => {
      charIdx += 2;
      setTypedPrompt(full.slice(0, charIdx));
      if (charIdx >= full.length) {
        clearInterval(typeTimer);
      }
    }, 32);

    const nextTimer = setTimeout(() => {
      setPromptIndex((prev) => (prev + 1) % HERO_AI_PROMPTS.length);
    }, 4200);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(nextTimer);
    };
  }, [promptIndex]);

  // Animated 4-step AI Pipeline highlight cycle
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveFlowStep((prev) => (prev + 1) % AI_WORKFLOW_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3600);
  };

  const openDemoModal = (planName = 'AI Growth CRM') => {
    setSelectedPlan(planName);
    setDemoModalOpen(true);
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    if (!demoForm.name.trim() || !demoForm.email.trim()) return;
    setDemoModalOpen(false);
    showToast(
      `Welcome ${demoForm.name.trim()}! Your ${selectedPlan} workspace request is confirmed.`
    );
    setDemoForm({ name: '', company: '', email: '', teamSize: '5–20 Users' });
  };

  return (
    <div>
      {/* Sticky Glass Navbar */}
      <header className="crm-navbar">
        <div className="container crm-navbar-inner">
          <a href="#top" className="crm-brand">
            <div className="crm-brand-icon">
              <CrmLogoIcon size={20} />
            </div>
            <div>
              <div className="crm-brand-title">CRM SOFTWARE</div>
              <div className="crm-brand-sub">AI Customer Platform</div>
            </div>
          </a>

          <nav className="crm-nav-links">
            <a href="#pillars">CRM Modules</a>
            <a href="#phases">Phases 1–6</a>
            <a href="#smart-tools">Voice, Birthday &amp; QR</a>
            <a href="#live-demo">AI Demo</a>
            <a href="#pricing">Pricing</a>
          </nav>

          <div className="crm-nav-actions">
            <a href="#live-demo" className="btn btn-ghost btn-sm">
              Explore AI
            </a>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => openDemoModal('AI Growth CRM')}
            >
              Start Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with AI Neural Canvas */}
      <section id="top" className="hero-section">
        <AINeuralCanvas />

        <div className="container hero-grid">
          <div>
            <div className="ai-pill">
              <span className="ai-live-dot" />
              Next-Gen AI Customer Relationship Management
            </div>

            <h1 className="hero-title">
              Grow Faster with <span>CRM SOFTWARE</span> Powered by Real-Time AI
            </h1>

            <p className="hero-desc">
              Unite your customer directory, visual sales pipeline, GST quotations &amp; tax
              invoices, payment ledger, and AI copilot inside one intelligent workspace built for
              high-velocity teams.
            </p>

            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openDemoModal('AI Growth CRM')}
              >
                Book Live AI Demo
                <ArrowRightIcon size={16} />
              </button>
              <a href="#live-demo" className="btn btn-ghost">
                <SparklesIcon size={16} />
                Try Interactive AI Showcase
              </a>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="hero-metric-val">42%</div>
                <div className="hero-metric-lbl">Faster Deal Closures</div>
              </div>
              <div>
                <div className="hero-metric-val">3.2x</div>
                <div className="hero-metric-lbl">Lead Conversion Lift</div>
              </div>
              <div>
                <div className="hero-metric-val">99.4%</div>
                <div className="hero-metric-lbl">Billing &amp; GST Accuracy</div>
              </div>
              <div>
                <div className="hero-metric-val">24/7</div>
                <div className="hero-metric-lbl">AI Sales Copilot</div>
              </div>
            </div>
          </div>

          {/* Floating AI Command Hologram */}
          <div className="ai-hero-panel">
            <div className="ai-scan-beam" />
            <div className="ai-core-header">
              <div className="ai-orb-wrap">
                <div className="ai-core-orb" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                    CRM SOFTWARE • AI Core
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    Live Neural Pipeline Monitor
                  </div>
                </div>
              </div>
              <span className="badge badge-cyan">Active</span>
            </div>

            <div className="ai-typewriter-box">
              <SparklesIcon size={16} />
              <span>
                {typedPrompt}
                <span className="typing-cursor" />
              </span>
            </div>

            <div className="ai-mini-feed">
              <div className="ai-mini-row">
                <div>
                  <div style={{ fontWeight: 600 }}>Mehta Retail Mart</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    15 CRM Seats + Billing Pack • ₹2,40,000
                  </div>
                </div>
                <span className="badge badge-emerald">94% Win Prob</span>
              </div>

              <div className="ai-mini-row">
                <div>
                  <div style={{ fontWeight: 600 }}>GST Invoice #INV-2026-108</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    Auto-converted from Quotation • CGST + SGST
                  </div>
                </div>
                <span className="badge badge-indigo">PDF Ready</span>
              </div>

              <div className="ai-mini-row">
                <div>
                  <div style={{ fontWeight: 600 }}>AI Follow-Up Scheduler</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    12 warm leads nudged automatically today
                  </div>
                </div>
                <span className="badge badge-amber">+18% Replies</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Important CRM Information Pillars */}
      <section id="pillars" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">
              <SparklesIcon size={14} />
              Essential CRM Knowledge &amp; Capabilities
            </div>
            <h2 className="section-title">
              Everything Your Business Needs Inside Modern CRM SOFTWARE
            </h2>
            <p className="section-subtitle">
              A complete Customer Relationship Management system aligns sales, billing, and customer
              success around one reliable source of truth.
            </p>
          </div>

          <div className="info-pillars-grid">
            {CRM_PILLARS.map((pillar) => (
              <article key={pillar.id} className="glass-card">
                <div className="card-icon-box">{renderPillarIcon(pillar.icon)}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
                <ul className="card-bullet-list">
                  {pillar.bullets.map((b, i) => (
                    <li key={i}>
                      <CheckIcon size={14} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Animated 4-Stage AI Workflow Pipeline */}
      <section id="ai-flow" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">
              <ZapIcon size={14} />
              Automated Intelligence Cycle
            </div>
            <h2 className="section-title">How AI Flows Through CRM SOFTWARE</h2>
            <p className="section-subtitle">
              Watch how incoming customer inquiries automatically transform into scored deals,
              quotations, invoices, and long-term retention.
            </p>
          </div>

          <div className="ai-flow-grid">
            {AI_WORKFLOW_STEPS.map((item, idx) => (
              <div
                key={item.step}
                role="button"
                tabIndex={0}
                className={`ai-flow-step ${activeFlowStep === idx ? 'active-step' : ''}`}
                onClick={() => setActiveFlowStep(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setActiveFlowStep(idx);
                }}
              >
                <div className="flow-step-num">{item.step}</div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive AI Showcase */}
      <section id="live-demo" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">
              <BrainIcon size={14} />
              Interactive AI Product Sandbox
            </div>
            <h2 className="section-title">Experience CRM SOFTWARE’s AI Engine Live</h2>
            <p className="section-subtitle">
              Switch tabs below to test live AI lead re-scoring, watch the AI Copilot stream emails,
              and inspect predictive revenue telemetry.
            </p>
          </div>

          <AICrmShowcase />
        </div>
      </section>

      {/* Voice Commands, Customer Birthday Reminder & QR Invoice Scan */}
      <section id="smart-tools" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">
              <MicIcon size={14} />
              Smart CRM &amp; AI Automation Tools
            </div>
            <h2 className="section-title">
              Voice Commands, Customer Birthday Reminder &amp; QR Invoice Scan
            </h2>
            <p className="section-subtitle">
              Control CRM SOFTWARE hands-free by voice, delight clients with automated birthday
              offers, and scan GST tax invoice QR codes in real time.
            </p>
          </div>

          <SmartToolsSection
            activeToolTab={activeToolTab}
            setActiveToolTab={setActiveToolTab}
            onVoiceNavigatePhase={(idx) => {
              setActivePhaseIndex(idx);
              const el = document.getElementById('phases');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            onOpenDemo={openDemoModal}
            onToast={showToast}
          />
        </div>
      </section>

      {/* 6-Phase CRM Architecture & Roadmap */}
      <section id="phases" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">
              <LayersIcon size={14} />
              6-Phase Engineering Architecture
            </div>
            <h2 className="section-title">
              Complete CRM SOFTWARE Roadmap: Phase 1 to Phase 6
            </h2>
            <p className="section-subtitle">
              Select any phase below to inspect how Basic CRM, GST Billing, Smart CRM, AI
              Features, UI &amp; Animation, and Professional Finishing come together.
            </p>
          </div>

          <div className="phases-grid">
            {CRM_PHASES.map((p, idx) => (
              <button
                key={p.phase}
                type="button"
                className={`phase-card ${activePhaseIndex === idx ? 'active' : ''}`}
                onClick={() => setActivePhaseIndex(idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge badge-indigo">{p.phase}</span>
                  <span className="badge badge-emerald">{p.completion}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.subtitle}</p>
              </button>
            ))}
          </div>

          {CRM_PHASES[activePhaseIndex] && (
            <div className="phase-detail-panel">
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <span className="badge badge-cyan">{CRM_PHASES[activePhaseIndex].phase}</span>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                    {CRM_PHASES[activePhaseIndex].title} — {CRM_PHASES[activePhaseIndex].subtitle}
                  </h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', maxWidth: 660 }}>
                  {CRM_PHASES[activePhaseIndex].summary}
                </p>
              </div>

              <ul className="card-bullet-list" style={{ minWidth: 300 }}>
                {CRM_PHASES[activePhaseIndex].deliverables.map((item, i) => (
                  <li key={i}>
                    <CheckIcon size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Comparison: Spreadsheets vs CRM SOFTWARE */}
      <section id="compare" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Why Upgrade Today</div>
            <h2 className="section-title">Manual Spreadsheets vs. AI CRM SOFTWARE</h2>
            <p className="section-subtitle">
              See why growing B2B and retail businesses replace fragmented sheets with unified CRM
              automation.
            </p>
          </div>

          <div className="compare-grid">
            <div className="glass-card" style={{ borderColor: 'rgba(239, 68, 68, 0.28)' }}>
              <span className="badge badge-amber" style={{ marginBottom: 12 }}>
                Traditional Spreadsheets
              </span>
              <h3>Scattered Data &amp; Missed Follow-Ups</h3>
              <p>Manual tracking slows teams down as customer volume grows.</p>
              <ul className="card-bullet-list">
                <li>• Lost lead context across WhatsApp, emails, and notebooks</li>
                <li>• Manual GST calculation errors in quotations &amp; invoices</li>
                <li>• Zero visibility into deal stage bottlenecks</li>
                <li>• Forgotten payment reminders hurting cash flow</li>
              </ul>
            </div>

            <div className="glass-card" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
              <span className="badge badge-emerald" style={{ marginBottom: 12 }}>
                CRM SOFTWARE + AI
              </span>
              <h3>Unified Pipeline, Billing &amp; AI Copilot</h3>
              <p>Every team member works from live, intelligent customer context.</p>
              <ul className="card-bullet-list">
                <li>
                  <CheckIcon /> Centralized Customer 360° with instant GSTIN lookup
                </li>
                <li>
                  <CheckIcon /> AI Lead Scoring highlights deals ready to close today
                </li>
                <li>
                  <CheckIcon /> 1-click Quotation → GST Invoice → Payment Ledger sync
                </li>
                <li>
                  <CheckIcon /> Automated AI follow-ups &amp; churn prevention alerts
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-eyebrow">Flexible Plans</div>
            <h2 className="section-title">Simple Pricing for Teams of Every Size</h2>
            <p className="section-subtitle" style={{ marginBottom: 18 }}>
              Start free with core CRM tools or unlock full AI Copilot &amp; forecasting.
            </p>

            <div style={{ display: 'inline-flex', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${currency === 'INR' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setCurrency('INR')}
              >
                INR (₹)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${currency === 'USD' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setCurrency('USD')}
              >
                USD ($)
              </button>
            </div>
          </div>

          <div className="pricing-grid">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`glass-card pricing-card ${plan.featured ? 'featured' : ''}`}
              >
                {plan.featured && (
                  <span className="badge badge-cyan" style={{ marginBottom: 10 }}>
                    Most Popular • AI Included
                  </span>
                )}
                <h3>{plan.name}</h3>
                <p style={{ marginBottom: 8 }}>{plan.tagline}</p>

                <div className="price-amount">
                  {currency === 'INR' ? plan.inr : plan.usd}{' '}
                  <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                    {plan.period}
                  </span>
                </div>

                <ul className="card-bullet-list" style={{ margin: '18px 0 22px' }}>
                  {plan.features.map((feat, i) => (
                    <li key={i}>
                      <CheckIcon />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`btn ${plan.featured ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ width: '100%' }}
                  onClick={() => openDemoModal(plan.name)}
                >
                  Choose {plan.name}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="crm-footer">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CrmLogoIcon size={18} />
            <strong style={{ color: '#f8fafc' }}>CRM SOFTWARE</strong>
            <span>— AI-Powered Customer, Sales &amp; Billing Platform</span>
          </div>
          <div>© 2026 CRM SOFTWARE. Built for modern revenue teams.</div>
        </div>
      </footer>

      {/* Book Demo / Start Trial Modal */}
      {demoModalOpen && (
        <div className="modal-backdrop" onClick={() => setDemoModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  Launch CRM SOFTWARE ({selectedPlan})
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Get instant access to your AI-powered CRM workspace.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDemoModalOpen(false)}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleDemoSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="d-name">Your Full Name</label>
                <input
                  id="d-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Priya Sharma"
                  required
                  value={demoForm.name}
                  onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="d-company">Company / Business Name</label>
                <input
                  id="d-company"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Apex Retail Solutions"
                  value={demoForm.company}
                  onChange={(e) => setDemoForm({ ...demoForm, company: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="d-email">Work Email</label>
                <input
                  id="d-email"
                  type="email"
                  className="form-input"
                  placeholder="priya@company.com"
                  required
                  value={demoForm.email}
                  onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="d-size">Team Size</label>
                <select
                  id="d-size"
                  className="form-input"
                  value={demoForm.teamSize}
                  onChange={(e) => setDemoForm({ ...demoForm, teamSize: e.target.value })}
                >
                  <option value="1–5 Users">1–5 Users</option>
                  <option value="5–20 Users">5–20 Users</option>
                  <option value="20–100 Users">20–100 Users</option>
                  <option value="100+ Enterprise">100+ Enterprise</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }}>
                Request Access &amp; Start Free
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast">
          <CheckIcon />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
