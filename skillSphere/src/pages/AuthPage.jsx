import { useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import {
  CheckCircleIcon,
  CompassIcon,
  EyeIcon,
  SparklesIcon,
  SphereLogoIcon,
  TrophyIcon,
} from '../components/Icons';

export default function AuthPage() {
  const { loginStudent, registerStudent, loginDemoStudent } = useSkillSphere();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    institution: '',
    academicTrack: '',
    targetRole: '',
    password: '',
    confirmPassword: '',
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!loginForm.email.trim() || !loginForm.password) {
      setError('Please enter both your student email and password.');
      return;
    }

    const res = loginStudent(loginForm);
    if (!res.ok) {
      setError(res.error);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!regForm.fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!regForm.email.trim() || !regForm.email.includes('@')) {
      setError('Please enter a valid student email address.');
      return;
    }
    if (regForm.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Passwords do not match. Please double-check.');
      return;
    }

    const res = registerStudent(regForm);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-hero-brand">
          <div className="brand-logo">
            <SphereLogoIcon size={22} />
          </div>
          <div>
            <div className="brand-name">SkillSphere</div>
            <div className="brand-tagline">Student Skill &amp; Learning Hub</div>
          </div>
        </div>

        <div className="auth-hero-content">
          <div className="auth-eyebrow">
            <SparklesIcon size={14} />
            Built for ambitious students &amp; self-learners
          </div>
          <h1 className="auth-hero-title">
            Chart your curiosity. <span>Master skills</span> that shape your future.
          </h1>
          <p className="auth-hero-copy">
            SkillSphere brings your academic profile, curated skill paths, daily learning
            dashboard, and milestone tracking together in one focused workspace.
          </p>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <div className="auth-highlight-icon">
                <CompassIcon size={18} />
              </div>
              <div>
                <h4>Personalized Skill Selection</h4>
                <p>Pick career-ready tracks across Frontend, Backend, Data &amp; AI, and Design.</p>
              </div>
            </div>
            <div className="auth-highlight-item">
              <div className="auth-highlight-icon">
                <CheckCircleIcon size={18} />
              </div>
              <div>
                <h4>Actionable Learning Dashboard</h4>
                <p>Stay aligned with weekly study goals, next modules, and live streaks.</p>
              </div>
            </div>
            <div className="auth-highlight-item">
              <div className="auth-highlight-icon">
                <TrophyIcon size={18} />
              </div>
              <div>
                <h4>Visual Progress &amp; Badges</h4>
                <p>Check off modules as you learn and unlock achievement milestones.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-hero-footer">
          “Every expert was once a student who refused to stop learning one module at a time.”
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Student Login
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          <div className="auth-card-header">
            <h2>{mode === 'login' ? 'Welcome back, learner' : 'Start your SkillSphere journey'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to resume your active tracks and learning progress.'
                : 'Register your student profile to select skills and track every milestone.'}
            </p>
          </div>

          {error && <div className="form-error" style={{ marginBottom: 16 }}>{error}</div>}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="login-email">Student Email</label>
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  placeholder="you@university.edu"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="login-password">Password</label>
                <div className="input-with-action">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Enter your password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  />
                  <button
                    type="button"
                    className="input-action-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
              </div>

              <div className="form-field full" style={{ marginTop: 4 }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Sign In to My Learning
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Priya Nair"
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="reg-email">Student Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  placeholder="priya@college.edu"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-inst">University / College</label>
                <input
                  id="reg-inst"
                  type="text"
                  className="form-input"
                  placeholder="e.g., State University"
                  value={regForm.institution}
                  onChange={(e) => setRegForm({ ...regForm, institution: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-track">Academic Track</label>
                <input
                  id="reg-track"
                  type="text"
                  className="form-input"
                  placeholder="e.g., B.Sc CS • 2nd Year"
                  value={regForm.academicTrack}
                  onChange={(e) => setRegForm({ ...regForm, academicTrack: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="reg-role">Target Career Role</label>
                <input
                  id="reg-role"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Frontend Engineer or Data Analyst"
                  value={regForm.targetRole}
                  onChange={(e) => setRegForm({ ...regForm, targetRole: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-pass">Password</label>
                <input
                  id="reg-pass"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Min. 6 characters"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Re-enter password"
                  value={regForm.confirmPassword}
                  onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                />
              </div>

              <div className="form-field full" style={{ marginTop: 4 }}>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Register &amp; Open Dashboard
                </button>
              </div>
            </form>
          )}

          <div className="auth-divider">or explore immediately</div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={loginDemoStudent}
          >
            <SparklesIcon size={16} />
            Continue as Demo Student (Aarav Sharma)
          </button>
        </div>
      </section>
    </div>
  );
}
