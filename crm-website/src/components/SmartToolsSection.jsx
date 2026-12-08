import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BIRTHDAY_CUSTOMERS,
  SAMPLE_QR_INVOICES,
  VOICE_COMMAND_PRESETS,
} from '../data/crmInfo';
import {
  CakeIcon,
  CheckIcon,
  MicIcon,
  QrCodeIcon,
  SparklesIcon,
  ZapIcon,
} from './Icons';

function QrMatrixSvg({ seed = 17, scanning = false }) {
  const size = 11;
  const cells = useMemo(() => {
    const grid = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isTopLeft = r < 3 && c < 3;
        const isTopRight = r < 3 && c >= size - 3;
        const isBottomLeft = r >= size - 3 && c < 3;
        const isFinder = isTopLeft || isTopRight || isBottomLeft;
        const filled = isFinder
          ? !(
              (r === 1 && c === 1) ||
              (r === 1 && c === size - 2) ||
              (r === size - 2 && c === 1)
            )
          : ((r * 13 + c * 7 + seed) % 5) < 2;
        if (filled) {
          grid.push({ r, c });
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <div className={`qr-box-frame ${scanning ? 'scanning' : ''}`}>
      <div className="qr-laser-line" />
      <svg width="132" height="132" viewBox={`0 0 ${size} ${size}`} aria-label="GST Invoice QR Code">
        <rect width={size} height={size} fill="#ffffff" rx="0.6" />
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.c + 0.12}
            y={cell.r + 0.12}
            width="0.78"
            height="0.78"
            rx="0.12"
            fill="#0f172a"
          />
        ))}
      </svg>
    </div>
  );
}

export default function SmartToolsSection({
  activeToolTab,
  setActiveToolTab,
  onVoiceNavigatePhase,
  onOpenDemo,
  onToast,
}) {
  // ===== 1. VOICE COMMANDS STATE =====
  const [isListening, setIsListening] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);
  const [voiceInput, setVoiceInput] = useState('');
  const [voiceLog, setVoiceLog] = useState([
    {
      id: 'v-init',
      heard: 'Ready for voice command',
      reply:
        'Say or click a command like "Show customer birthdays", "Scan QR invoice", or "Open Phase 2 GST Billing".',
    },
  ]);

  // ===== 2. BIRTHDAY REMINDER STATE =====
  const [birthdays, setBirthdays] = useState(INITIAL_BIRTHDAY_CUSTOMERS);
  const [selectedWish, setSelectedWish] = useState(null);
  const [newBday, setNewBday] = useState({ name: '', company: '', dateLabel: 'Tomorrow' });

  // ===== 3. QR INVOICE SCAN STATE =====
  const [invoices, setInvoices] = useState(SAMPLE_QR_INVOICES);
  const [selectedQrId, setSelectedQrId] = useState(SAMPLE_QR_INVOICES[0].id);
  const [isQrScanning, setIsQrScanning] = useState(false);
  const [decodedInvoice, setDecodedInvoice] = useState(SAMPLE_QR_INVOICES[0]);

  const activeQrInvoice = useMemo(
    () => invoices.find((inv) => inv.id === selectedQrId) || invoices[0],
    [invoices, selectedQrId]
  );

  useEffect(() => {
    setDecodedInvoice(activeQrInvoice);
  }, [activeQrInvoice]);

  const runVoiceCommand = (rawPhrase) => {
    const phrase = rawPhrase.trim();
    if (!phrase) return;
    const lower = phrase.toLowerCase();

    let reply = `Executed AI command "${phrase}". Workspace updated.`;
    if (lower.includes('birthday') || lower.includes('wish')) {
      setActiveToolTab('birthdays');
      reply = 'Opened Customer Birthday Reminders — 2 VIP birthdays are today!';
    } else if (lower.includes('qr') || lower.includes('scan') || lower.includes('invoice')) {
      setActiveToolTab('qr');
      triggerQrScan();
      reply = `Scanning GST Invoice QR for ${activeQrInvoice.invoiceNo}...`;
    } else if (lower.includes('phase 1') || lower.includes('basic')) {
      onVoiceNavigatePhase(0);
      reply = 'Highlighted Phase 1 — Basic CRM.';
    } else if (lower.includes('phase 2') || lower.includes('gst') || lower.includes('billing')) {
      onVoiceNavigatePhase(1);
      reply = 'Highlighted Phase 2 — GST Billing.';
    } else if (lower.includes('phase 3') || lower.includes('smart')) {
      onVoiceNavigatePhase(2);
      reply = 'Highlighted Phase 3 — Smart CRM.';
    } else if (lower.includes('phase 4') || lower.includes('ai')) {
      onVoiceNavigatePhase(3);
      reply = 'Highlighted Phase 4 — AI Features.';
    } else if (lower.includes('phase 5') || lower.includes('animation') || lower.includes('ui')) {
      onVoiceNavigatePhase(4);
      reply = 'Highlighted Phase 5 — UI & Animation.';
    } else if (lower.includes('phase 6') || lower.includes('finish')) {
      onVoiceNavigatePhase(5);
      reply = 'Highlighted Phase 6 — Professional Finishing.';
    } else if (lower.includes('demo') || lower.includes('trial')) {
      onOpenDemo('AI Growth CRM');
      reply = 'Opened Book Live AI Demo modal.';
    }

    setVoiceLog((prev) => [
      { id: `v-${Date.now()}`, heard: phrase, reply },
      ...prev.slice(0, 3),
    ]);
    setVoiceInput('');

    if (speakReplies && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
      } catch {
        // Ignore speech synthesis errors on restricted browsers
      }
    }
  };

  const handleMicListen = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRec) {
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        runVoiceCommand('Show customer birthdays');
        if (onToast) onToast('Browser mic unavailable — ran simulated Voice Command!');
      }, 900);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      setIsListening(true);

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setIsListening(false);
        runVoiceCommand(transcript);
      };
      recognition.onerror = () => {
        setIsListening(false);
        runVoiceCommand('Scan QR invoice');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      runVoiceCommand('Scan QR invoice');
    }
  };

  const sendBirthdayWish = (cust) => {
    setBirthdays((prev) =>
      prev.map((c) => (c.id === cust.id ? { ...c, wished: true } : c))
    );
    setSelectedWish({
      name: cust.name,
      company: cust.company,
      message: `Happy Birthday, ${cust.name}! Warm wishes from the entire team. As a valued ${cust.tier} partner at ${cust.company}, enjoy your exclusive gift: ${cust.offer}.`,
    });
    if (onToast) onToast(`AI Birthday Wish prepared for ${cust.name}!`);
  };

  const handleAddBirthday = (e) => {
    e.preventDefault();
    if (!newBday.name.trim()) return;
    const entry = {
      id: `bday-${Date.now()}`,
      name: newBday.name.trim(),
      company: newBday.company.trim() || 'Valued Client',
      dateLabel: newBday.dateLabel.trim() || 'Today • Dec 07',
      isToday: newBday.dateLabel.toLowerCase().includes('today'),
      tier: 'VIP Client',
      offer: '10% Appreciation Credit',
      wished: false,
    };
    setBirthdays((prev) => [entry, ...prev]);
    setNewBday({ name: '', company: '', dateLabel: 'Tomorrow' });
    if (onToast) onToast(`Added birthday reminder for ${entry.name}`);
  };

  const triggerQrScan = () => {
    setIsQrScanning(true);
    setTimeout(() => {
      setIsQrScanning(false);
      setDecodedInvoice(activeQrInvoice);
      if (onToast) onToast(`Decoded GST QR for ${activeQrInvoice.invoiceNo}`);
    }, 750);
  };

  const markQrPaid = () => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === activeQrInvoice.id
          ? { ...inv, status: 'Verified • Paid via QR Scan' }
          : inv
      )
    );
    if (onToast) onToast(`Marked ${activeQrInvoice.invoiceNo} Paid & Verified!`);
  };

  return (
    <div className="showcase-shell">
      <div className="showcase-tabs">
        <button
          type="button"
          className={`showcase-tab ${activeToolTab === 'voice' ? 'active' : ''}`}
          onClick={() => setActiveToolTab('voice')}
        >
          <MicIcon size={15} /> Voice Commands
        </button>
        <button
          type="button"
          className={`showcase-tab ${activeToolTab === 'birthdays' ? 'active' : ''}`}
          onClick={() => setActiveToolTab('birthdays')}
        >
          <CakeIcon size={15} /> Customer Birthday Reminder ({birthdays.filter((b) => b.isToday).length} Today)
        </button>
        <button
          type="button"
          className={`showcase-tab ${activeToolTab === 'qr' ? 'active' : ''}`}
          onClick={() => setActiveToolTab('qr')}
        >
          <QrCodeIcon size={15} /> QR Invoice Scan
        </button>
      </div>

      <div className="showcase-body">
        {/* TAB 1: VOICE COMMANDS */}
        {activeToolTab === 'voice' && (
          <div className="smart-tool-grid">
            <div>
              <div className="voice-console-box">
                <button
                  type="button"
                  className={`voice-mic-orb ${isListening ? 'listening' : ''}`}
                  onClick={handleMicListen}
                  aria-label="Activate Voice Command"
                >
                  <MicIcon size={24} />
                </button>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                    {isListening
                      ? 'Listening for CRM Voice Command...'
                      : 'Tap Mic or Speak a CRM Command'}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Hands-free control for birthdays, QR invoice scan, and Phases 1–6.
                  </div>
                </div>
                <div className={`voice-wave ${isListening ? 'active' : ''}`} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '14px 0' }}>
                {VOICE_COMMAND_PRESETS.map((preset) => (
                  <button
                    key={preset.phrase}
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => runVoiceCommand(preset.phrase)}
                  >
                    &ldquo;{preset.phrase}&rdquo;
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runVoiceCommand(voiceInput);
                }}
                style={{ display: 'flex', gap: 10, alignItems: 'center' }}
              >
                <input
                  type="text"
                  className="form-input"
                  placeholder='Type or speak command (e.g., "Open Phase 2 GST Billing")'
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <ZapIcon size={14} />
                  Run
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${speakReplies ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setSpeakReplies((s) => !s)}
                >
                  {speakReplies ? 'Voice On' : 'Voice Off'}
                </button>
              </form>
            </div>

            <div className="ai-mini-feed">
              {voiceLog.map((item) => (
                <div key={item.id} className="lead-ai-card">
                  <div style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 700 }}>
                    Heard: &ldquo;{item.heard}&rdquo;
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#e2e8f0', marginTop: 4 }}>
                    {item.reply}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CUSTOMER BIRTHDAY REMINDER */}
        {activeToolTab === 'birthdays' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div className="lead-score-grid">
              {birthdays.map((cust) => (
                <div key={cust.id} className="lead-ai-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span className={`badge ${cust.isToday ? 'badge-amber' : 'badge-cyan'}`}>
                      <CakeIcon size={12} />
                      {cust.dateLabel}
                    </span>
                    <span className="badge badge-indigo">{cust.tier}</span>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{cust.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                    {cust.company}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#6ee7b7', marginBottom: 12 }}>
                    Suggested AI Gift: {cust.offer}
                  </div>

                  <button
                    type="button"
                    className={`btn btn-sm ${cust.wished ? 'btn-ghost' : 'btn-primary'}`}
                    style={{ width: '100%' }}
                    onClick={() => sendBirthdayWish(cust)}
                  >
                    {cust.wished ? (
                      <>
                        <CheckIcon size={14} /> Wished ✓ (View Message)
                      </>
                    ) : (
                      <>
                        <SparklesIcon size={14} /> Send AI Birthday Wish
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {selectedWish && (
              <div className="copilot-output" style={{ minHeight: 'auto' }}>
                <strong style={{ color: '#38bdf8' }}>
                  AI Birthday Message for {selectedWish.name} ({selectedWish.company}):
                </strong>
                {'\n'}
                {selectedWish.message}
              </div>
            )}

            <form onSubmit={handleAddBirthday} className="bday-add-row">
              <input
                type="text"
                className="form-input"
                placeholder="Customer Name"
                value={newBday.name}
                onChange={(e) => setNewBday({ ...newBday, name: e.target.value })}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Company"
                value={newBday.company}
                onChange={(e) => setNewBday({ ...newBday, company: e.target.value })}
              />
              <input
                type="text"
                className="form-input"
                placeholder="Date (e.g., Today • Dec 07)"
                value={newBday.dateLabel}
                onChange={(e) => setNewBday({ ...newBday, dateLabel: e.target.value })}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                + Add Birthday
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: QR INVOICE SCAN */}
        {activeToolTab === 'qr' && (
          <div className="smart-tool-grid">
            <div className="qr-scanner-panel">
              <QrMatrixSvg seed={activeQrInvoice.seed} scanning={isQrScanning} />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {invoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    className={`btn btn-sm ${selectedQrId === inv.id ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setSelectedQrId(inv.id)}
                  >
                    {inv.invoiceNo}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={triggerQrScan}
                disabled={isQrScanning}
              >
                <QrCodeIcon size={16} />
                {isQrScanning ? 'Laser Scanning QR...' : 'Scan QR Invoice Now'}
              </button>
            </div>

            <div className="lead-ai-card" style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700 }}>
                    DECODED GST TAX INVOICE
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    {decodedInvoice.invoiceNo}
                  </h3>
                </div>
                <span
                  className={`badge ${
                    decodedInvoice.status.includes('Paid') ? 'badge-emerald' : 'badge-amber'
                  }`}
                >
                  {decodedInvoice.status}
                </span>
              </div>

              <div className="qr-detail-row">
                <span>Customer</span>
                <strong>{decodedInvoice.customer}</strong>
              </div>
              <div className="qr-detail-row">
                <span>Customer GSTIN</span>
                <strong>{decodedInvoice.gstin}</strong>
              </div>
              <div className="qr-detail-row">
                <span>HSN / SAC Code</span>
                <strong>{decodedInvoice.hsn}</strong>
              </div>
              <div className="qr-detail-row">
                <span>Taxable Value</span>
                <strong>{decodedInvoice.taxable}</strong>
              </div>
              <div className="qr-detail-row">
                <span>GST Tax Split</span>
                <strong>{decodedInvoice.gstBreakdown}</strong>
              </div>
              <div className="qr-detail-row" style={{ borderBottom: 'none' }}>
                <span>Grand Total</span>
                <strong style={{ color: '#34d399', fontSize: '1.05rem' }}>
                  {decodedInvoice.total}
                </strong>
              </div>

              {!decodedInvoice.status.includes('Paid') && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={markQrPaid}
                >
                  <CheckIcon /> Verify QR &amp; Mark Invoice Paid
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
