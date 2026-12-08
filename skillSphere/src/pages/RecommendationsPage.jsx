import { useMemo, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { COURSE_CATEGORIES } from '../data/coursesCatalog';
import { getPersonalizedRecommendations } from '../utils/recommendationEngine';
import {
  CheckCircleIcon,
  ClockIcon,
  SparklesIcon,
  StarIcon,
  VideoIcon,
} from '../components/Icons';

export default function RecommendationsPage({ onOpenLms, onNavigate }) {
  const {
    currentStudent,
    allCourses,
    derivedStats,
    toggleCourseEnrollment,
    getCourseCompletion,
  } = useSkillSphere();

  const [focusCategory, setFocusCategory] = useState('All');
  const [pricingPreference, setPricingPreference] = useState('All');

  const recommendations = useMemo(
    () =>
      getPersonalizedRecommendations({
        student: currentStudent,
        allCourses,
        getCourseCompletion,
        limit: 6,
        focusCategory,
        pricingPreference,
      }),
    [currentStudent, allCourses, getCourseCompletion, focusCategory, pricingPreference]
  );

  const topPick = recommendations[0] || null;
  const remainingPicks = recommendations.slice(1);

  return (
    <div>
      {/* #1 Top Pick Spotlight Hero */}
      {topPick && (
        <div className="rec-spotlight-hero">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="rec-spotlight-badge">
              <SparklesIcon size={13} />
              #1 Personalized Pick • {topPick.matchPercent}% Match
            </div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 8, color: '#fff' }}>
              {topPick.course.title}
            </h2>
            <p style={{ color: '#e2e8f0', fontSize: '0.95rem', marginBottom: 14, maxWidth: 580 }}>
              {topPick.course.tagline}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.83rem', color: '#cbd5e1', marginBottom: 18 }}>
              <span>Instructor: <strong style={{ color: '#fff' }}>{topPick.course.instructor}</strong></span>
              <span>•</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <StarIcon /> {topPick.course.rating}
              </span>
              <span>•</span>
              <span>{topPick.course.duration}</span>
              <span>•</span>
              <span>{topPick.course.pricingType === 'Free' ? 'Free Access' : `$${topPick.course.price}`}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className="btn btn-white"
                onClick={() =>
                  topPick.isEnrolled
                    ? onOpenLms(topPick.course.id)
                    : toggleCourseEnrollment(topPick.course.id)
                }
              >
                {topPick.isEnrolled
                  ? 'Open in Learning Management →'
                  : topPick.course.pricingType === 'Free'
                    ? 'Enroll in #1 Match (Free)'
                    : `Unlock #1 Match ($${topPick.course.price})`}
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => onOpenLms(topPick.course.id)}
              >
                Preview Course Syllabus
              </button>
            </div>
          </div>

          <div className="rec-spotlight-panel" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#bfdbfe' }}>
              Why SkillSphere Recommends This
            </div>
            {topPick.reasons.map((reason, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, fontSize: '0.86rem', color: '#f8fafc' }}>
                <CheckCircleIcon size={16} />
                <span>{reason}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.16)', paddingTop: 10, fontSize: '0.8rem', color: '#cbd5e1' }}>
              Profile Goal: <strong style={{ color: '#fff' }}>{currentStudent.targetRole}</strong> •{' '}
              {derivedStats.selectedSkills.length} Active Skill Tracks
            </div>
          </div>
        </div>
      )}

      {/* Interactive Focus & Pricing Tuner */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h3 className="card-title">Tune Your Recommendation Feed</h3>
            <p className="card-subtitle">
              Steer focus areas or pricing preferences to recalculate your personalized match scores in real time.
            </p>
          </div>
          <div className="pill-group">
            {['All', 'Free', 'Paid'].map((price) => (
              <button
                key={price}
                type="button"
                className={`filter-pill ${pricingPreference === price ? 'active' : ''}`}
                onClick={() => setPricingPreference(price)}
              >
                {price === 'All' ? 'All Pricing' : `${price} Only`}
              </button>
            ))}
          </div>
        </div>

        <div className="pill-group">
          {COURSE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${focusCategory === cat ? 'active' : ''}`}
              onClick={() => setFocusCategory(cat)}
            >
              {cat === 'All' ? 'Balanced Mix' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked Recommendations Grid */}
      {recommendations.length === 0 ? (
        <div className="empty-state">
          <h3>You’ve completed all matching courses!</h3>
          <p>Try resetting your pricing or focus filter, or explore your earned Certificates.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setFocusCategory('All');
              setPricingPreference('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="rec-grid">
          {(remainingPicks.length > 0 ? remainingPicks : recommendations).map((rec) => (
            <article key={rec.course.id} className="rec-card">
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

                <div className="rec-tag-label">
                  {rec.matchTag} • {rec.course.category}
                </div>
                <h4 className="rec-title">{rec.course.title}</h4>
                <p className="rec-reason">{rec.primaryReason}</p>

                <div className="rec-match-meter">
                  <div className="rec-match-bar">
                    <div
                      className="rec-match-fill"
                      style={{ width: `${rec.matchPercent}%` }}
                    />
                  </div>
                  <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    Fit
                  </span>
                </div>

                <div className="rec-reason-chips">
                  {rec.signalTags.map((tag) => (
                    <span key={tag} className="rec-reason-chip">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="skill-meta-row" style={{ marginTop: 12 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <VideoIcon size={13} /> {rec.course.lectures.length} videos
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <ClockIcon size={13} /> {rec.course.duration}
                  </span>
                </div>
              </div>

              <div className="rec-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${rec.isEnrolled ? 'btn-soft' : 'btn-primary'}`}
                  style={{ flex: 1 }}
                  onClick={() =>
                    rec.isEnrolled
                      ? onOpenLms(rec.course.id)
                      : toggleCourseEnrollment(rec.course.id)
                  }
                >
                  {rec.isEnrolled
                    ? 'Open in LMS'
                    : rec.course.pricingType === 'Free'
                      ? 'Enroll Free'
                      : `Unlock $${rec.course.price}`}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('courses')}
                >
                  Catalog
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
