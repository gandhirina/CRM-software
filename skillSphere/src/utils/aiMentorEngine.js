import { getPersonalizedRecommendations } from './recommendationEngine';

export function buildInitialGreeting(student, derivedStats) {
  const firstName = student.fullName.split(' ')[0];
  const skillsCount = derivedStats.selectedSkills.length;
  const coursesCount = derivedStats.enrolledCourses.length;

  return {
    id: 'ai-welcome',
    role: 'assistant',
    timestamp: 'Ready',
    title: `Hi ${firstName}! I’m your SkillSphere AI Learning Assistant.`,
    text: `I’m synced with your profile (${student.targetRole}), ${skillsCount} active skill track${
      skillsCount === 1 ? '' : 's'
    }, and ${coursesCount} enrolled course${coursesCount === 1 ? '' : 's'}. Ask me to build a weekly study plan, explain a tricky concept, or recommend what to tackle next.`,
    bullets: [
      `Current Mastery: ${derivedStats.overallProgressPercent}% across selected skills`,
      `Weekly Target: ${student.weeklyGoalHours}h/week (${student.hoursLogged}h logged)`,
      'Tip: Try the AI Skills Assessment tab to verify your knowledge with a quick quiz!',
    ],
  };
}

export function generateAiAssistantReply(promptText, student, derivedStats, allCourses) {
  const q = promptText.toLowerCase();
  const firstName = student.fullName.split(' ')[0];
  const activeSkills = derivedStats.selectedSkills;
  const nextSkillWithModule = activeSkills.find((s) => s.nextModule);
  const unenrolledCourse = allCourses.find(
    (c) => !(student.enrolledCourseIds || []).includes(c.id)
  );

  // 1. Study Plan / Roadmap
  if (q.includes('plan') || q.includes('schedule') || q.includes('roadmap') || q.includes('week')) {
    const goal = Math.max(2, Number(student.weeklyGoalHours) || 6);
    const sessionMins = Math.round((goal * 60) / 4);
    const focusTrack = nextSkillWithModule
      ? `${nextSkillWithModule.title} (next: "${nextSkillWithModule.nextModule.title}")`
      : activeSkills[0]?.title || 'React & Modern UI Architecture';

    return {
      title: `Personalized ${goal}-Hour Weekly Study Plan for ${firstName}`,
      text: `Structured around your ${student.targetRole} goal with 4 focused blocks of ~${sessionMins} minutes so you build steady momentum without burnout:`,
      bullets: [
        `Mon/Tue — Core Concept Sprint: Focus on ${focusTrack}. Watch 1 video lecture and take concise bullet notes.`,
        `Wed/Thu — Hands-On Practice: Implement one mini exercise from your downloadable study workbook and check off a module.`,
        `Fri — Recall & AI Quiz: Take a 5-question AI Skills Assessment to spot weak areas early.`,
        `Weekend — Review & Log Hours: Spend 30 mins reviewing cheat sheets and log your session in Learning Progress.`,
      ],
      action: { label: 'Open Learning Progress', page: 'progress' },
    };
  }

  // 2. Progress / Summary / Feedback
  if (q.includes('progress') || q.includes('summary') || q.includes('how am i') || q.includes('status')) {
    const remaining = Math.max(0, Number((student.weeklyGoalHours - student.hoursLogged).toFixed(1)));
    return {
      title: 'Your Live Learning Snapshot',
      text: `You’re maintaining a ${student.streakDays}-day learning streak with ${derivedStats.overallProgressPercent}% overall mastery across ${activeSkills.length} selected skill tracks.`,
      bullets: [
        `Modules finished: ${derivedStats.completedInSelected} of ${derivedStats.totalModulesInSelected}`,
        `Video lectures watched: ${derivedStats.watchedLecturesCount} across ${derivedStats.enrolledCourses.length} enrolled course(s)`,
        remaining > 0
          ? `Weekly Goal: ${remaining}h left to reach your ${student.weeklyGoalHours}h target.`
          : `Weekly Goal: You already hit your ${student.weeklyGoalHours}h weekly target!`,
        nextSkillWithModule
          ? `Highest-leverage next step: Complete "${nextSkillWithModule.nextModule.title}" in ${nextSkillWithModule.title}.`
          : 'Great momentum — try verifying your mastery in the AI Skills Assessment!',
      ],
      action: { label: 'Take AI Skills Assessment', page: 'ai-assessment' },
    };
  }

  // 3. Recommendations / Next course or skill
  if (q.includes('recommend') || q.includes('next') || q.includes('course') || q.includes('suggest')) {
    const picks = getPersonalizedRecommendations({
      student,
      allCourses,
      limit: 3,
    });
    return {
      title: `Personalized Course Recommendations for ${student.targetRole}`,
      text: 'Ranked dynamically using your career role, active skill tracks, and AI Skills Assessment results:',
      bullets: [
        ...picks.map(
          (p) =>
            `${p.matchPercent}% Match — "${p.course.title}" (${
              p.course.pricingType === 'Free' ? 'Free' : `$${p.course.price}`
            }): ${p.primaryReason}.`
        ),
        nextSkillWithModule
          ? `Next Skill Module: "${nextSkillWithModule.nextModule.title}" (${nextSkillWithModule.title}).`
          : 'You can open any recommended course directly in Learning Management!',
      ],
      action: { label: 'View Recommended Courses', page: 'courses' },
    };
  }

  // 4. Concept Explanations (React / Python / SQL / Node / Docker / AI)
  if (q.includes('react') || q.includes('hook') || q.includes('state')) {
    return {
      title: 'Concept Breakdown: React State, Hooks & Clean Components',
      text: 'Think of React UI as a pure function of state (`UI = f(state)`). Whenever state updates, React re-runs your component and updates only what changed.',
      bullets: [
        'Use `useState` for values that change over time and trigger UI updates; derive computed totals directly during render.',
        'Use `useEffect` only to sync with external systems (timers, `localStorage`, network APIs), and always clean up subscriptions.',
        'Pass stable `key` props in lists and lift shared state up (or use Context) when sibling components need the same data.',
      ],
      action: { label: 'Test React with AI Quiz', page: 'ai-assessment' },
    };
  }

  if (q.includes('python') || q.includes('pandas') || q.includes('data')) {
    return {
      title: 'Concept Breakdown: Python & Pandas Workflow',
      text: 'A reliable data analysis pipeline follows four clear steps: Inspect → Clean → Group/Transform → Visualize.',
      bullets: [
        'Start with `df.info()` and `df.isna().sum()` before touching any values.',
        'Use vectorized conditions like `df[(df["hours"] >= 5) & (df["score"] > 80)]` instead of slow Python loops.',
        'Summarize metrics with `df.groupby("category").agg(...)` and always check whether missing values mean zero or unknown.',
      ],
      action: { label: 'Test Python with AI Quiz', page: 'ai-assessment' },
    };
  }

  if (q.includes('sql') || q.includes('database') || q.includes('join')) {
    return {
      title: 'Concept Breakdown: SQL Joins & Query Clarity',
      text: 'Understanding the SQL execution order makes complex queries effortless: `FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`.',
      bullets: [
        'Use `INNER JOIN` when you only want matched pairs; use `LEFT JOIN` to keep all rows from the primary table.',
        'Filter raw rows with `WHERE`, and filter grouped aggregates (`COUNT(*) > 2`) with `HAVING`.',
        'Add indexes on frequently filtered or joined foreign-key columns, and avoid `SELECT *` in production queries.',
      ],
      action: { label: 'Test SQL with AI Quiz', page: 'ai-assessment' },
    };
  }

  if (q.includes('interview') || q.includes('career') || q.includes('resume')) {
    return {
      title: `Interview Prep Tips for ${student.targetRole}`,
      text: 'Recruiters look for clarity of thought as much as syntax recall. Structure every project walkthrough around impact and tradeoffs.',
      bullets: [
        'Use the STAR frame: Problem → Your Ownership → Technical Decision & Why → Measurable Outcome.',
        'When coding live, restate constraints, start with a clear working solution, then optimize time/space complexity.',
        'Bring 2 concrete challenges you solved in your SkillSphere projects (like state persistence or SQL schema design).',
      ],
      action: { label: 'Browse Career Courses', page: 'courses' },
    };
  }

  // Fallback intelligent response
  return {
    title: `Study Guidance for ${firstName}`,
    text: `Great question! Relating "${promptText.trim()}" to your ${student.targetRole} track:`,
    bullets: [
      'Break the topic into 1 core mental model, 1 short code/query example, and 1 hands-on mini exercise.',
      nextSkillWithModule
        ? `Pair this with your next module "${nextSkillWithModule.nextModule.title}" in ${nextSkillWithModule.title}.`
        : 'Download a course cheat sheet from Course Management for rapid revision.',
      'Ask me for a "7-day study plan", "explain React hooks", "SQL joins", or "recommend my next course" anytime!',
    ],
    action: { label: 'Launch AI Skills Quiz', page: 'ai-assessment' },
  };
}
