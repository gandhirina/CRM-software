import { useEffect, useMemo, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { ASSESSMENT_TOPICS, QUIZ_QUESTIONS } from '../data/quizBank';
import {
  BrainIcon,
  CheckCircleIcon,
  ClockIcon,
  RefreshIcon,
  SparklesIcon,
  TrophyIcon,
} from '../components/Icons';

function getProficiencyLabel(pct) {
  if (pct >= 90) return 'Expert';
  if (pct >= 75) return 'Proficient';
  if (pct >= 50) return 'Capable';
  return 'Emerging';
}

function getProficiencyTone(level) {
  if (level === 'Expert' || level === 'Proficient') return 'badge-emerald';
  if (level === 'Capable') return 'badge-sky';
  return 'badge-amber';
}

function formatTimer(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function AIAssessmentPage({ onNavigate }) {
  const { currentStudent, saveAssessmentResult } = useSkillSphere();

  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [stage, setStage] = useState('select'); // 'select' | 'running' | 'result'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [latestSummary, setLatestSummary] = useState(null);

  const assessmentResults = currentStudent.assessmentResults || [];

  const activeTopic = useMemo(
    () => ASSESSMENT_TOPICS.find((t) => t.id === selectedTopicId) || null,
    [selectedTopicId]
  );

  const activeQuestions = useMemo(
    () => (selectedTopicId ? QUIZ_QUESTIONS[selectedTopicId] || [] : []),
    [selectedTopicId]
  );

  useEffect(() => {
    if (stage !== 'running') return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  const startQuiz = (topicId) => {
    setSelectedTopicId(topicId);
    setCurrentIndex(0);
    setAnswers({});
    setElapsedSeconds(0);
    setLatestSummary(null);
    setStage('running');
  };

  const selectOption = (questionId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const finishQuiz = () => {
    if (!activeTopic || activeQuestions.length === 0) return;

    let correctCount = 0;
    const breakdown = activeQuestions.map((q) => {
      const picked = answers[q.id];
      const isCorrect = picked === q.correctIndex;
      if (isCorrect) correctCount += 1;
      return {
        ...q,
        pickedIndex: picked,
        isCorrect,
      };
    });

    const totalCount = activeQuestions.length;
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const levelEarned = getProficiencyLabel(scorePercent);

    saveAssessmentResult({
      topicId: activeTopic.id,
      topicTitle: activeTopic.title,
      scorePercent,
      correctCount,
      totalCount,
      levelEarned,
    });

    setLatestSummary({
      topic: activeTopic,
      scorePercent,
      correctCount,
      totalCount,
      levelEarned,
      durationSeconds: elapsedSeconds,
      breakdown,
    });
    setStage('result');
  };

  // ===== STAGE 3: RESULT REPORT =====
  if (stage === 'result' && latestSummary) {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset =
      circumference - (latestSummary.scorePercent / 100) * circumference;

    const missedTopics = latestSummary.breakdown.filter((b) => !b.isCorrect);

    return (
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <span className="badge badge-indigo" style={{ marginBottom: 8 }}>
                <SparklesIcon size={13} />
                AI Assessment Report
              </span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                {latestSummary.topic.title}
              </h2>
              <p className="card-subtitle">
                Completed in {formatTimer(latestSummary.durationSeconds)} • Verified on your SkillSphere profile
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => startQuiz(latestSummary.topic.id)}
              >
                <RefreshIcon />
                Retake Quiz
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setStage('select')}
              >
                Choose Another Skill
              </button>
            </div>
          </div>

          <div className="mastery-summary" style={{ marginTop: 10 }}>
            <div className="ring-wrapper">
              <svg width="132" height="132" viewBox="0 0 132 132">
                <defs>
                  <linearGradient id="quizRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                <circle cx="66" cy="66" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="url(#quizRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div className="ring-center">
                <div className="ring-percent">{latestSummary.scorePercent}%</div>
                <div className="ring-label">{latestSummary.levelEarned}</div>
              </div>
            </div>

            <div style={{ flex: 1, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className={`badge ${getProficiencyTone(latestSummary.levelEarned)}`}>
                  <TrophyIcon size={13} />
                  Proficiency: {latestSummary.levelEarned}
                </span>
                <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  {latestSummary.correctCount} out of {latestSummary.totalCount} correct
                </span>
              </div>

              <div className="ai-feedback-box">
                <strong>AI Skill Mentor Diagnosis:</strong>{' '}
                {latestSummary.scorePercent >= 80
                  ? `Strong command of ${latestSummary.topic.title}! You are ready to tackle capstone builds or move into advanced courses.`
                  : latestSummary.scorePercent >= 50
                    ? `Solid foundation in ${latestSummary.topic.title}. Review the ${missedTopics.length} missed question explanation(s) below and reinforce with a course lecture.`
                    : `Great starting diagnostic! Focus on the core mental models below, watch Lecture 1 in Course Management, and retake this quiz to boost your badge.`}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => onNavigate('courses')}
                >
                  Explore Related Courses
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('ai-assistant')}
                >
                  Ask AI Assistant About Mistakes
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Question-by-Question AI Breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Detailed Question Review &amp; AI Explanations</h3>
              <p className="card-subtitle">Learn from every question to lock in long-term retention.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            {latestSummary.breakdown.map((item, idx) => (
              <div
                key={item.id}
                className={`quiz-review-item ${item.isCorrect ? 'correct' : 'wrong'}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    Q{idx + 1}. {item.question}
                  </span>
                  <span className={`badge ${item.isCorrect ? 'badge-emerald' : 'badge-amber'}`}>
                    {item.isCorrect ? 'Correct' : 'Needs Review'}
                  </span>
                </div>

                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Your answer:{' '}
                  <strong>
                    {item.pickedIndex !== undefined
                      ? item.options[item.pickedIndex]
                      : 'Not answered'}
                  </strong>
                  {!item.isCorrect && (
                    <>
                      {' '}
                      • Correct answer:{' '}
                      <strong style={{ color: '#047857' }}>
                        {item.options[item.correctIndex]}
                      </strong>
                    </>
                  )}
                </div>

                <div className="quiz-explanation">
                  <strong>AI Explanation:</strong> {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ===== STAGE 2: LIVE QUIZ RUNNER =====
  if (stage === 'running' && activeTopic && activeQuestions.length > 0) {
    const q = activeQuestions[currentIndex];
    const picked = answers[q.id];
    const progressPct = Math.round(((currentIndex + 1) / activeQuestions.length) * 100);
    const allAnswered = activeQuestions.every((item) => answers[item.id] !== undefined);

    return (
      <div className="quiz-runner-wrap">
        <div className="card card-elevated">
          <div className="quiz-runner-top">
            <div>
              <span className="badge badge-indigo">{activeTopic.title}</span>
              <span className="badge badge-slate" style={{ marginLeft: 8 }}>
                {q.difficulty}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="quiz-timer">
                <ClockIcon size={15} />
                {formatTimer(elapsedSeconds)}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setStage('select')}
              >
                Exit Quiz
              </button>
            </div>
          </div>

          <div style={{ margin: '14px 0 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              <span>
                Question <strong>{currentIndex + 1}</strong> of {activeQuestions.length}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <h2 className="quiz-question-title">{q.question}</h2>

          <div className="quiz-options-list">
            {q.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = picked === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`quiz-option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectOption(q.id, idx)}
                >
                  <span className="quiz-option-letter">{letter}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="quiz-runner-footer">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              ← Previous
            </button>

            <div style={{ display: 'flex', gap: 10 }}>
              {currentIndex < activeQuestions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={picked === undefined}
                  onClick={() => setCurrentIndex((i) => i + 1)}
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!allAnswered}
                  onClick={finishQuiz}
                >
                  <CheckCircleIcon size={16} />
                  Submit &amp; Get AI Score
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== STAGE 1: TOPIC SELECTION & HISTORY =====
  return (
    <div>
      <div className="hero-banner" style={{ marginBottom: 22 }}>
        <div className="hero-banner-text">
          <div className="hero-mastery-chip">
            <BrainIcon size={14} />
            <span>AI-Evaluated Skill Verification • Instant Feedback</span>
          </div>
          <h2>Measure What You Truly Know with AI Skills Assessment</h2>
          <p>
            Pick any skill domain below for a focused 5-question diagnostic quiz. Earn verified
            proficiency levels and receive tailored AI explanations.
          </p>
        </div>
        <div className="hero-banner-actions">
          <button
            type="button"
            className="btn btn-white"
            onClick={() => startQuiz(ASSESSMENT_TOPICS[0].id)}
          >
            Quick Start: React Quiz
          </button>
        </div>
      </div>

      <div className="skills-grid" style={{ marginBottom: 24 }}>
        {ASSESSMENT_TOPICS.map((topic) => {
          const pastAttempts = assessmentResults.filter((r) => r.topicId === topic.id);
          const bestAttempt = pastAttempts.reduce(
            (best, cur) => (!best || cur.scorePercent > best.scorePercent ? cur : best),
            null
          );

          return (
            <article
              key={topic.id}
              data-category={topic.category}
              className={`skill-catalog-card ${bestAttempt ? 'enrolled' : ''}`}
            >
              <div>
                <div className="skill-card-head">
                  <span className="badge badge-indigo">{topic.category}</span>
                  {bestAttempt ? (
                    <span className={`badge ${getProficiencyTone(bestAttempt.levelEarned)}`}>
                      Best: {bestAttempt.scorePercent}% ({bestAttempt.levelEarned})
                    </span>
                  ) : (
                    <span className="badge badge-slate">5 Questions</span>
                  )}
                </div>

                <h3 className="skill-card-title">{topic.title}</h3>
                <p className="skill-card-line">{topic.tagline}</p>
              </div>

              <div className="skill-card-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => startQuiz(topic.id)}
                >
                  <SparklesIcon size={14} />
                  {bestAttempt ? 'Retake AI Assessment' : 'Start Skill Quiz'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Assessment History */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Verified Assessment History</h3>
            <p className="card-subtitle">Your recent AI quiz scores and earned skill ratings</p>
          </div>
        </div>

        {assessmentResults.length === 0 ? (
          <div className="empty-state">
            <h3>No assessments completed yet</h3>
            <p>Start any skill quiz above to verify your proficiency and unlock AI feedback.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {assessmentResults.map((res) => (
              <div key={res.id} className="material-card">
                <div className="material-icon">
                  <TrophyIcon size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{res.topicTitle}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {res.correctCount}/{res.totalCount} correct • {res.date}
                  </div>
                </div>
                <span className={`badge ${getProficiencyTone(res.levelEarned)}`}>
                  {res.scorePercent}% • {res.levelEarned}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => startQuiz(res.topicId)}
                >
                  Retake
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
