import { useEffect, useRef, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import {
  buildInitialGreeting,
  generateAiAssistantReply,
} from '../utils/aiMentorEngine';
import {
  BotIcon,
  BrainIcon,
  RefreshIcon,
  SendIcon,
  SparklesIcon,
} from '../components/Icons';

const QUICK_PROMPTS = [
  'Create a 7-day study plan',
  'Summarize my current progress',
  'Recommend my next course',
  'Explain React hooks simply',
  'SQL joins quick breakdown',
  'Interview tips for my target role',
];

export default function AIAssistantPage({ onNavigate }) {
  const { currentStudent, derivedStats, allCourses } = useSkillSphere();
  const [messages, setMessages] = useState(() => [
    buildInitialGreeting(currentStudent, derivedStats),
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const feedEndRef = useRef(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendPrompt = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      timestamp: 'Just now',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAiAssistantReply(
        trimmed,
        currentStudent,
        derivedStats,
        allCourses
      );
      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        timestamp: 'Just now',
        ...reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 480);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendPrompt(inputValue);
  };

  const resetChat = () => {
    setIsTyping(false);
    setMessages([buildInitialGreeting(currentStudent, derivedStats)]);
  };

  return (
    <div className="ai-assistant-layout">
      {/* Main Chat Panel */}
      <div className="card ai-chat-card" style={{ padding: 0 }}>
        <div className="ai-chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ai-avatar-badge">
              <BotIcon size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 className="card-title">SkillSphere AI Learning Assistant</h2>
                <span className="badge badge-emerald">Context Synced</span>
              </div>
              <p className="card-subtitle">
                Personalized study guidance, concept explanations, and next-step coaching.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={resetChat}
          >
            <RefreshIcon />
            New Chat
          </button>
        </div>

        <div className="ai-chat-feed">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`ai-message ${msg.role === 'user' ? 'user' : 'assistant'}`}
            >
              {msg.role === 'assistant' && (
                <div className="ai-msg-avatar">
                  <SparklesIcon size={14} />
                </div>
              )}

              <div className="ai-bubble">
                {msg.title && <div className="ai-bubble-title">{msg.title}</div>}
                <p className="ai-bubble-text">{msg.text}</p>

                {Array.isArray(msg.bullets) && msg.bullets.length > 0 && (
                  <ul className="ai-bubble-list">
                    {msg.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}

                {msg.action && (
                  <div style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => onNavigate(msg.action.page)}
                    >
                      {msg.action.label} →
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="ai-message assistant">
              <div className="ai-msg-avatar">
                <SparklesIcon size={14} />
              </div>
              <div className="ai-bubble typing-bubble">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
          <div ref={feedEndRef} />
        </div>

        <div className="ai-composer-area">
          <div className="ai-prompt-chips">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip-btn"
                onClick={() => sendPrompt(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="ai-input-row">
            <input
              type="text"
              className="form-input"
              placeholder="Ask for a study plan, concept explanation, or course recommendation..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!inputValue.trim() || isTyping}
            >
              <SendIcon />
              Ask AI
            </button>
          </form>
        </div>
      </div>

      {/* Right Context & Quick Launch Panel */}
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="card">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="card-title">Live Student Context</h3>
              <p className="card-subtitle">What the AI Mentor uses to tailor advice</p>
            </div>
          </div>

          <div className="profile-meta-list" style={{ borderTop: 'none', paddingTop: 0, marginTop: 0 }}>
            <div className="profile-meta-row">
              <span>Target Role</span>
              <span>{currentStudent.targetRole}</span>
            </div>
            <div className="profile-meta-row">
              <span>Overall Mastery</span>
              <span>{derivedStats.overallProgressPercent}%</span>
            </div>
            <div className="profile-meta-row">
              <span>Active Skill Tracks</span>
              <span>{derivedStats.selectedSkills.length}</span>
            </div>
            <div className="profile-meta-row">
              <span>Enrolled Courses</span>
              <span>{derivedStats.enrolledCourses.length}</span>
            </div>
            <div className="profile-meta-row">
              <span>Weekly Study Goal</span>
              <span>{currentStudent.weeklyGoalHours} hrs/week</span>
            </div>
          </div>
        </div>

        <div className="card ai-promo-card">
          <div className="ai-promo-icon">
            <BrainIcon size={22} />
          </div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}>
            Ready to Verify Your Skills?
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Challenge yourself with an adaptive 5-question AI Skills Assessment and get instant
            explanations and proficiency badges.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => onNavigate('ai-assessment')}
          >
            Open AI Skills Assessment
          </button>
        </div>
      </div>
    </div>
  );
}
