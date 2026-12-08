import { useEffect, useMemo, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { COURSE_CATEGORIES } from '../data/coursesCatalog';
import { getPersonalizedRecommendations } from '../utils/recommendationEngine';
import {
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  DownloadIcon,
  FileTextIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  StarIcon,
  VideoIcon,
} from '../components/Icons';

function LecturePlayer({ course, lecture, isEnrolled, isWatched, onToggleWatched, onUnlock }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(18);
  const [speed, setSpeed] = useState('1x');

  useEffect(() => {
    setIsPlaying(false);
    setProgress(isWatched ? 100 : 12);
  }, [lecture?.id, isWatched]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const stepMs = speed === '1.5x' ? 220 : speed === '1.25x' ? 300 : 400;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return Math.min(100, prev + 2);
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [isPlaying, speed]);

  if (!lecture) return null;

  const isLocked =
    course.pricingType === 'Paid' &&
    !isEnrolled &&
    course.lectures[0]?.id !== lecture.id;

  return (
    <div className="lecture-player-card">
      <div className="lecture-stage">
        {isLocked ? (
          <div className="lecture-locked-overlay">
            <div className="lecture-lock-badge">
              <LockIcon size={22} />
            </div>
            <h3>Enroll to Unlock Full Video Lectures</h3>
            <p>
              Lecture 1 is open as a free preview. Unlock{' '}
              <strong>{course.title}</strong> (${course.price}) to stream all{' '}
              {course.lectures.length} lectures and track completion.
            </p>
            <button type="button" className="btn btn-primary" onClick={onUnlock}>
              Unlock Course (${course.price})
            </button>
          </div>
        ) : (
          <>
            <div className="lecture-stage-top">
              <span className="badge badge-sky">
                <VideoIcon size={13} />
                {isPlaying ? 'Streaming Lecture' : 'Video Lecture Ready'}
                <span className={`eq-bars ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </span>
              <span className="lecture-duration-chip">{lecture.duration}</span>
            </div>

            <div className="lecture-stage-body">
              <div className="lecture-stage-course">{course.title}</div>
              <h3>{lecture.title}</h3>
              <p>{lecture.summary}</p>
              <ul className="lecture-keypoints">
                {lecture.keyPoints.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="lecture-controls">
              <button
                type="button"
                className={`player-play-btn ${isPlaying ? 'active' : ''}`}
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause lecture' : 'Play lecture'}
              >
                {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="player-scrubber"
                aria-label="Lecture progress"
              />

              <span className="player-pct">{progress}%</span>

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
          className={`btn btn-sm ${isWatched ? 'btn-success-soft' : 'btn-soft'}`}
          disabled={isLocked}
          onClick={() => onToggleWatched(course.id, lecture.id)}
        >
          <CheckIcon />
          {isWatched ? 'Lecture Completed' : 'Mark Lecture Watched'}
        </button>
      </div>
    </div>
  );
}

export default function CoursesPage({ onOpenLms }) {
  const {
    currentStudent,
    allCourses,
    toggleCourseEnrollment,
    toggleLectureWatched,
    downloadStudyMaterial,
    createCustomCourse,
    deleteCustomCourse,
    getCourseCompletion,
  } = useSkillSphere();

  const personalizedPicks = useMemo(
    () =>
      getPersonalizedRecommendations({
        student: currentStudent,
        allCourses,
        getCourseCompletion,
        limit: 3,
      }),
    [currentStudent, allCourses, getCourseCompletion]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [pricingFilter, setPricingFilter] = useState('All'); // 'All' | 'Free' | 'Paid'
  const [enrolledOnly, setEnrolledOnly] = useState(false);

  const [activeCourseId, setActiveCourseId] = useState(null);
  const [activeLectureId, setActiveLectureId] = useState(null);
  const [detailTab, setDetailTab] = useState('lectures'); // 'lectures' | 'materials' | 'overview'

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourseForm, setNewCourseForm] = useState({
    title: '',
    category: 'Web Development',
    level: 'Beginner',
    pricingType: 'Free',
    price: '29',
    instructor: '',
    tagline: '',
    description: '',
    lectureTitle: '',
    lectureDuration: '18:00',
    materialTitle: '',
  });
  const [createError, setCreateError] = useState('');

  const enrolledIds = currentStudent.enrolledCourseIds || [];
  const watchedIds = currentStudent.watchedLectureIds || [];
  const downloadedIds = currentStudent.downloadedMaterialIds || [];

  const activeCourse = useMemo(
    () => allCourses.find((c) => c.id === activeCourseId) || null,
    [allCourses, activeCourseId]
  );

  const openCourseDetails = (course) => {
    setActiveCourseId(course.id);
    setActiveLectureId(course.lectures[0]?.id || null);
    setDetailTab('lectures');
  };

  const filteredCourses = useMemo(() => {
    return allCourses.filter((course) => {
      const matchesCategory =
        selectedCategory === 'All' || course.category === selectedCategory;
      const matchesPricing =
        pricingFilter === 'All' || course.pricingType === pricingFilter;
      const matchesEnrolled =
        !enrolledOnly || enrolledIds.includes(course.id);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.tagline.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      return matchesCategory && matchesPricing && matchesEnrolled && matchesSearch;
    });
  }, [allCourses, selectedCategory, pricingFilter, enrolledOnly, enrolledIds, searchQuery]);

  const freeCoursesCount = allCourses.filter((c) => c.pricingType === 'Free').length;
  const paidCoursesCount = allCourses.filter((c) => c.pricingType === 'Paid').length;

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setCreateError('');
    if (!newCourseForm.title.trim()) {
      setCreateError('Please enter a course title.');
      return;
    }
    if (!newCourseForm.tagline.trim()) {
      setCreateError('Please provide a short suitable tagline for this course.');
      return;
    }
    const created = createCustomCourse(newCourseForm);
    setShowCreateModal(false);
    setNewCourseForm({
      title: '',
      category: 'Web Development',
      level: 'Beginner',
      pricingType: 'Free',
      price: '29',
      instructor: '',
      tagline: '',
      description: '',
      lectureTitle: '',
      lectureDuration: '18:00',
      materialTitle: '',
    });
    openCourseDetails(created);
  };

  // ===== COURSE DETAILS VIEW =====
  if (activeCourse) {
    const isEnrolled = enrolledIds.includes(activeCourse.id);
    const activeLecture =
      activeCourse.lectures.find((l) => l.id === activeLectureId) ||
      activeCourse.lectures[0];
    const watchedInCourse = activeCourse.lectures.filter((l) =>
      watchedIds.includes(l.id)
    ).length;

    return (
      <div>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setActiveCourseId(null)}
          >
            ← Back to Browse All Courses
          </button>

          {activeCourse.isCustom && (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => {
                deleteCustomCourse(activeCourse.id);
                setActiveCourseId(null);
              }}
            >
              Delete Custom Course
            </button>
          )}
        </div>

        <div className="course-detail-hero">
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <span className="badge badge-indigo">{activeCourse.category}</span>
              <span
                className={`badge ${
                  activeCourse.pricingType === 'Free' ? 'badge-emerald' : 'badge-amber'
                }`}
              >
                {activeCourse.pricingType === 'Free'
                  ? 'Free Course'
                  : `Paid • $${activeCourse.price}`}
              </span>
              <span className="badge badge-slate">{activeCourse.level}</span>
            </div>

            <h2>{activeCourse.title}</h2>
            <p className="course-detail-tagline">{activeCourse.tagline}</p>

            <div className="course-detail-meta">
              <span>Instructor: <strong>{activeCourse.instructor}</strong></span>
              <span>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <StarIcon /> {activeCourse.rating}
              </span>
              <span>•</span>
              <span>{activeCourse.duration}</span>
              <span>•</span>
              <span>{activeCourse.lectures.length} video lectures</span>
              <span>•</span>
              <span>{activeCourse.materials.length} downloadable resources</span>
            </div>
          </div>

          <div className="course-detail-cta">
            <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.82)', marginBottom: 8 }}>
              {isEnrolled
                ? `${watchedInCourse}/${activeCourse.lectures.length} lectures watched`
                : activeCourse.pricingType === 'Free'
                  ? 'Open access for all SkillSphere students'
                  : 'Includes all HD video lectures & study kits'}
            </div>
            <button
              type="button"
              className={`btn ${isEnrolled ? 'btn-glass' : 'btn-white'}`}
              style={{ width: '100%', marginBottom: 8 }}
              onClick={() => toggleCourseEnrollment(activeCourse.id)}
            >
              {isEnrolled
                ? 'Enrolled ✓ (Click to Leave)'
                : activeCourse.pricingType === 'Free'
                  ? 'Enroll in Free Course'
                  : `Enroll Now — $${activeCourse.price}`}
            </button>
            {onOpenLms && (
              <button
                type="button"
                className="btn btn-glass btn-sm"
                style={{ width: '100%' }}
                onClick={() => onOpenLms(activeCourse.id)}
              >
                Open in Learning Management →
              </button>
            )}
          </div>
        </div>

        {/* Course Details Navigation Tabs */}
        <div className="course-tabs-bar">
          <button
            type="button"
            className={`filter-pill ${detailTab === 'lectures' ? 'active' : ''}`}
            onClick={() => setDetailTab('lectures')}
          >
            Video Lectures ({activeCourse.lectures.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${detailTab === 'materials' ? 'active' : ''}`}
            onClick={() => setDetailTab('materials')}
          >
            Study Materials ({activeCourse.materials.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${detailTab === 'overview' ? 'active' : ''}`}
            onClick={() => setDetailTab('overview')}
          >
            Course Details &amp; Outcomes
          </button>
        </div>

        {detailTab === 'lectures' && (
          <div className="course-player-layout">
            <LecturePlayer
              course={activeCourse}
              lecture={activeLecture}
              isEnrolled={isEnrolled}
              isWatched={watchedIds.includes(activeLecture?.id)}
              onToggleWatched={toggleLectureWatched}
              onUnlock={() => toggleCourseEnrollment(activeCourse.id)}
            />

            <div className="card">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="card-title">Video Lectures Playlist</h3>
                  <p className="card-subtitle">
                    Select any lecture to stream &amp; mark progress
                  </p>
                </div>
              </div>

              <div className="lecture-playlist">
                {activeCourse.lectures.map((lec, idx) => {
                  const isCurrent = lec.id === activeLecture?.id;
                  const isDone = watchedIds.includes(lec.id);
                  const isLocked =
                    activeCourse.pricingType === 'Paid' && !isEnrolled && idx > 0;
                  return (
                    <button
                      key={lec.id}
                      type="button"
                      className={`playlist-item ${isCurrent ? 'active' : ''} ${
                        isDone ? 'done' : ''
                      }`}
                      onClick={() => setActiveLectureId(lec.id)}
                    >
                      <div className="playlist-icon">
                        {isLocked ? (
                          <LockIcon size={14} />
                        ) : isDone ? (
                          <CheckIcon size={13} />
                        ) : (
                          <PlayIcon size={12} />
                        )}
                      </div>
                      <div style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                        <div className="playlist-title">{lec.title}</div>
                        <div className="playlist-meta">
                          {lec.duration}
                          {idx === 0 && activeCourse.pricingType === 'Paid' && !isEnrolled
                            ? ' • Free Preview'
                            : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {detailTab === 'materials' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Downloadable Study Material</h3>
                <p className="card-subtitle">
                  Download cheat sheets, study guides, and practice workbooks for offline revision.
                </p>
              </div>
            </div>

            <div className="materials-grid">
              {activeCourse.materials.map((mat) => {
                const alreadyDownloaded = downloadedIds.includes(mat.id);
                return (
                  <div key={mat.id} className="material-card">
                    <div className="material-icon">
                      <FileTextIcon size={20} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{mat.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {mat.format} • {mat.size}
                        {alreadyDownloaded && ' • Downloaded'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => downloadStudyMaterial(activeCourse.title, mat)}
                    >
                      <DownloadIcon size={15} />
                      Download
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {detailTab === 'overview' && (
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">About This Course</h3>
                <p className="card-subtitle">Full syllabus context and expected student outcomes</p>
              </div>
            </div>

            <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: 20 }}>
              {activeCourse.description}
            </p>

            <h4 style={{ fontSize: '0.95rem', marginBottom: 10 }}>What You Will Master</h4>
            <div style={{ display: 'grid', gap: 10 }}>
              {activeCourse.outcomes.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 10,
                    background: '#f8fafc',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.88rem',
                  }}
                >
                  <span className="badge badge-emerald">
                    <CheckIcon />
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===== BROWSE ALL COURSES VIEW =====
  return (
    <div>
      {/* Top Course Management Strip */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon indigo">
            <BookOpenIcon />
          </div>
          <div>
            <div className="stat-value">{allCourses.length}</div>
            <div className="stat-label">Total Catalog Courses</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <CheckIcon size={18} />
          </div>
          <div>
            <div className="stat-value">{enrolledIds.length}</div>
            <div className="stat-label">My Enrolled Courses</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <VideoIcon size={20} />
          </div>
          <div>
            <div className="stat-value">{watchedIds.length}</div>
            <div className="stat-label">Video Lectures Watched</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <ClockIcon size={20} />
          </div>
          <div>
            <div className="stat-value">
              {freeCoursesCount} Free / {paidCoursesCount} Paid
            </div>
            <div className="stat-label">Pricing Options</div>
          </div>
        </div>
      </div>

      {/* Personalized Recommendations Shelf */}
      {personalizedPicks.length > 0 && (
        <div className="card rec-shelf-card" style={{ marginBottom: 22 }}>
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <h2 className="card-title">Personalized Course Recommendations</h2>
                <span className="badge badge-indigo">
                  <SparklesIcon size={12} />
                  For {currentStudent.targetRole}
                </span>
              </div>
              <p className="card-subtitle">
                Ranked using your career goal, selected skills, and AI Skills Assessment results.
              </p>
            </div>
          </div>

          <div className="rec-grid">
            {personalizedPicks.map((rec) => (
              <div key={rec.course.id} className="rec-card">
                <div>
                  <div className="rec-card-top">
                    <span className="rec-match-pill">{rec.matchPercent}% Match</span>
                    <span
                      className={`badge ${
                        rec.course.pricingType === 'Free' ? 'badge-emerald' : 'badge-amber'
                      }`}
                    >
                      {rec.course.pricingType === 'Free' ? 'Free' : `$${rec.course.price}`}
                    </span>
                  </div>
                  <div className="rec-tag-label">{rec.matchTag} • {rec.course.category}</div>
                  <h4 className="rec-title">{rec.course.title}</h4>
                  <p className="rec-reason">{rec.primaryReason}</p>
                  <div className="rec-match-meter">
                    <div className="rec-match-bar">
                      <div className="rec-match-fill" style={{ width: `${rec.matchPercent}%` }} />
                    </div>
                  </div>
                  <div className="rec-reason-chips">
                    {rec.signalTags.map((tag) => (
                      <span key={tag} className="rec-reason-chip">{tag}</span>
                    ))}
                  </div>
                </div>

                <div className="rec-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openCourseDetails(rec.course)}
                  >
                    Course Details
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      rec.isEnrolled ? 'btn-success-soft' : 'btn-secondary'
                    }`}
                    onClick={() => toggleCourseEnrollment(rec.course.id)}
                  >
                    {rec.isEnrolled
                      ? 'Enrolled'
                      : rec.course.pricingType === 'Free'
                        ? 'Enroll Free'
                        : `Unlock $${rec.course.price}`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter & Management Bar */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="card-title">Browse All Courses</h2>
            <p className="card-subtitle">
              Filter by category, compare free &amp; paid tracks, watch video lectures, and download study kits.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowCreateModal(true)}
          >
            <PlusIcon size={15} />
            Add Course
          </button>
        </div>

        <div className="filter-bar" style={{ marginBottom: 14 }}>
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              className="form-input"
              placeholder="Search courses, instructors, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="pill-group">
            {['All', 'Free', 'Paid'].map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${pricingFilter === type ? 'active' : ''}`}
                onClick={() => setPricingFilter(type)}
              >
                {type === 'All' ? 'All Pricing' : `${type} Courses`}
              </button>
            ))}
            <button
              type="button"
              className={`filter-pill ${enrolledOnly ? 'active' : ''}`}
              onClick={() => setEnrolledOnly((v) => !v)}
            >
              Enrolled Only
            </button>
          </div>
        </div>

        <div className="pill-group">
          {COURSE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="empty-state">
          <h3>No courses match your current filters</h3>
          <p>Try resetting your category, pricing, or search filters to browse all courses.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setPricingFilter('All');
              setEnrolledOnly(false);
            }}
          >
            Show All Courses
          </button>
        </div>
      ) : (
        <div className="skills-grid">
          {filteredCourses.map((course) => {
            const isEnrolled = enrolledIds.includes(course.id);
            const watchedCount = course.lectures.filter((l) =>
              watchedIds.includes(l.id)
            ).length;

            return (
              <article
                key={course.id}
                data-category={course.category}
                className={`skill-catalog-card ${isEnrolled ? 'enrolled' : ''}`}
              >
                <div>
                  <div className="skill-card-head">
                    <span className="badge badge-indigo">{course.category}</span>
                    <span
                      className={`badge ${
                        course.pricingType === 'Free' ? 'badge-emerald' : 'badge-amber'
                      }`}
                    >
                      {course.pricingType === 'Free' ? 'Free' : `$${course.price}`}
                    </span>
                  </div>

                  <h3 className="skill-card-title">{course.title}</h3>
                  <p className="skill-card-line">{course.tagline}</p>

                  <div className="skill-meta-row" style={{ flexWrap: 'wrap', gap: 10 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#d97706', fontWeight: 700 }}>
                      <StarIcon /> {course.rating}
                    </span>
                    <span>•</span>
                    <span>{course.lectures.length} lectures</span>
                    <span>•</span>
                    <span>{course.materials.length} study files</span>
                    <span>•</span>
                    <span>{course.duration}</span>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
                    By <strong>{course.instructor}</strong> • {course.level}
                    {isEnrolled && (
                      <span style={{ color: '#047857', fontWeight: 600 }}>
                        {' '}
                        • {watchedCount}/{course.lectures.length} watched
                      </span>
                    )}
                  </div>
                </div>

                <div className="skill-card-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openCourseDetails(course)}
                  >
                    Course Details
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      isEnrolled ? 'btn-success-soft' : 'btn-secondary'
                    }`}
                    onClick={() => toggleCourseEnrollment(course.id)}
                  >
                    {isEnrolled
                      ? 'Enrolled'
                      : course.pricingType === 'Free'
                        ? 'Enroll Free'
                        : `Unlock $${course.price}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Custom Course Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Add New Course</h2>
                <p className="card-subtitle">
                  Publish a free or paid course with a video lecture and downloadable study guide.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
            </div>

            {createError && (
              <div className="form-error" style={{ marginBottom: 14 }}>
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="c-title">Course Title</label>
                <input
                  id="c-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g., TypeScript Essentials for React Developers"
                  value={newCourseForm.title}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, title: e.target.value })
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-cat">Category</label>
                <select
                  id="c-cat"
                  className="form-select"
                  value={newCourseForm.category}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, category: e.target.value })
                  }
                >
                  {COURSE_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-level">Level</label>
                <select
                  id="c-level"
                  className="form-select"
                  value={newCourseForm.level}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, level: e.target.value })
                  }
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-pricing">Pricing Type</label>
                <select
                  id="c-pricing"
                  className="form-select"
                  value={newCourseForm.pricingType}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, pricingType: e.target.value })
                  }
                >
                  <option value="Free">Free Course</option>
                  <option value="Paid">Paid Course</option>
                </select>
              </div>

              {newCourseForm.pricingType === 'Paid' ? (
                <div className="form-field">
                  <label className="form-label" htmlFor="c-price">Price ($ USD)</label>
                  <input
                    id="c-price"
                    type="number"
                    min="1"
                    className="form-input"
                    value={newCourseForm.price}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, price: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div className="form-field">
                  <label className="form-label" htmlFor="c-inst">Instructor Name</label>
                  <input
                    id="c-inst"
                    type="text"
                    className="form-input"
                    placeholder={currentStudent.fullName}
                    value={newCourseForm.instructor}
                    onChange={(e) =>
                      setNewCourseForm({ ...newCourseForm, instructor: e.target.value })
                    }
                  />
                </div>
              )}

              <div className="form-field full">
                <label className="form-label" htmlFor="c-tagline">Suitable Course Line / Tagline</label>
                <input
                  id="c-tagline"
                  type="text"
                  className="form-input"
                  placeholder="A crisp 1-line promise of what students will learn"
                  value={newCourseForm.tagline}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, tagline: e.target.value })
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-lec">First Video Lecture Title</label>
                <input
                  id="c-lec"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Getting Started & Type Safety"
                  value={newCourseForm.lectureTitle}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, lectureTitle: e.target.value })
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-mat">Study Material Title</label>
                <input
                  id="c-mat"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Course Cheat Sheet"
                  value={newCourseForm.materialTitle}
                  onChange={(e) =>
                    setNewCourseForm({ ...newCourseForm, materialTitle: e.target.value })
                  }
                />
              </div>

              <div className="form-field full" style={{ marginTop: 4 }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Publish Course to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
