export const COURSE_CATEGORIES = [
  'All',
  'Web Development',
  'Data Science & AI',
  'Cloud & DevOps',
  'UI/UX Design',
  'Database & Backend',
  'Career & Interview',
];

export const INITIAL_COURSES = [
  {
    id: 'course-lms-mastery',
    title: 'Learning Management: Full-Stack Product & Study Mastery',
    category: 'Web Development',
    level: 'All Levels',
    pricingType: 'Free',
    price: 0,
    instructor: 'Dr. Kavya Iyer',
    rating: 4.9,
    studentsCount: 2450,
    duration: '5h 40m',
    tagline: 'Master end-to-end project building with guided videos, PDF notes, hands-on assignments, and online quizzes.',
    description:
      'A complete Learning Management flagship course designed for students: follow structured video lectures, take and download PDF notes, submit real-world assignments, pass online mastery quizzes, and earn 100% course completion.',
    outcomes: [
      'Plan, structure, and ship a full-stack student project from scratch',
      'Synthesize lecture concepts into concise study notes and cheat sheets',
      'Validate understanding through graded assignments and online quizzes',
    ],
    lectures: [
      {
        id: 'lec-lms-1',
        title: '1. Designing Scalable Student Web Apps',
        duration: '15:30',
        summary: 'Learn how to map user journeys, component trees, and persistent data models.',
        keyPoints: [
          'Structuring clean domain state for learners and courses',
          'Separating UI presentation from reusable context helpers',
          'Designing clear progress milestones',
        ],
      },
      {
        id: 'lec-lms-2',
        title: '2. Interactive UI Patterns & State Persistence',
        duration: '18:45',
        summary: 'Build responsive tabs, modals, and reliable client-side state updates.',
        keyPoints: [
          'Normalizing stored records safely across app upgrades',
          'Providing immediate toast and progress feedback',
          'Keeping forms accessible and validation-friendly',
        ],
      },
      {
        id: 'lec-lms-3',
        title: '3. Assignments, Testing & Production Polish',
        duration: '21:10',
        summary: 'Verify edge cases, refine typography, and prepare clean project demos.',
        keyPoints: [
          'Running production builds to catch bundling issues early',
          'Writing crisp READMEs and architecture walkthroughs',
          'Packaging downloadable study resources cleanly',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-lms-1',
        title: 'Full-Stack LMS Architecture & Study Notes',
        format: 'Markdown (.md)',
        size: '38 KB',
        fileName: 'lms-architecture-notes.md',
        content: `# Full-Stack LMS Architecture & Study Notes\n\n## Core Pillars\n1. Enrollment & Access Control\n2. Video Lecture Streaming & Progress Checkpoints\n3. Notes & PDF Study Packets\n4. Practical Assignments & Online Quizzes\n5. Unified Course Completion Tracking`,
      },
    ],
    assignments: [
      {
        id: 'assign-lms-1',
        title: 'Assignment 1: Map Your Course & Skill Architecture',
        dueLabel: 'Module 1 Lab',
        points: 50,
        instructions:
          'Describe the 3 core components and state fields you would design for a student Learning Management page (or paste a GitHub link / short architecture summary).',
      },
      {
        id: 'assign-lms-2',
        title: 'Assignment 2: Build a Progress Checklist Component',
        dueLabel: 'Capstone Task',
        points: 50,
        instructions:
          'Summarize how you calculate overall course completion % across video lectures, assignments, and quiz scores.',
      },
    ],
    onlineQuiz: [
      {
        id: 'lmsq-1',
        question: 'Why should course completion tracking combine videos, assignments, and quizzes instead of only counting clicks?',
        options: [
          'It makes the page load slower',
          'It measures both content consumption and active demonstration of skill',
          'It hides progress from the student',
          'It removes the need for study notes',
        ],
        correctIndex: 1,
        explanation:
          'Combining passive learning (videos/notes) with active output (assignments/quizzes) gives a trustworthy completion signal.',
      },
      {
        id: 'lmsq-2',
        question: 'What is the cleanest way to prevent crashes when adding new fields to data already saved in localStorage?',
        options: [
          'Never update the app',
          'Normalize loaded objects with safe array/object fallbacks on read',
          'Delete the user account automatically',
          'Store all values as a single comma-separated string',
        ],
        correctIndex: 1,
        explanation:
          'Normalizing stored records with defaults guarantees backward compatibility for returning learners.',
      },
      {
        id: 'lmsq-3',
        question: 'Why are downloadable PDF study notes valuable alongside video lectures?',
        options: [
          'They allow offline revision, quick scanning before exams, and personal annotation',
          'They replace all interactive software completely',
          'They prevent students from taking quizzes',
          'They only work on mobile phones',
        ],
        correctIndex: 0,
        explanation:
          'Portable PDF notes make rapid revision and offline review effortless.',
      },
    ],
  },
  {
    id: 'course-react-bootcamp',
    title: 'Complete React & Modern Frontend Engineering',
    category: 'Web Development',
    level: 'Intermediate',
    pricingType: 'Free',
    price: 0,
    instructor: 'Dr. Meera Krishnan',
    rating: 4.9,
    studentsCount: 1840,
    duration: '6h 30m',
    tagline: 'Build scalable, interactive single-page web apps from component fundamentals to hooks.',
    description:
      'Master modern React patterns, state orchestration, custom hooks, accessible UI architecture, and real-world project structuring designed for student portfolios and technical interviews.',
    outcomes: [
      'Architect clean, reusable React components and custom hooks',
      'Manage complex application state with Context and predictable reducers',
      'Optimize rendering performance and accessibility across devices',
    ],
    lectures: [
      {
        id: 'lec-react-1',
        title: '1. Modern JSX, Props & Component Composition',
        duration: '14:20',
        summary: 'Learn how to break complex screens into focused, testable UI building blocks.',
        keyPoints: [
          'Composing children props instead of deep prop drilling',
          'Keeping presentational and stateful logic clean',
          'Naming conventions for maintainable component trees',
        ],
      },
      {
        id: 'lec-react-2',
        title: '2. Mastering useState, useEffect & Data Fetching',
        duration: '22:45',
        summary: 'Handle async states, loading spinners, cleanup functions, and stale-closure pitfalls.',
        keyPoints: [
          'Batching updates and functional state setters',
          'Cleaning up subscriptions and aborting stale requests',
          'Avoiding unnecessary effect chains with derived state',
        ],
      },
      {
        id: 'lec-react-3',
        title: '3. Context API & Custom Hooks Workshop',
        duration: '19:10',
        summary: 'Extract repeatable browser and state logic into clean custom hooks.',
        keyPoints: [
          'Designing useLocalStorage and useDebounce hooks',
          'Splitting Context providers to prevent extra re-renders',
          'Structuring domain-specific hooks for student apps',
        ],
      },
      {
        id: 'lec-react-4',
        title: '4. Responsive Grids & Accessible Modals',
        duration: '16:50',
        summary: 'Combine CSS Grid with keyboard-friendly modals and focus management.',
        keyPoints: [
          'ARIA roles and Escape-key modal handling',
          'Fluid card grids using CSS repeat(auto-fit, minmax)',
          'Consistent spacing tokens for visual polish',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-react-1',
        title: 'React Hooks Quick-Reference Cheat Sheet',
        format: 'Markdown (.md)',
        size: '42 KB',
        fileName: 'react-hooks-cheatsheet.md',
        content: `# React Hooks Quick-Reference Cheat Sheet\n\n## Core Hooks\n- useState(initial): Local reactive state. Use functional updates \`setCount(c => c + 1)\` when depending on previous state.\n- useEffect(fn, deps): Synchronize with external systems (APIs, timers, DOM). Always return cleanup if subscribing.\n- useMemo(fn, deps): Cache expensive derived calculations.\n- useContext(Ctx): Consume nearest Provider value.\n\n## Best Practices\n1. Derive values during render instead of duplicating state in useEffect.\n2. Keep components small and single-purpose.\n3. Extract shared stateful logic into custom hooks prefixed with \`use\`.`,
      },
      {
        id: 'mat-react-2',
        title: 'Component Architecture Practice Workbook',
        format: 'Study Guide (.txt)',
        size: '28 KB',
        fileName: 'react-architecture-workbook.txt',
        content: `SKILLSPHERE STUDY WORKBOOK — REACT ARCHITECTURE\n\nExercise 1: Refactor a 300-line Dashboard into Header, StatsGrid, and ActivityFeed.\nExercise 2: Build a custom usePersistedState(key, defaultValue) hook.\nExercise 3: Add keyboard Escape handling and backdrop click-to-close on a Modal.\n\nChecklist:\n[ ] Semantic HTML buttons and labels\n[ ] Responsive layout under 640px\n[ ] Clean separation of data and presentation`,
      },
    ],
  },
  {
    id: 'course-ai-python',
    title: 'Applied Python, Data Science & AI Foundations',
    category: 'Data Science & AI',
    level: 'Beginner',
    pricingType: 'Paid',
    price: 39,
    instructor: 'Prof. Arjun Malhotra',
    rating: 4.8,
    studentsCount: 1420,
    duration: '8h 15m',
    tagline: 'Go from Python basics to cleaning datasets, visualizing trends, and prompting AI models.',
    description:
      'A hands-on journey through Python data structures, Pandas DataFrames, exploratory visualization, and structured generative AI workflows built for aspiring analysts and ML engineers.',
    outcomes: [
      'Clean and transform real-world CSV datasets using Pandas',
      'Create clear charts that communicate analytical insights',
      'Design structured prompts and evaluate LLM outputs systematically',
    ],
    lectures: [
      {
        id: 'lec-py-1',
        title: '1. Pythonic Thinking & Comprehensions',
        duration: '18:15',
        summary: 'Write concise, readable Python using list/dict comprehensions and clean functions.',
        keyPoints: [
          'List vs generator expressions for memory efficiency',
          'Working safely with dictionaries and `.get()`',
          'Structuring reusable data-cleaning helpers',
        ],
      },
      {
        id: 'lec-py-2',
        title: '2. DataFrames, GroupBy & Pivot Analysis in Pandas',
        duration: '25:40',
        summary: 'Slice, filter, aggregate, and summarize thousands of rows in seconds.',
        keyPoints: [
          'Boolean indexing and `.loc` / `.iloc` clarity',
          'Handling NaN values without distorting averages',
          'Multi-column groupby aggregations',
        ],
      },
      {
        id: 'lec-py-3',
        title: '3. Applied Generative AI & Prompt Evaluation',
        duration: '21:05',
        summary: 'Turn vague prompts into reliable, structured JSON and study workflows.',
        keyPoints: [
          'Role, context, constraints, and few-shot examples',
          'Detecting hallucinations with grounding sources',
          'Building a mini Q&A assistant over lecture notes',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-py-1',
        title: 'Pandas Data Wrangling Formula Sheet',
        format: 'Markdown (.md)',
        size: '54 KB',
        fileName: 'pandas-wrangling-cheatsheet.md',
        content: `# Pandas Data Wrangling Formula Sheet\n\n## Inspecting Data\n- \`df.head(10)\`, \`df.info()\`, \`df.describe()\`\n\n## Filtering & Cleaning\n- \`df[df['score'] >= 80]\`\n- \`df['city'].fillna('Unknown')\`\n- \`df.drop_duplicates(subset=['student_id'])\`\n\n## Grouping\n- \`df.groupby('category')['hours'].agg(['count', 'mean', 'sum'])\``,
      },
      {
        id: 'mat-py-2',
        title: 'Prompt Engineering Rubric & Templates',
        format: 'Study Guide (.txt)',
        size: '31 KB',
        fileName: 'prompt-engineering-templates.txt',
        content: `SKILLSPHERE STUDY MATERIAL — PROMPT ENGINEERING TEMPLATES\n\n1. Study Summarizer Template:\n"Summarize the attached lecture notes into 5 bullet takeaways, 3 quiz questions, and 1 practical exercise for a 2nd-year CS student."\n\n2. Code Reviewer Template:\n"Review this Python function for edge cases, time complexity, and readability. Suggest concrete improvements."\n`,
      },
    ],
  },
  {
    id: 'course-node-postgres',
    title: 'Node.js, Express & PostgreSQL Backend Mastery',
    category: 'Database & Backend',
    level: 'Intermediate',
    pricingType: 'Paid',
    price: 49,
    instructor: 'Rohan Deshmukh',
    rating: 4.9,
    studentsCount: 980,
    duration: '9h 10m',
    tagline: 'Design secure REST APIs, relational schemas, and JWT authentication systems.',
    description:
      'Learn production-ready backend engineering with Node.js, Express middleware, PostgreSQL joins & indexing, password hashing, and structured error handling.',
    outcomes: [
      'Architect clean MVC/service-layered REST APIs',
      'Model normalized PostgreSQL tables and write analytical SQL queries',
      'Implement secure authentication, validation, and rate-limiting',
    ],
    lectures: [
      {
        id: 'lec-node-1',
        title: '1. Express Middleware Pipeline & Error Handling',
        duration: '20:30',
        summary: 'Understand request lifecycle, async wrappers, and centralized error middleware.',
        keyPoints: [
          'Order of middleware execution',
          'Returning consistent JSON error envelopes',
          'Separating routes, controllers, and services',
        ],
      },
      {
        id: 'lec-node-2',
        title: '2. Relational Schema Design & Joins in PostgreSQL',
        duration: '27:15',
        summary: 'Model students, courses, and enrollments with foreign keys and constraints.',
        keyPoints: [
          'Many-to-many join tables (enrollments)',
          'INNER vs LEFT JOIN in reporting queries',
          'When and how B-tree indexes speed up lookups',
        ],
      },
      {
        id: 'lec-node-3',
        title: '3. JWT Auth, Hashing & Protected Routes',
        duration: '24:00',
        summary: 'Protect student and instructor endpoints safely.',
        keyPoints: [
          'Salting & hashing passwords properly',
          'Stateless JWT verification middleware',
          'Role-based access control checks',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-node-1',
        title: 'REST API Design & Status Code Handbook',
        format: 'Markdown (.md)',
        size: '36 KB',
        fileName: 'rest-api-handbook.md',
        content: `# REST API Design & Status Code Handbook\n\n## Status Codes\n- 200 OK: Successful GET/PUT/PATCH\n- 201 Created: Successful POST resource creation\n- 400 Bad Request: Validation error\n- 401 Unauthorized: Missing/invalid token\n- 403 Forbidden: Insufficient permissions\n- 404 Not Found: Resource missing\n\n## Endpoint Naming\n- Use plural nouns: \`GET /api/courses\`, \`POST /api/courses/:id/enroll\``,
      },
    ],
  },
  {
    id: 'course-ui-ux-craft',
    title: 'UI/UX Design Systems & Figma Prototyping',
    category: 'UI/UX Design',
    level: 'Beginner',
    pricingType: 'Free',
    price: 0,
    instructor: 'Ananya Verma',
    rating: 4.7,
    studentsCount: 2150,
    duration: '4h 45m',
    tagline: 'Design calm, intuitive interfaces with strong typography, color contrast, and hierarchy.',
    description:
      'Bridge the gap between wireframes and polished product UI. Learn spacing rhythms, accessible contrast ratios, component states, and interactive prototyping.',
    outcomes: [
      'Create cohesive color palettes and typography scales',
      'Turn user flows into clean, responsive interface wireframes',
      'Spot and fix common visual clutter and usability issues',
    ],
    lectures: [
      {
        id: 'lec-ux-1',
        title: '1. Visual Hierarchy, Whitespace & 8px Spacing Grid',
        duration: '15:40',
        summary: 'Give your layouts breathing room and guide the learner’s eye naturally.',
        keyPoints: [
          '8px/4px spacing scales for consistent rhythm',
          'Limiting font weights to build clear contrast',
          'Card density vs scannability',
        ],
      },
      {
        id: 'lec-ux-2',
        title: '2. Designing Accessible Forms, States & Feedback',
        duration: '17:55',
        summary: 'Craft clear empty states, error messages, and interactive micro-states.',
        keyPoints: [
          'WCAG AA contrast rules for text and badges',
          'Inline validation copy that helps users recover',
          'Designing hover, focus-visible, and disabled states',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-ux-1',
        title: 'UI Design Critique & Contrast Checklist',
        format: 'Study Guide (.txt)',
        size: '22 KB',
        fileName: 'ui-ux-critique-checklist.txt',
        content: `SKILLSPHERE UI/UX CRITIQUE CHECKLIST\n\n1. Hierarchy: Can a user identify the primary action within 2 seconds?\n2. Spacing: Are related elements grouped closer than unrelated sections?\n3. Contrast: Does body text meet at least 4.5:1 contrast?\n4. Feedback: Does every action show loading, success, or clear error states?`,
      },
    ],
  },
  {
    id: 'course-cloud-devops',
    title: 'Git, Docker & Cloud Deployment Essentials',
    category: 'Cloud & DevOps',
    level: 'Intermediate',
    pricingType: 'Free',
    price: 0,
    instructor: 'Vikram Sethi',
    rating: 4.8,
    studentsCount: 1120,
    duration: '5h 20m',
    tagline: 'Package your applications in containers and ship reliably with automated workflows.',
    description:
      'Demystify Git branching strategies, multi-stage Dockerfiles, environment variables, and CI/CD pipelines so your student projects run smoothly anywhere.',
    outcomes: [
      'Collaborate cleanly using feature branches and pull requests',
      'Write lean Dockerfiles for frontend and Node.js backends',
      'Automate build and lint checks on every push',
    ],
    lectures: [
      {
        id: 'lec-dev-1',
        title: '1. Clean Git Workflows, Rebase & Pull Requests',
        duration: '16:10',
        summary: 'Avoid messy merge conflicts and keep commit histories readable.',
        keyPoints: [
          'Feature branch workflow for teams',
          'Resolving merge conflicts calmly',
          'Writing meaningful commit messages',
        ],
      },
      {
        id: 'lec-dev-2',
        title: '2. Docker Images, Containers & Multi-Stage Builds',
        duration: '23:30',
        summary: 'Package Vite and Node apps into portable, lightweight containers.',
        keyPoints: [
          'Understanding layers and `.dockerignore`',
          'Exposing ports and passing runtime env vars',
          'Serving static builds efficiently',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-dev-1',
        title: 'Git & Docker Essential Commands Sheet',
        format: 'Markdown (.md)',
        size: '30 KB',
        fileName: 'git-docker-commands.md',
        content: `# Git & Docker Essential Commands\n\n## Git\n- \`git checkout -b feat/course-page\`\n- \`git status\`, \`git diff\`\n- \`git pull --rebase origin main\`\n\n## Docker\n- \`docker build -t skillsphere-app .\`\n- \`docker run -p 8080:80 skillsphere-app\`\n- \`docker ps\`, \`docker logs <id>\``,
      },
    ],
  },
  {
    id: 'course-career-prep',
    title: 'Technical Interviews, DSA & Portfolio Storytelling',
    category: 'Career & Interview',
    level: 'All Levels',
    pricingType: 'Paid',
    price: 29,
    instructor: 'Neha Kulkarni',
    rating: 4.9,
    studentsCount: 1650,
    duration: '5h 50m',
    tagline: 'Stand out in campus placements and internships with clear problem solving and crisp demos.',
    description:
      'Combine core problem-solving patterns with confident project walkthroughs, structured STAR behavioral answers, and high-impact GitHub READMEs.',
    outcomes: [
      'Break down unfamiliar coding problems into clean steps',
      'Present architecture decisions clearly in technical interviews',
      'Polish your resume and project case studies for recruiters',
    ],
    lectures: [
      {
        id: 'lec-car-1',
        title: '1. Problem-Solving Patterns: Sliding Window & HashMaps',
        duration: '24:15',
        summary: 'Recognize common interview patterns and explain time/space tradeoffs clearly.',
        keyPoints: [
          'Clarifying constraints before coding',
          'Brute-force to optimal complexity progression',
          'Dry-running edge cases aloud',
        ],
      },
      {
        id: 'lec-car-2',
        title: '2. Presenting Your SkillSphere Projects in Interviews',
        duration: '18:45',
        summary: 'Turn student builds into memorable engineering stories.',
        keyPoints: [
          'Framing problem, architecture choice, and impact',
          'Handling "What would you improve next?" gracefully',
          'Structuring scannable GitHub documentation',
        ],
      },
    ],
    materials: [
      {
        id: 'mat-car-1',
        title: 'Interview Readiness & STAR Storytelling Template',
        format: 'Study Guide (.txt)',
        size: '25 KB',
        fileName: 'interview-star-template.txt',
        content: `SKILLSPHERE INTERVIEW READINESS GUIDE\n\nSTAR Framework:\n- Situation: What problem or user need existed?\n- Task: What was your specific responsibility?\n- Action: What technical choices did you make and why?\n- Result: What measurable outcome or learning did you achieve?\n\nPre-Interview Checklist:\n[ ] 2-minute pitch for top 2 projects\n[ ] Big-O explanation for core structures\n[ ] 3 thoughtful questions for the interviewer`,
      },
    ],
  },
].map(ensureCourseLmsData);

export function ensureCourseLmsData(course) {
  const assignments =
    Array.isArray(course.assignments) && course.assignments.length > 0
      ? course.assignments
      : [
          {
            id: `assign-${course.id}-1`,
            title: `Assignment 1: ${course.title} Practical Exercise`,
            dueLabel: 'Module Lab',
            points: 50,
            instructions: `Summarize 3 practical takeaways from "${course.title}" and describe a mini project or query you built using these concepts.`,
          },
          {
            id: `assign-${course.id}-2`,
            title: `Assignment 2: Applied Case Study & Reflection`,
            dueLabel: 'Final Submission',
            points: 50,
            instructions: `Share your solution notes or GitHub/project link applying the core outcome: "${course.outcomes?.[0] || course.tagline}".`,
          },
        ];

  const onlineQuiz =
    Array.isArray(course.onlineQuiz) && course.onlineQuiz.length > 0
      ? course.onlineQuiz
      : [
          {
            id: `oq-${course.id}-1`,
            question: `What is the primary learning outcome of "${course.title}"?`,
            options: [
              course.outcomes?.[0] || course.tagline,
              'Memorizing unrelated syntax without practice',
              'Skipping project architecture completely',
              'Avoiding documentation and testing',
            ],
            correctIndex: 0,
            explanation: `This course focuses directly on: ${course.outcomes?.[0] || course.tagline}.`,
          },
          {
            id: `oq-${course.id}-2`,
            question: `Which study habit produces the strongest mastery while taking "${course.category}" courses?`,
            options: [
              'Watching videos passively at 3x speed with no notes',
              'Combining video lectures with downloadable study notes, hands-on assignments, and recall quizzes',
              'Never reviewing mistakes after a quiz',
              'Starting 10 courses and finishing none',
            ],
            correctIndex: 1,
            explanation:
              'Active recall through notes, assignments, and quizzes cements concepts far better than passive watching.',
          },
          {
            id: `oq-${course.id}-3`,
            question: `Which key topic is covered in "${course.lectures?.[0]?.title || 'Lecture 1'}"?`,
            options: [
              course.lectures?.[0]?.summary || course.tagline,
              'Legacy hardware assembly wiring',
              'Unrelated spreadsheet macros',
              'None of the above',
            ],
            correctIndex: 0,
            explanation:
              course.lectures?.[0]?.summary || course.tagline,
          },
        ];

  return {
    ...course,
    assignments,
    onlineQuiz,
  };
}
