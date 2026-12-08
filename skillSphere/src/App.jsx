import { useEffect, useState } from 'react';
import { SkillSphereProvider, useSkillSphere } from './context/SkillSphereContext';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import SkillsPage from './pages/SkillsPage';
import CoursesPage from './pages/CoursesPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import AIAssistantPage from './pages/AIAssistantPage';
import AIAssessmentPage from './pages/AIAssessmentPage';
import LearningManagementPage from './pages/LearningManagementPage';
import CertificatesPage from './pages/CertificatesPage';
import RecommendationsPage from './pages/RecommendationsPage';
import {
  AwardIcon,
  BotIcon,
  BrainIcon,
  ChartTrendIcon,
  CheckCircleIcon,
  CompassIcon,
  DashboardIcon,
  FlameIcon,
  GraduationCapIcon,
  LayersIcon,
  LogoutIcon,
  MenuIcon,
  SparklesIcon,
  SphereLogoIcon,
  UserIcon,
} from './components/Icons';

const THEMES = [
  { id: 'indigo', label: 'Indigo', color: '#4f46e5' },
  { id: 'ocean', label: 'Ocean', color: '#0284c7' },
  { id: 'sunset', label: 'Sunset', color: '#7c3aed' },
  { id: 'midnight', label: 'Midnight', color: '#0f172a' },
];

const PAGE_META = {
  dashboard: {
    label: 'My Learning Dashboard',
    subtitle: 'Your daily command center for active skill tracks, study goals, and recent milestones.',
  },
  skills: {
    label: 'Skills Selection',
    subtitle: 'Discover high-impact technical and career tracks tailored to your learning journey.',
  },
  courses: {
    label: 'Course Management',
    subtitle: 'Browse free and paid courses by category, inspect details, stream video lectures, and download study material.',
  },
  lms: {
    label: 'Learning Management',
    subtitle: 'Enroll in courses, watch course videos, save notes & download PDFs, submit assignments, pass online quizzes, and track 100% completion.',
  },
  progress: {
    label: 'Learning Progress',
    subtitle: 'Track module completion, log focused study sessions, and unlock achievement badges.',
  },
  certificates: {
    label: 'Certificates & Verification',
    subtitle: 'Generate course completion certificates, download printable PDFs, and verify Certificate Verification IDs.',
  },
  'ai-assistant': {
    label: 'AI Learning Assistant',
    subtitle: 'Get personalized study roadmaps, concept breakdowns, and smart course coaching.',
  },
  'ai-assessment': {
    label: 'AI Skills Assessment',
    subtitle: 'Verify your technical knowledge through interactive quizzes with instant AI explanations.',
  },
  recommendations: {
    label: 'Personalized Course Recommendations',
    subtitle: 'Smartly ranked courses matched to your career role, selected skills, and assessment insights.',
  },
  profile: {
    label: 'Student Profile',
    subtitle: 'Manage your academic identity, weekly study targets, and personal learning story.',
  },
};

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function SkillSphereAppShell() {
  const { currentStudent, derivedStats, toastMessage, logoutStudent } = useSkillSphere();
  const [activePage, setActivePage] = useState('dashboard');
  const [lmsCourseId, setLmsCourseId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('skillsphere_theme_v1') || 'indigo');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('skillsphere_theme_v1', theme);
  }, [theme]);

  if (!currentStudent) {
    return (
      <>
        <AuthPage />
        {toastMessage && (
          <div className="toast">
            <CheckCircleIcon size={17} />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  const navigateTo = (page, courseId = null) => {
    if (courseId) setLmsCourseId(courseId);
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'My Learning',
      icon: <DashboardIcon />,
    },
    {
      id: 'skills',
      label: 'Skills Selection',
      icon: <CompassIcon />,
      badge: derivedStats.selectedSkills.length,
    },
    {
      id: 'courses',
      label: 'Course Management',
      icon: <GraduationCapIcon />,
      badge: derivedStats.enrolledCourses.length,
    },
    {
      id: 'lms',
      label: 'Learning Management',
      icon: <LayersIcon />,
      badge: 'LMS',
    },
    {
      id: 'progress',
      label: 'Learning Progress',
      icon: <ChartTrendIcon />,
      badge: `${derivedStats.overallProgressPercent}%`,
    },
    {
      id: 'certificates',
      label: 'Certificates',
      icon: <AwardIcon />,
      badge: (currentStudent.certificates || []).length,
    },
    {
      id: 'profile',
      label: 'Student Profile',
      icon: <UserIcon />,
    },
  ];

  const aiNavItems = [
    {
      id: 'recommendations',
      label: 'Recommended For You',
      icon: <SparklesIcon />,
      badge: 'Match',
    },
    {
      id: 'ai-assistant',
      label: 'AI Learning Assistant',
      icon: <BotIcon />,
      badge: 'AI',
    },
    {
      id: 'ai-assessment',
      label: 'AI Skills Assessment',
      icon: <BrainIcon />,
      badge: (currentStudent.assessmentResults || []).length,
    },
  ];

  const pageMeta = PAGE_META[activePage] || PAGE_META.dashboard;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-logo">
            <SphereLogoIcon size={22} />
          </div>
          <div>
            <div className="brand-name">SkillSphere</div>
            <div className="brand-tagline">Learn • Track • Grow</div>
          </div>
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => navigateTo(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}

          <div className="nav-section-label" style={{ marginTop: 14 }}>
            AI Intelligence
          </div>
          {aiNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => navigateTo(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-quote">
            <strong>Daily Focus Line</strong>
            Consistency beats intensity — one completed module today builds tomorrow&apos;s confidence.
          </div>

          <div className="student-chip">
            <div className="avatar-circle">{getInitials(currentStudent.fullName)}</div>
            <div className="student-chip-info">
              <div className="student-chip-name">{currentStudent.fullName}</div>
              <div className="student-chip-role">{currentStudent.targetRole}</div>
            </div>
            <button
              type="button"
              className="logout-icon-btn"
              title="Sign out"
              aria-label="Sign out"
              onClick={logoutStudent}
            >
              <LogoutIcon size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="mobile-nav-toggle"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuIcon />
            </button>
            <div className="topbar-title-group">
              <h1>{pageMeta.label}</h1>
              <p className="topbar-subtitle">{pageMeta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="theme-switcher" role="group" aria-label="Select SkillSphere theme">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-dot-btn ${theme === t.id ? 'active' : ''}`}
                  onClick={() => setTheme(t.id)}
                  title={`Switch to ${t.label} theme`}
                >
                  <span className="theme-swatch" style={{ background: t.color }} />
                  <span className="theme-name">{t.label}</span>
                </button>
              ))}
            </div>
            <div className="streak-pill" title="Active daily learning streak">
              <FlameIcon />
              <span>{currentStudent.streakDays}-Day Streak</span>
            </div>
          </div>
        </header>

        <main className="page-content">
          <div key={activePage} className="page-transition">
            {activePage === 'dashboard' && <DashboardPage onNavigate={navigateTo} />}
            {activePage === 'skills' && <SkillsPage />}
            {activePage === 'courses' && (
              <CoursesPage onOpenLms={(courseId) => navigateTo('lms', courseId)} />
            )}
            {activePage === 'lms' && (
              <LearningManagementPage
                initialCourseId={lmsCourseId}
                onOpenCertificates={() => navigateTo('certificates')}
              />
            )}
            {activePage === 'progress' && <ProgressPage onNavigate={navigateTo} />}
            {activePage === 'certificates' && (
              <CertificatesPage onOpenLms={(courseId) => navigateTo('lms', courseId)} />
            )}
            {activePage === 'recommendations' && (
              <RecommendationsPage
                onOpenLms={(courseId) => navigateTo('lms', courseId)}
                onNavigate={navigateTo}
              />
            )}
            {activePage === 'ai-assistant' && <AIAssistantPage onNavigate={navigateTo} />}
            {activePage === 'ai-assessment' && <AIAssessmentPage onNavigate={navigateTo} />}
            {activePage === 'profile' && <ProfilePage onNavigate={navigateTo} />}
          </div>
        </main>
      </div>

      {toastMessage && (
        <div className="toast">
          <CheckCircleIcon size={17} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SkillSphereProvider>
      <SkillSphereAppShell />
    </SkillSphereProvider>
  );
}
