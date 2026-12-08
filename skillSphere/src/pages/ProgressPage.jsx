import { useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { CheckIcon, TrophyIcon } from '../components/Icons';

export default function ProgressPage({ onNavigate }) {
  const { currentStudent, derivedStats, toggleModuleCompletion, logStudySession } =
    useSkillSphere();

  const [sessionHours, setSessionHours] = useState('1.5');
  const [sessionNote, setSessionNote] = useState('');

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (derivedStats.overallProgressPercent / 100) * circumference;

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!sessionHours || Number(sessionHours) <= 0) return;
    logStudySession(sessionHours, sessionNote);
    setSessionNote('');
  };

  return (
    <div>
      {/* Top Overview Grid */}
      <div className="progress-overview-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Overall Learning Progress</h2>
              <p className="card-subtitle">
                Every checkmark turns theory into measurable competence.
              </p>
            </div>
          </div>

          <div className="mastery-summary">
            <div className="ring-wrapper">
              <svg width="132" height="132" viewBox="0 0 132 132">
                <defs>
                  <linearGradient id="skillRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="url(#skillRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 66 66)"
                  style={{ transition: 'stroke-dashoffset 0.45s ease' }}
                />
              </svg>
              <div className="ring-center">
                <div className="ring-percent">{derivedStats.overallProgressPercent}%</div>
                <div className="ring-label">Mastery</div>
              </div>
            </div>

            <div style={{ flex: 1, display: 'grid', gap: 10 }}>
              <div className="profile-meta-row">
                <span>Modules Completed</span>
                <span>
                  {derivedStats.completedInSelected} / {derivedStats.totalModulesInSelected}
                </span>
              </div>
              <div className="profile-meta-row">
                <span>Completed Skill Tracks</span>
                <span>
                  {derivedStats.completedSkillsCount} / {derivedStats.selectedSkills.length}
                </span>
              </div>
              <div className="profile-meta-row">
                <span>Total Hours Invested</span>
                <span>{currentStudent.hoursLogged} hrs</span>
              </div>
              <div className="profile-meta-row">
                <span>Active Study Streak</span>
                <span>{currentStudent.streakDays} days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Log Study Session */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Log Study Session</h2>
              <p className="card-subtitle">
                Record focused practice hours outside of module checklists.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogSubmit} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="study-hours">Hours Studied</label>
              <input
                id="study-hours"
                type="number"
                step="0.5"
                min="0.5"
                max="12"
                className="form-input"
                value={sessionHours}
                onChange={(e) => setSessionHours(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="study-note">Topic / Practice Note</label>
              <input
                id="study-note"
                type="text"
                className="form-input"
                placeholder="e.g., Built custom React hook"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
              />
            </div>

            <div className="form-field full">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Record Study Hours
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Interactive Module Checklists */}
      <div style={{ marginBottom: 26 }}>
        <div className="card-header" style={{ marginBottom: 14 }}>
          <div>
            <h2 className="card-title">Interactive Module Tracker</h2>
            <p className="card-subtitle">
              Click any module below to mark it complete and watch your progress update live.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('skills')}
          >
            Add More Skills
          </button>
        </div>

        {derivedStats.selectedSkills.length === 0 ? (
          <div className="empty-state">
            <h3>No tracks enrolled yet</h3>
            <p>Select at least one skill track to start checking off modules.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('skills')}
            >
              Go to Skills Selection
            </button>
          </div>
        ) : (
          <div className="module-tracker-list">
            {derivedStats.selectedSkills.map((skill) => (
              <div key={skill.id} className="module-skill-card">
                <div className="module-skill-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <h3 className="card-title">{skill.title}</h3>
                      <span className="badge badge-indigo">{skill.category}</span>
                    </div>
                    <p className="card-subtitle">{skill.outcome}</p>
                  </div>

                  <div style={{ minWidth: 150, textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 5 }}>
                      {skill.progressPercent}% ({skill.completedModules}/{skill.totalModules})
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${skill.progressPercent === 100 ? 'success' : ''}`}
                        style={{ width: `${skill.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="module-checklist">
                  {skill.modules.map((mod) => {
                    const isDone = currentStudent.completedModuleIds.includes(mod.id);
                    return (
                      <div
                        key={mod.id}
                        role="button"
                        tabIndex={0}
                        className={`module-item ${isDone ? 'completed' : ''}`}
                        onClick={() => toggleModuleCompletion(skill.id, mod.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleModuleCompletion(skill.id, mod.id);
                          }
                        }}
                      >
                        <div className="module-item-left">
                          <span className="module-checkbox">{isDone && <CheckIcon />}</span>
                          <span className="module-title">{mod.title}</span>
                        </div>
                        <span className="module-duration">{mod.duration}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Learning Milestones &amp; Badges</h2>
            <p className="card-subtitle">
              Celebrate steady effort — badges unlock automatically as you hit milestones.
            </p>
          </div>
        </div>

        <div className="badges-grid">
          {derivedStats.achievements.map((badge) => (
            <div
              key={badge.id}
              className={`achievement-card ${badge.unlocked ? '' : 'locked'}`}
            >
              <div className="achievement-icon">
                <TrophyIcon size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 2 }}>
                  {badge.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {badge.description}
                </div>
                <div style={{ marginTop: 6 }}>
                  <span
                    className={`badge ${badge.unlocked ? 'badge-emerald' : 'badge-slate'}`}
                  >
                    {badge.unlocked ? 'Unlocked' : 'In Progress'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
