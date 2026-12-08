import { useEffect, useState } from 'react';
import { COPILOT_SCENARIOS, INITIAL_AI_LEADS } from '../data/crmInfo';
import { BotIcon, SparklesIcon, ZapIcon } from './Icons';

export default function AICrmShowcase() {
  const [activeTab, setActiveTab] = useState('scoring'); // 'scoring' | 'copilot' | 'forecast'
  const [leads, setLeads] = useState(INITIAL_AI_LEADS);
  const [isScanning, setIsScanning] = useState(false);

  const [scenarioKey, setScenarioKey] = useState('followup');
  const [typedText, setTypedText] = useState('');

  // Typewriter stream for AI Copilot tab
  useEffect(() => {
    if (activeTab !== 'copilot') return undefined;
    const full = COPILOT_SCENARIOS[scenarioKey].content;
    setTypedText('');
    let idx = 0;
    const timer = setInterval(() => {
      idx += 4;
      setTypedText(full.slice(0, idx));
      if (idx >= full.length) {
        clearInterval(timer);
      }
    }, 18);
    return () => clearInterval(timer);
  }, [activeTab, scenarioKey]);

  const runAiRescore = () => {
    setIsScanning(true);
    setTimeout(() => {
      setLeads((prev) =>
        prev.map((lead) => {
          const delta = Math.floor(Math.random() * 9) - 2;
          const nextScore = Math.min(99, Math.max(62, lead.score + delta));
          return {
            ...lead,
            score: nextScore,
            intent:
              nextScore >= 88
                ? 'Hot Intent'
                : nextScore >= 75
                  ? 'Warm Lead'
                  : 'Nurturing',
          };
        })
      );
      setIsScanning(false);
    }, 650);
  };

  return (
    <div className="showcase-shell">
      <div className="showcase-tabs">
        <button
          type="button"
          className={`showcase-tab ${activeTab === 'scoring' ? 'active' : ''}`}
          onClick={() => setActiveTab('scoring')}
        >
          AI Lead Scoring Engine
        </button>
        <button
          type="button"
          className={`showcase-tab ${activeTab === 'copilot' ? 'active' : ''}`}
          onClick={() => setActiveTab('copilot')}
        >
          AI Copilot Follow-Up Writer
        </button>
        <button
          type="button"
          className={`showcase-tab ${activeTab === 'forecast' ? 'active' : ''}`}
          onClick={() => setActiveTab('forecast')}
        >
          AI Revenue &amp; Churn Radar
        </button>
      </div>

      <div className="showcase-body">
        {activeTab === 'scoring' && (
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>
                  Live AI Lead Prioritization
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Click &ldquo;Run AI Re-Score&rdquo; to watch CRM SOFTWARE evaluate live engagement signals.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={runAiRescore}
                disabled={isScanning}
              >
                <ZapIcon size={14} />
                {isScanning ? 'Scanning Signals...' : 'Run AI Re-Score'}
              </button>
            </div>

            <div className="lead-score-grid">
              {leads.map((lead) => (
                <div key={lead.id} className="lead-ai-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                    <span
                      className={`badge ${
                        lead.score >= 88
                          ? 'badge-emerald'
                          : lead.score >= 75
                            ? 'badge-cyan'
                            : 'badge-amber'
                      }`}
                    >
                      {lead.intent}
                    </span>
                    <strong style={{ color: '#38bdf8', fontSize: '0.9rem' }}>
                      {lead.score}/100
                    </strong>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{lead.company}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {lead.contact} • {lead.dealValue}
                  </div>

                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width: `${lead.score}%` }} />
                  </div>

                  <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                    Signal: {lead.signal}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'copilot' && (
          <div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BotIcon />
                <div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
                    CRM SOFTWARE AI Copilot
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Pick a customer scenario to watch AI generate a ready-to-send message.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {Object.entries(COPILOT_SCENARIOS).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    className={`btn btn-sm ${
                      scenarioKey === key ? 'btn-primary' : 'btn-ghost'
                    }`}
                    onClick={() => setScenarioKey(key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="copilot-output">
              {typedText}
              <span className="typing-cursor" />
            </div>
          </div>
        )}

        {activeTab === 'forecast' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700 }}>
                  Predictive Revenue &amp; Retention Radar
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  AI continuously monitors deal velocity, invoice aging, and customer health.
                </p>
              </div>
              <span className="badge badge-emerald">
                <SparklesIcon size={12} />
                94.2% Forecast Confidence
              </span>
            </div>

            <div className="lead-score-grid">
              <div className="lead-ai-card">
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Projected Q4 Revenue</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#34d399', margin: '6px 0' }}>
                  ₹18.6 Lakhs
                </div>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: '88%' }} />
                </div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>+26% vs last quarter</div>
              </div>

              <div className="lead-ai-card">
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Auto-Recovered Receivables</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#38bdf8', margin: '6px 0' }}>
                  ₹4.2 Lakhs
                </div>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: '76%' }} />
                </div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>14 invoices paid via AI nudges</div>
              </div>

              <div className="lead-ai-card">
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Churn Risk Prevented</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#a5b4fc', margin: '6px 0' }}>
                  96.8%
                </div>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: '96%' }} />
                </div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>3 renewal alerts acted on early</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
