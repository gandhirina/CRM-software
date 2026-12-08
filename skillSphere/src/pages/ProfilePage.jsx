import { useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { LogoutIcon, TrophyIcon } from '../components/Icons';

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function ProfilePage({ onNavigate }) {
  const { currentStudent, derivedStats, updateProfile, logoutStudent } = useSkillSphere();

  const [form, setForm] = useState({
    fullName: currentStudent.fullName,
    institution: currentStudent.institution,
    academicTrack: currentStudent.academicTrack,
    targetRole: currentStudent.targetRole,
    weeklyGoalHours: currentStudent.weeklyGoalHours,
    bio: currentStudent.bio,
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) return;
    updateProfile({
      fullName: form.fullName.trim(),
      institution: form.institution.trim(),
      academicTrack: form.academicTrack.trim(),
      targetRole: form.targetRole.trim(),
      weeklyGoalHours: Number(form.weeklyGoalHours) || 6,
      bio: form.bio.trim(),
    });
  };

  const unlockedBadges = derivedStats.achievements.filter((a) => a.unlocked);

  return (
    <div className="profile-layout">
      {/* Left Identity Summary */}
      <div style={{ display: 'grid', gap: 18 }}>
        <div className="card profile-summary-card">
          <div className="avatar-circle lg">{getInitials(currentStudent.fullName)}</div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{currentStudent.fullName}</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {currentStudent.email}
            </p>
          </div>

          <span className="badge badge-indigo">{currentStudent.targetRole}</span>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {currentStudent.bio}
          </p>

          <div className="profile-meta-list">
            <div className="profile-meta-row">
              <span>Institution</span>
              <span>{currentStudent.institution}</span>
            </div>
            <div className="profile-meta-row">
              <span>Academic Track</span>
              <span>{currentStudent.academicTrack}</span>
            </div>
            <div className="profile-meta-row">
              <span>Weekly Study Goal</span>
              <span>{currentStudent.weeklyGoalHours} hrs/week</span>
            </div>
            <div className="profile-meta-row">
              <span>Member Since</span>
              <span>{currentStudent.joinedAt}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="card-title">Selected Skills</h3>
              <p className="card-subtitle">Your active SkillSphere learning stack</p>
            </div>
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onNavigate('skills')}
            >
              Edit
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {derivedStats.selectedSkills.length === 0 ? (
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No skills selected yet.
              </span>
            ) : (
              derivedStats.selectedSkills.map((skill) => (
                <span key={skill.id} className="badge badge-sky">
                  {skill.title} ({skill.progressPercent}%)
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right Editable Form & Badges */}
      <div style={{ display: 'grid', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Student Profile &amp; Preferences</h2>
              <p className="card-subtitle">
                Keep your academic details and weekly learning target up to date.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-role">Target Career Role</label>
              <input
                id="prof-role"
                type="text"
                className="form-input"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-inst">University / Institution</label>
              <input
                id="prof-inst"
                type="text"
                className="form-input"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prof-track">Academic Track</label>
              <input
                id="prof-track"
                type="text"
                className="form-input"
                value={form.academicTrack}
                onChange={(e) => setForm({ ...form, academicTrack: e.target.value })}
              />
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="prof-goal">
                Weekly Learning Goal: <strong>{form.weeklyGoalHours} hours/week</strong>
              </label>
              <input
                id="prof-goal"
                type="range"
                min="2"
                max="25"
                step="1"
                value={form.weeklyGoalHours}
                onChange={(e) => setForm({ ...form, weeklyGoalHours: Number(e.target.value) })}
                style={{ width: '100%', accentColor: 'var(--brand-primary)' }}
              />
            </div>

            <div className="form-field full">
              <label className="form-label" htmlFor="prof-bio">Learning Bio &amp; Statement</label>
              <textarea
                id="prof-bio"
                className="form-textarea"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div
              className="form-field full"
              style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}
            >
              <button type="submit" className="btn btn-primary">
                Save Profile Changes
              </button>
              <button
                type="button"
                className="btn btn-danger-soft"
                onClick={logoutStudent}
              >
                <LogoutIcon size={16} />
                Sign Out
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Earned Achievements ({unlockedBadges.length})</h3>
              <p className="card-subtitle">Highlights from your SkillSphere learning record</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('progress')}
            >
              View All Badges
            </button>
          </div>

          {unlockedBadges.length === 0 ? (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Complete your first module or select a skill to unlock your first badge!
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {unlockedBadges.map((badge) => (
                <div
                  key={badge.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    borderRadius: 10,
                    background: 'var(--warning-soft)',
                    color: '#92400e',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                  }}
                >
                  <TrophyIcon size={15} />
                  {badge.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
