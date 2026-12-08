import { useEffect, useMemo, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import {
  CheckCircleIcon,
  CheckIcon,
  DownloadIcon,
  FileTextIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
  SparklesIcon,
  TrophyIcon,
  VideoIcon,
} from '../components/Icons';

export default function LearningManagementPage({ initialCourseId, onOpenCertificates }) {
  const {
    currentStudent,
    allCourses,
    toggleCourseEnrollment,
    toggleLectureWatched,
    downloadStudyMaterial,
    saveCourseNote,
    downloadCoursePdf,
    submitCourseAssignment,
    submitCourseQuiz,
    getCourseCompletion,
    generateCourseCertificate,
  } = useSkillSphere();

  const [selectedCourseId, setSelectedCourseId] = useState(
    () => initialCourseId || allCourses[0]?.id || 'course-lms-mastery'
  );
  const [activeTab, setActiveTab] = useState('videos'); // 'videos' | 'notes' | 'assignments' | 'quiz' | 'completion'

  useEffect(() => {
    if (initialCourseId) {
      setSelectedCourseId(initialCourseId);
    }
  }, [initialCourseId]);

  const course = useMemo(
    () => allCourses.find((c) => c.id === selectedCourseId) || allCourses[0],
    [allCourses, selectedCourseId]
  );

  const completion = getCourseCompletion(course);
  const watchedIds = currentStudent.watchedLectureIds || [];

  // Video player local state
  const [activeLectureId, setActiveLectureId] = useState(course?.lectures?.[0]?.id || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoProgress, setVideoProgress] = useState(15);
  const [speed, setSpeed] = useState('1x');

  // Notes local state
  const [noteDraft, setNoteDraft] = useState('');

  // Assignments local draft map
  const [assignmentDrafts, setAssignmentDrafts] = useState({});

  // Online Quiz local state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmittedReport, setQuizSubmittedReport] = useState(null);

  useEffect(() => {
    if (!course) return;
    setActiveLectureId(course.lectures?.[0]?.id || null);
    setNoteDraft((currentStudent.studentCourseNotes || {})[course.id] || '');
    setQuizAnswers({});
    setQuizSubmittedReport(null);
    setIsPlaying(false);
  }, [course?.id]);

  const activeLecture = useMemo(
    () =>
      course?.lectures?.find((l) => l.id === activeLectureId) ||
      course?.lectures?.[0] ||
      null,
    [course, activeLectureId]
  );

  const isLectureWatched = activeLecture ? watchedIds.includes(activeLecture.id) : false;

  useEffect(() => {
    setIsPlaying(false);
    setVideoProgress(isLectureWatched ? 100 : 14);
  }, [activeLecture?.id, isLectureWatched]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const intervalMs = speed === '1.5x' ? 220 : speed === '1.25x' ? 300 : 400;
    const timer = setInterval(() => {
      setVideoProgress((p) => {
        if (p >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return Math.min(100, p + 2);
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  if (!course) return null;

  const isLectureLocked =
    course.pricingType === 'Paid' &&
    !completion.isEnrolled &&
    course.lectures?.[0]?.id !== activeLecture?.id;

  const handleAssignmentSubmit = (assignmentId) => {
    const text = assignmentDrafts[assignmentId] || '';
    if (!text.trim()) return;
    submitCourseAssignment(course.id, assignmentId, text);
    setAssignmentDrafts((prev) => ({ ...prev, [assignmentId]: '' }));
  };

  const handleOnlineQuizSubmit = () => {
    const questions = course.onlineQuiz || [];
    if (questions.length === 0) return;

    let correctCount = 0;
    const breakdown = questions.map((q) => {
      const picked = quizAnswers[q.id];
      const isCorrect = picked === q.correctIndex;
      if (isCorrect) correctCount += 1;
      return { ...q, picked, isCorrect };
    });

    const scorePercent = Math.round((correctCount / questions.length) * 100);
    submitCourseQuiz(course.id, scorePercent, correctCount, questions.length);
    setQuizSubmittedReport({
      scorePercent,
      correctCount,
      totalCount: questions.length,
      passed: scorePercent >= 60,
      breakdown,
    });
  };

  const milestoneItems = [
    {
      id: 'enroll',
      label: 'Enroll in Course',
      done: completion.isEnrolled,
      meta: completion.isEnrolled ? 'Enrolled' : 'Not enrolled',
      tab: 'videos',
    },
    {
      id: 'videos',
      label: 'Watch Course Videos',
      done:
        completion.totalLectures > 0 &&
        completion.watchedCount === completion.totalLectures,
      meta: `${completion.watchedCount}/${completion.totalLectures} watched`,
      tab: 'videos',
    },
    {
      id: 'notes',
      label: 'Notes & PDF Download',
      done: completion.hasNotesOrPdf,
      meta: completion.pdfDownloaded ? 'PDF Downloaded' : completion.hasNotesOrPdf ? 'Notes Saved' : 'Pending',
      tab: 'notes',
    },
    {
      id: 'assignments',
      label: 'Assignments',
      done:
        completion.totalAssignments > 0 &&
        completion.submittedCount === completion.totalAssignments,
      meta: `${completion.submittedCount}/${completion.totalAssignments} submitted`,
      tab: 'assignments',
    },
    {
      id: 'quiz',
      label: 'Online Quizzes',
      done: completion.quizPassed,
      meta: completion.quizResult
        ? `${completion.quizResult.scorePercent}% (${completion.quizPassed ? 'Passed' : 'Retry'})`
        : 'Not taken',
      tab: 'quiz',
    },
  ];

  return (
    <div>
      {/* Course Switcher & Enrollment Bar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div style={{ flex: 1, minWidth: 250 }}>
            <label
              htmlFor="lms-course-select"
              className="form-label"
              style={{ display: 'block', marginBottom: 6 }}
            >
              Active Learning Management Course
            </label>
            <select
              id="lms-course-select"
              className="form-select"
              value={course.id}
              onChange={(e) => setSelectedCourseId(e.target.value)}
            >
              {allCourses.map((c) => {
                const pct = getCourseCompletion(c).overallPercent;
                return (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.pricingType === 'Free' ? 'Free' : `$${c.price}`}) — {pct}% Complete
                  </option>
                );
              })}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 22 }}>
            <span
              className={`badge ${
                course.pricingType === 'Free' ? 'badge-emerald' : 'badge-amber'
              }`}
            >
              {course.pricingType === 'Free' ? 'Free LMS Course' : `Paid • $${course.price}`}
            </span>
            <button
              type="button"
              className={`btn btn-sm ${
                completion.isEnrolled ? 'btn-success-soft' : 'btn-primary'
              }`}
              onClick={() => toggleCourseEnrollment(course.id)}
            >
              {completion.isEnrolled
                ? 'Enrolled in Course ✓'
                : course.pricingType === 'Free'
                  ? 'Enroll in Course (Free)'
                  : `Enroll in Course ($${course.price})`}
            </button>
          </div>
        </div>
      </div>

      {/* Course Completion Tracking Overview */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h2 className="card-title">{course.title}</h2>
              {completion.overallPercent === 100 && (
                <span className="badge badge-emerald">
                  <TrophyIcon size={13} />
                  100% Completed!
                </span>
              )}
            </div>
            <p className="card-subtitle">{course.tagline}</p>
          </div>

          <div style={{ textAlign: 'right', minWidth: 140 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
              {completion.overallPercent}%
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Course Completion
            </div>
          </div>
        </div>

        <div className="progress-track lg" style={{ marginBottom: 16 }}>
          <div
            className={`progress-fill ${completion.overallPercent === 100 ? 'success' : ''}`}
            style={{ width: `${completion.overallPercent}%` }}
          />
        </div>

        <div className="lms-milestone-strip">
          {milestoneItems.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`lms-milestone-chip ${m.done ? 'done' : ''}`}
              onClick={() => setActiveTab(m.tab)}
            >
              <span className="lms-milestone-dot">
                {m.done ? <CheckIcon size={11} /> : null}
              </span>
              <div style={{ textAlign: 'left' }}>
                <div className="lms-milestone-title">{m.label}</div>
                <div className="lms-milestone-meta">{m.meta}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* LMS Workspace Tabs */}
      <div className="course-tabs-bar">
        <button
          type="button"
          className={`filter-pill ${activeTab === 'videos' ? 'active' : ''}`}
          onClick={() => setActiveTab('videos')}
        >
          1. Watch Course Videos ({completion.watchedCount}/{completion.totalLectures})
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          2. Notes &amp; PDF Download
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          3. Assignments ({completion.submittedCount}/{completion.totalAssignments})
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === 'quiz' ? 'active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          4. Online Quizzes
        </button>
        <button
          type="button"
          className={`filter-pill ${activeTab === 'completion' ? 'active' : ''}`}
          onClick={() => setActiveTab('completion')}
        >
          5. Course Completion Tracking
        </button>
      </div>

      {/* TAB 1: WATCH COURSE VIDEOS */}
      {activeTab === 'videos' && (
        <div className="course-player-layout">
          <div className="lecture-player-card">
            <div className="lecture-stage">
              {isLectureLocked ? (
                <div className="lecture-locked-overlay">
                  <div className="lecture-lock-badge">
                    <LockIcon size={22} />
                  </div>
                  <h3>Enroll to Unlock All Course Videos</h3>
                  <p>
                    Enroll in <strong>{course.title}</strong> (${course.price}) to stream every
                    lecture and earn full completion credit.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => toggleCourseEnrollment(course.id)}
                  >
                    Enroll in Course (${course.price})
                  </button>
                </div>
              ) : (
                <>
                  <div className="lecture-stage-top">
                    <span className="badge badge-sky">
                      <VideoIcon size={13} />
                      {isPlaying ? 'Playing Video Lecture' : 'Course Video Ready'}
                      <span className={`eq-bars ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    </span>
                    <span className="lecture-duration-chip">{activeLecture?.duration}</span>
                  </div>

                  <div className="lecture-stage-body">
                    <div className="lecture-stage-course">{course.title}</div>
                    <h3>{activeLecture?.title}</h3>
                    <p>{activeLecture?.summary}</p>
                    <ul className="lecture-keypoints">
                      {(activeLecture?.keyPoints || []).map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="lecture-controls">
                    <button
                      type="button"
                      className={`player-play-btn ${isPlaying ? 'active' : ''}`}
                      onClick={() => setIsPlaying((p) => !p)}
                      aria-label={isPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={videoProgress}
                      onChange={(e) => setVideoProgress(Number(e.target.value))}
                      className="player-scrubber"
                      aria-label="Video progress"
                    />
                    <span className="player-pct">{videoProgress}%</span>
                    <button
                      type="button"
                      className="player-speed-btn"
                      onClick={() =>
                        setSpeed((s) => (s === '1x' ? '1.25x' : s === '1.25x' ? '1.5x' : '1x'))
                      }
                    >
                      {speed}
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="lecture-player-footer">
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Instructor: <strong>{course.instructor}</strong>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${isLectureWatched ? 'btn-success-soft' : 'btn-soft'}`}
                disabled={isLectureLocked || !activeLecture}
                onClick={() => toggleLectureWatched(course.id, activeLecture.id)}
              >
                <CheckIcon />
                {isLectureWatched ? 'Video Watched ✓' : 'Mark Video Watched'}
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <h3 className="card-title">Course Video Playlist</h3>
                <p className="card-subtitle">Select any video lecture to watch</p>
              </div>
            </div>

            <div className="lecture-playlist">
              {(course.lectures || []).map((lec, idx) => {
                const isCurrent = lec.id === activeLecture?.id;
                const isDone = watchedIds.includes(lec.id);
                const locked = course.pricingType === 'Paid' && !completion.isEnrolled && idx > 0;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    className={`playlist-item ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => setActiveLectureId(lec.id)}
                  >
                    <div className="playlist-icon">
                      {locked ? (
                        <LockIcon size={14} />
                      ) : isDone ? (
                        <CheckIcon size={13} />
                      ) : (
                        <PlayIcon size={12} />
                      )}
                    </div>
                    <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                      <div className="playlist-title">{lec.title}</div>
                      <div className="playlist-meta">{lec.duration}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NOTES & PDF DOWNLOAD */}
      {activeTab === 'notes' && (
        <div className="dashboard-grid">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">My Course Notes &amp; Study Notebook</h3>
                <p className="card-subtitle">
                  Write your personal takeaways below — they are included automatically when you download the PDF!
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => downloadCoursePdf(course)}
              >
                <DownloadIcon size={15} />
                Download Notes PDF
              </button>
            </div>

            <div className="form-field" style={{ marginBottom: 14 }}>
              <label className="form-label" htmlFor="lms-notes-box">
                Personal Notes for {course.title}
              </label>
              <textarea
                id="lms-notes-box"
                className="form-textarea"
                style={{ minHeight: 170 }}
                placeholder="Write key formulas, architecture notes, questions, or code reminders here..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => saveCourseNote(course.id, noteDraft)}
              >
                Save Study Notes
              </button>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {completion.pdfDownloaded
                  ? 'PDF packet downloaded for this course ✓'
                  : 'Click "Download Notes PDF" to export a printable .pdf study packet.'}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 18 }}>
            <div className="card">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="card-title">Downloadable PDF &amp; Study Files</h3>
                  <p className="card-subtitle">Offline revision packets for this course</p>
                </div>
              </div>

              <div className="materials-grid">
                <div className="material-card" style={{ borderColor: '#a5b4fc', background: '#f5f7ff' }}>
                  <div className="material-icon">
                    <FileTextIcon size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                      Complete Course Notes Packet (PDF)
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Includes outcomes, lecture notes &amp; your saved personal notes (.pdf)
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => downloadCoursePdf(course)}
                  >
                    <DownloadIcon size={15} />
                    PDF
                  </button>
                </div>

                {(course.materials || []).map((mat) => (
                  <div key={mat.id} className="material-card">
                    <div className="material-icon">
                      <FileTextIcon size={20} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{mat.title}</div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                        {mat.format} • {mat.size}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => downloadStudyMaterial(course.title, mat)}
                    >
                      <DownloadIcon size={15} />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div style={{ display: 'grid', gap: 16 }}>
          {(course.assignments || []).map((assign) => {
            const submission = (currentStudent.submittedAssignments || {})[assign.id];
            const draft = assignmentDrafts[assign.id] || '';
            return (
              <div key={assign.id} className="card">
                <div className="card-header" style={{ marginBottom: 10 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h3 className="card-title">{assign.title}</h3>
                      <span className="badge badge-indigo">{assign.dueLabel}</span>
                      <span className="badge badge-sky">{assign.points} pts</span>
                    </div>
                    <p className="card-subtitle">{assign.instructions}</p>
                  </div>
                  <span
                    className={`badge ${submission ? 'badge-emerald' : 'badge-amber'}`}
                  >
                    {submission ? 'Submitted ✓' : 'Pending'}
                  </span>
                </div>

                {submission ? (
                  <div className="ai-feedback-box" style={{ background: '#f0fdf4', borderColor: '#bbf7d0' }}>
                    <div style={{ fontWeight: 700, color: '#047857', marginBottom: 4 }}>
                      {submission.status} • {submission.submittedAt}
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                      {submission.submissionText}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: 10 }}>
                    <textarea
                      className="form-textarea"
                      placeholder="Paste your GitHub URL, architecture summary, or assignment solution..."
                      value={draft}
                      onChange={(e) =>
                        setAssignmentDrafts((prev) => ({
                          ...prev,
                          [assign.id]: e.target.value,
                        }))
                      }
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!draft.trim()}
                        onClick={() => handleAssignmentSubmit(assign.id)}
                      >
                        Submit Assignment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: ONLINE QUIZZES */}
      {activeTab === 'quiz' && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Online Course Quiz — {course.title}</h3>
              <p className="card-subtitle">
                Score 60% or higher to pass this course’s online quiz milestone.
                {completion.quizResult &&
                  ` Last saved score: ${completion.quizResult.scorePercent}% (${
                    completion.quizPassed ? 'Passed' : 'Retry recommended'
                  }).`}
              </p>
            </div>
            {quizSubmittedReport && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmittedReport(null);
                }}
              >
                <RefreshIcon />
                Retake Quiz
              </button>
            )}
          </div>

          {quizSubmittedReport ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div
                className="ai-feedback-box"
                style={{
                  background: quizSubmittedReport.passed ? '#f0fdf4' : '#fffbeb',
                  borderColor: quizSubmittedReport.passed ? '#bbf7d0' : '#fde68a',
                }}
              >
                <strong>
                  Score: {quizSubmittedReport.scorePercent}% ({quizSubmittedReport.correctCount}/
                  {quizSubmittedReport.totalCount} correct) —{' '}
                  {quizSubmittedReport.passed ? 'Quiz Passed!' : 'Keep Practicing — 60% Needed'}
                </strong>
              </div>

              {quizSubmittedReport.breakdown.map((q, idx) => (
                <div
                  key={q.id}
                  className={`quiz-review-item ${q.isCorrect ? 'correct' : 'wrong'}`}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: 6 }}>
                    Q{idx + 1}. {q.question}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                    Your answer: <strong>{q.options[q.picked]}</strong>
                    {!q.isCorrect && (
                      <>
                        {' '}
                        • Correct: <strong style={{ color: '#047857' }}>{q.options[q.correctIndex]}</strong>
                      </>
                    )}
                  </div>
                  <div className="quiz-explanation">{q.explanation}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 18 }}>
              {(course.onlineQuiz || []).map((q, qIdx) => (
                <div
                  key={q.id}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    border: '1px solid var(--border-color)',
                    background: '#fafcff',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 12 }}>
                    Q{qIdx + 1}. {q.question}
                  </div>
                  <div className="quiz-options-list" style={{ marginBottom: 0 }}>
                    {q.options.map((opt, optIdx) => {
                      const selected = quizAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          className={`quiz-option-btn ${selected ? 'selected' : ''}`}
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                        >
                          <span className="quiz-option-letter">
                            {['A', 'B', 'C', 'D'][optIdx]}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={
                    !(course.onlineQuiz || []).every((q) => quizAnswers[q.id] !== undefined)
                  }
                  onClick={handleOnlineQuizSubmit}
                >
                  <CheckCircleIcon size={16} />
                  Submit Online Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: COURSE COMPLETION TRACKING */}
      {activeTab === 'completion' && (
        <div style={{ display: 'grid', gap: 18 }}>
          {completion.overallPercent === 100 && (
            <div className="lms-certificate-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="stat-icon emerald" style={{ width: 52, height: 52 }}>
                  <TrophyIcon size={24} />
                </div>
                <div>
                  <div className="badge badge-emerald" style={{ marginBottom: 6 }}>
                    <SparklesIcon size={12} />
                    Course Completed 100%
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                    Certificate Ready for {currentStudent.fullName}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    You completed enrollment, all video lectures, notes &amp; PDF download,
                    assignments, and the online quiz for {course.title}.
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    generateCourseCertificate(course);
                    if (onOpenCertificates) onOpenCertificates();
                  }}
                >
                  Generate &amp; Download Certificate →
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => downloadCoursePdf(course)}
                >
                  <DownloadIcon size={15} />
                  Study PDF
                </button>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Course Completion Tracking Checklist</h3>
                <p className="card-subtitle">
                  Complete all 5 Learning Management requirements to reach 100% completion.
                </p>
              </div>
              <span className="badge badge-indigo">{completion.overallPercent}% Total</span>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              {milestoneItems.map((item) => (
                <div
                  key={item.id}
                  className={`module-item ${item.done ? 'completed' : ''}`}
                  onClick={() => setActiveTab(item.tab)}
                >
                  <div className="module-item-left">
                    <span className="module-checkbox">{item.done && <CheckIcon />}</span>
                    <div>
                      <div className="module-title" style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        Status: {item.meta}
                      </div>
                    </div>
                  </div>
                  <span className="btn btn-soft btn-sm">Open →</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
