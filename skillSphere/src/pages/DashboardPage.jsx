import { useMemo } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { MOTIVATIONAL_LINES } from '../data/skillsCatalog';
import { getPersonalizedRecommendations } from '../utils/recommendationEngine';
import {
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  CompassIcon,
  SparklesIcon,
  TrophyIcon,
} from '../components/Icons';

export default function DashboardPage({ onNavigate }) {
  const {
    currentStudent,
    allCourses,
    derivedStats,
    toggleModuleCompletion,
    toggleCourseEnrollment,
    getCourseCompletion,
  } = useSkillSphere();
  const firstName = currentStudent.fullName.split(' ')[0];

  const recommendedCourses = useMemo(
    () =>
      getPersonalizedRecommendations({
        student: currentStudent,
        allCourses,
        getCourseCompletion,
        limit: 3,
      }),
    [currentStudent, allCourses, getCourseCompletion]
  );

  const dailyQuote = useMemo(() => {
    const idx = (currentStudent.streakDays + currentStudent.selectedSkillIds.length) % MOTIVATIONAL_LINES.length;
    return MOTIVATIONAL_LINES[idx];
  }, [currentStudent.streakDays, currentStudent.selectedSkillIds.length]);

  const weeklyGoalPercent = Math.min(
    100,
    Math.round((currentStudent.hoursLogged / Math.max(1, currentStudent.weeklyGoalHours)) * 100)
  );

  const unlockedBadgesCount = derivedStats.achievements.filter((a) => a.unlocked).length;

  return (
    <div>
      {/* Hero Banner */}
      <div className="hero-banner">
        <div className="hero-banner-text">
          <div className="hero-mastery-chip">
            <span className="hero-pulse-dot" />
            <span>
              Overall Mastery: {derivedStats.overallProgressPercent}% • {derivedStats.enrolledCourses.length} Enrolled Course{derivedStats.enrolledCourses.length === 1 ? '' : 's'}
            </span>
          </div>
          <h2>Welcome back, {firstName}! Ready to keep your momentum going?</h2>
          <p>{dailyQuote}</p>
        </div>
        <div className="hero-banner-actions">
          <button
            type="button"
            className="btn btn-white"
            onClick={() => onNavigate('courses')}
          >
            Browse Courses
          </button>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => onNavigate('skills')}
          >
            <CompassIcon size={16} />
            Select Skills
          </button>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => onNavigate('ai-assistant')}
          >
            AI Assistant
          </button>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => onNavigate('ai-assessment')}
          >
            Skill Quiz
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon indigo">
            <BookOpenIcon />
          </div>
          <div>
            <div className="stat-value">{derivedStats.selectedSkills.length}</div>
            <div className="stat-label">Active Skill Tracks</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon emerald">
            <CheckCircleIcon size={20} />
          </div>
          <div>
            <div className="stat-value">
              {derivedStats.completedInSelected} / {derivedStats.totalModulesInSelected}
            </div>
            <div className="stat-label">Modules Completed</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <ClockIcon size={20} />
          </div>
          <div>
            <div className="stat-value">{currentStudent.hoursLogged}h</div>
            <div className="stat-label">Total Study Hours</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <TrophyIcon size={20} />
          </div>
          <div>
            <div className="stat-value">
              {unlockedBadgesCount} / {derivedStats.achievements.length}
            </div>
            <div className="stat-label">Badges Unlocked</div>
          </div>
        </div>
      </div>

      {/* Main 2-column Dashboard Grid */}
      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">My Learning Tracks</h3>
              <p className="card-subtitle">
                Pick up right where you left off — every completed module moves your mastery forward.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onNavigate('skills')}
            >
              + Manage Skills
            </button>
          </div>

          {derivedStats.selectedSkills.length === 0 ? (
            <div className="empty-state">
              <h3>No skill tracks selected yet</h3>
              <p>Explore the SkillSphere catalog and add tracks aligned with your goals.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('skills')}
              >
                Browse Skill Catalog
              </button>
            </div>
          ) : (
            <div className="learning-card-list">
              {derivedStats.selectedSkills.map((skill) => (
                <div key={skill.id} className="learning-skill-row">
                  <div className="learning-skill-top">
                    <div>
                      <div className="learning-skill-title">{skill.title}</div>
                      <div className="learning-skill-line">{skill.tagline}</div>
                    </div>
                    <span
                      className={`badge ${
                        skill.progressPercent === 100 ? 'badge-emerald' : 'badge-indigo'
                      }`}
                    >
                      {skill.progressPercent}% Complete
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${skill.progressPercent === 100 ? 'success' : ''}`}
                      style={{ width: `${skill.progressPercent}%` }}
                    />
                  </div>

                  <div className="learning-skill-meta">
                    <span>
                      {skill.completedModules} of {skill.totalModules} modules finished
                    </span>
                    {skill.nextModule ? (
                      <button
                        type="button"
                        className="btn btn-soft btn-sm"
                        onClick={() => toggleModuleCompletion(skill.id, skill.nextModule.id)}
                      >
                        Mark Next Done: {skill.nextModule.title}
                      </button>
                    ) : (
                      <span className="badge badge-emerald">Track Mastered!</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Weekly Goal + Recent Activity */}
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Weekly Study Goal</h3>
                <p className="card-subtitle">
                  Target: {currentStudent.weeklyGoalHours} hours per week
                </p>
              </div>
              <span className="badge badge-sky">{weeklyGoalPercent}%</span>
            </div>

            <div className="progress-track lg" style={{ marginBottom: 10 }}>
              <div
                className={`progress-fill ${weeklyGoalPercent === 100 ? 'success' : ''}`}
                style={{ width: `${weeklyGoalPercent}%` }}
              />
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              {weeklyGoalPercent >= 100
                ? 'Goal achieved! Your consistency is setting you apart.'
                : `${Math.max(0, Number((currentStudent.weeklyGoalHours - currentStudent.hoursLogged).toFixed(1)))} hours remaining to hit your target.`}
            </p>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%' }}
              onClick={() => onNavigate('progress')}
            >
              Log Study Hours &amp; Check Modules
            </button>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Recent Learning Activity</h3>
                <p className="card-subtitle">A live log of your study milestones</p>
              </div>
            </div>

            <div className="activity-list">
              {currentStudent.activities.slice(0, 5).map((item) => (
                <div key={item.id} className="activity-item">
                  <span className="activity-dot" />
                  <div>
                    <div className="activity-text">{item.text}</div>
                    <div className="activity-time">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Personalized Course Recommendations */}
      {recommendedCourses.length > 0 && (
        <div className="card" style={{ marginTop: 22 }}>
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <h3 className="card-title">Personalized Course Recommendations</h3>
                <span className="badge badge-indigo">
                  <SparklesIcon size={12} />
                  Matched to {currentStudent.targetRole}
                </span>
              </div>
              <p className="card-subtitle">
                Curated dynamically from your target role, selected skill tracks, and AI assessment scores.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onNavigate('courses')}
            >
              Browse All Courses →
            </button>
          </div>

          <div className="rec-grid">
            {recommendedCourses.map((rec) => (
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
                    className={`btn btn-sm ${rec.isEnrolled ? 'btn-soft' : 'btn-primary'}`}
                    style={{ flex: 1 }}
                    onClick={() =>
                      rec.isEnrolled
                        ? onNavigate('lms', rec.course.id)
                        : toggleCourseEnrollment(rec.course.id)
                    }
                  >
                    {rec.isEnrolled
                      ? 'Continue in LMS'
                      : rec.course.pricingType === 'Free'
                        ? 'Enroll Free'
                        : `Unlock $${rec.course.price}`}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate('lms', rec.course.id)}
                  >
                    Preview
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
