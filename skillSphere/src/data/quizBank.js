export const ASSESSMENT_TOPICS = [
  {
    id: 'react-ui',
    title: 'React & Modern Frontend',
    category: 'Frontend & UI',
    tagline: 'Hooks, component composition, state management, and rendering behavior.',
  },
  {
    id: 'python-data-science',
    title: 'Python & Data Analysis',
    category: 'Data & AI',
    tagline: 'Data structures, Pandas DataFrames, cleaning pipelines, and Python idioms.',
  },
  {
    id: 'sql-databases',
    title: 'SQL & Relational Databases',
    category: 'Backend & APIs',
    tagline: 'Joins, aggregations, indexing, and schema normalization.',
  },
  {
    id: 'node-rest-apis',
    title: 'Node.js & REST APIs',
    category: 'Backend & APIs',
    tagline: 'Middleware, HTTP semantics, JWT authentication, and error handling.',
  },
  {
    id: 'cloud-docker-git',
    title: 'Git, Docker & Cloud Basics',
    category: 'Cloud & DevOps',
    tagline: 'Branching hygiene, containerization, images, and CI workflows.',
  },
  {
    id: 'applied-ai-prompts',
    title: 'Applied Generative AI',
    category: 'Data & AI',
    tagline: 'Prompt structuring, evaluation, context grounding, and LLM concepts.',
  },
];

export const QUIZ_QUESTIONS = {
  'react-ui': [
    {
      id: 'rq-1',
      difficulty: 'Beginner',
      question: 'Why should React list items use a stable unique `key` prop instead of the array index when items can be reordered or deleted?',
      options: [
        'It makes CSS Grid align items automatically',
        'It helps React accurately match DOM nodes and preserve component state across re-renders',
        'React throws a syntax error if array index is used',
        'It encrypts the props passed to child components',
      ],
      correctIndex: 1,
      explanation:
        'Stable keys let React’s reconciliation algorithm track which items moved, were added, or removed, preventing state mix-ups.',
    },
    {
      id: 'rq-2',
      difficulty: 'Intermediate',
      question: 'When updating React state based on its previous value inside an event handler or timer, which pattern is safest?',
      options: [
        'Mutate the state variable directly and force update',
        'Use a functional updater like `setCount((prev) => prev + 1)`',
        'Store the state inside `document.title`',
        'Call `useEffect` without a dependency array',
      ],
      correctIndex: 1,
      explanation:
        'Functional updaters guarantee you receive the latest queued state even when React batches multiple updates.',
    },
    {
      id: 'rq-3',
      difficulty: 'Intermediate',
      question: 'What is the purpose of returning a cleanup function from `useEffect`?',
      options: [
        'To reset all component props back to undefined',
        'To clear timers, event listeners, or subscriptions before the effect re-runs or unmounts',
        'To trigger an immediate synchronous page reload',
        'To memoize JSX returned by the component',
      ],
      correctIndex: 1,
      explanation:
        'Cleanup functions prevent memory leaks and stale callbacks by tearing down subscriptions, intervals, or fetch aborts.',
    },
    {
      id: 'rq-4',
      difficulty: 'Beginner',
      question: 'Instead of copying props into `useState` and syncing them with `useEffect`, what is usually the cleaner React approach?',
      options: [
        'Derive the needed value directly during render',
        'Use `setTimeout` inside render',
        'Store props in `localStorage` on every keystroke',
        'Wrap every prop in a separate Context Provider',
      ],
      correctIndex: 0,
      explanation:
        'Deriving values during render eliminates redundant state and avoids extra cascading render cycles.',
    },
    {
      id: 'rq-5',
      difficulty: 'Advanced',
      question: 'Which approach best prevents unnecessary child re-renders when passing a callback through Context?',
      options: [
        'Creating a new inline object literal on every provider render',
        'Memoizing the context value with `useMemo` and callbacks with `useCallback`, or splitting state/dispatch contexts',
        'Calling `JSON.stringify` on the context object',
        'Moving all state into `window` globals',
      ],
      correctIndex: 1,
      explanation:
        'Memoizing the provider value or separating state from actions ensures consumers only re-render when data they depend on actually changes.',
    },
  ],
  'python-data-science': [
    {
      id: 'pq-1',
      difficulty: 'Beginner',
      question: 'In Pandas, which method quickly displays column names, non-null counts, and data types of a DataFrame?',
      options: ['df.info()', 'df.plot()', 'df.merge()', 'df.pivot()'],
      correctIndex: 0,
      explanation:
        '`df.info()` summarizes the schema, non-null entries per column, dtypes, and memory usage in one call.',
    },
    {
      id: 'pq-2',
      difficulty: 'Intermediate',
      question: 'How do you filter a Pandas DataFrame `df` for students whose `hours` is at least 5 and `track` is "AI"?',
      options: [
        'df[(df["hours"] >= 5) and (df["track"] == "AI")]',
        'df[(df["hours"] >= 5) & (df["track"] == "AI")]',
        'df.filter("hours >= 5 && track == AI")',
        'df.where(hours >= 5, track == "AI")',
      ],
      correctIndex: 1,
      explanation:
        'Pandas uses element-wise bitwise `&` (with parentheses around each condition) rather than Python’s scalar `and`.',
    },
    {
      id: 'pq-3',
      difficulty: 'Beginner',
      question: 'Which Python data structure guarantees unique elements and O(1) average-time membership checks (`x in s`)?',
      options: ['list', 'tuple', 'set', 'string'],
      correctIndex: 2,
      explanation:
        'A Python `set` is hash-backed, enforces uniqueness, and supports O(1) average membership testing.',
    },
    {
      id: 'pq-4',
      difficulty: 'Intermediate',
      question: 'Why should you be cautious before replacing all missing numeric values (`NaN`) with `0`?',
      options: [
        'Pandas forbids `0` inside float columns',
        'Replacing missing values with 0 can severely skew means, medians, and downstream model predictions',
        'It automatically deletes the column header',
        'It converts the DataFrame into a Python tuple',
      ],
      correctIndex: 1,
      explanation:
        'Zero often carries real semantic meaning (e.g., 0 score vs missing measurement); median/group imputation or explicit flags are often safer.',
    },
    {
      id: 'pq-5',
      difficulty: 'Advanced',
      question: 'What does `df.groupby("category")["hours"].transform("mean")` return compared to `.agg("mean")`?',
      options: [
        'A single scalar float for the whole DataFrame',
        'A Series aligned to the original DataFrame’s index, making it easy to add group averages as a new column',
        'A sorted NumPy matrix with dropped rows',
        'An HTML table string',
      ],
      correctIndex: 1,
      explanation:
        '`.transform()` broadcasts group statistics back to the original row length so you can compare each row against its group mean.',
    },
  ],
  'sql-databases': [
    {
      id: 'sq-1',
      difficulty: 'Beginner',
      question: 'Which SQL join returns all rows from the left table (`students`) even if there are no matching rows in `enrollments`?',
      options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN'],
      correctIndex: 1,
      explanation:
        '`LEFT JOIN` preserves every row from the left table and fills unmatched right-table columns with `NULL`.',
    },
    {
      id: 'sq-2',
      difficulty: 'Intermediate',
      question: 'What is the key difference between `WHERE` and `HAVING` in a SQL query?',
      options: [
        '`WHERE` filters rows before `GROUP BY`, while `HAVING` filters grouped/aggregated results after `GROUP BY`',
        '`HAVING` only works on DELETE statements',
        '`WHERE` can filter aggregate functions like `COUNT(*) > 3`',
        'They are completely identical aliases',
      ],
      correctIndex: 0,
      explanation:
        '`WHERE` filters individual rows before aggregation; `HAVING` applies conditions to groups created by `GROUP BY`.',
    },
    {
      id: 'sq-3',
      difficulty: 'Beginner',
      question: 'Why do relational tables use a Foreign Key constraint?',
      options: [
        'To encrypt text columns automatically',
        'To enforce referential integrity so child records always point to valid parent records',
        'To convert SQL into NoSQL JSON',
        'To double the speed of `SELECT *` without indexes',
      ],
      correctIndex: 1,
      explanation:
        'Foreign keys prevent orphaned records by requiring referenced IDs to exist in the parent table.',
    },
    {
      id: 'sq-4',
      difficulty: 'Intermediate',
      question: 'What trade-off comes with adding many indexes to a heavily written table?',
      options: [
        'Reads become slower while writes become faster',
        'SELECT queries speed up, but INSERT/UPDATE/DELETE operations take extra time and disk space to maintain the indexes',
        'Primary keys are automatically removed',
        'Transactions stop working',
      ],
      correctIndex: 1,
      explanation:
        'Every write must update affected B-tree indexes, so index columns strategically based on actual query patterns.',
    },
    {
      id: 'sq-5',
      difficulty: 'Advanced',
      question: 'What advantage do SQL Window Functions (`OVER (PARTITION BY ...)`) offer over `GROUP BY`?',
      options: [
        'They collapse all rows into one summary row',
        'They compute rankings or running totals across related rows while keeping each individual row intact',
        'They bypass table permissions',
        'They only run on CSV files',
      ],
      correctIndex: 1,
      explanation:
        'Window functions calculate aggregates/ranks over partitions without collapsing individual detail rows.',
    },
  ],
  'node-rest-apis': [
    {
      id: 'nq-1',
      difficulty: 'Beginner',
      question: 'Which HTTP status code is most appropriate when a `POST /api/courses` request successfully creates a new course?',
      options: ['200 OK', '201 Created', '401 Unauthorized', '404 Not Found'],
      correctIndex: 1,
      explanation:
        '`201 Created` explicitly communicates that a new resource was created by the request.',
    },
    {
      id: 'nq-2',
      difficulty: 'Intermediate',
      question: 'In Express.js, what makes an error-handling middleware function distinct from regular middleware?',
      options: [
        'It takes 4 parameters: `(err, req, res, next)`',
        'It must be registered before all routes',
        'It cannot send JSON responses',
        'It uses `app.error()` instead of `app.use()`',
      ],
      correctIndex: 0,
      explanation:
        'Express identifies error-handling middleware by its 4-argument signature `(err, req, res, next)` and registers it after routes.',
    },
    {
      id: 'nq-3',
      difficulty: 'Intermediate',
      question: 'What is the difference between HTTP `401 Unauthorized` and `403 Forbidden`?',
      options: [
        '401 means server crashed; 403 means valid response',
        '401 means authentication is missing/invalid; 403 means the user is authenticated but lacks permission for the action',
        '401 is for GET requests; 403 is for POST requests',
        'There is no difference',
      ],
      correctIndex: 1,
      explanation:
        '401 challenges identity (unauthenticated), whereas 403 rejects an authenticated user whose role lacks authorization.',
    },
    {
      id: 'nq-4',
      difficulty: 'Beginner',
      question: 'Why should passwords always be salted and hashed (e.g., with bcrypt or Argon2) instead of encrypted or stored in plain text?',
      options: [
        'So the server can email the original password back to the user',
        'Hashing is one-way and per-user salts defeat rainbow-table and identical-password attacks',
        'Because JSON cannot serialize strings',
        'To reduce browser CSS bundle size',
      ],
      correctIndex: 1,
      explanation:
        'One-way salted hashes ensure even if a database leaks, original passwords cannot simply be decrypted.',
    },
    {
      id: 'nq-5',
      difficulty: 'Advanced',
      question: 'Why are parameterized SQL queries (`$1, $2`) essential in Node.js database layers?',
      options: [
        'They automatically cache responses in `localStorage`',
        'They separate SQL syntax from user-supplied data, preventing SQL injection attacks',
        'They convert PostgreSQL into SQLite',
        'They skip schema validation',
      ],
      correctIndex: 1,
      explanation:
        'Parameterized queries bind user input safely as values rather than executable SQL commands.',
    },
  ],
  'cloud-docker-git': [
    {
      id: 'cq-1',
      difficulty: 'Beginner',
      question: 'Which Git command creates and switches to a new feature branch named `feat/ai-quiz` in modern Git?',
      options: [
        'git switch -c feat/ai-quiz',
        'git commit -m feat/ai-quiz',
        'git merge --abort feat/ai-quiz',
        'git push --force',
      ],
      correctIndex: 0,
      explanation:
        '`git switch -c <branch>` (or `git checkout -b <branch>`) creates the branch and checks it out immediately.',
    },
    {
      id: 'cq-2',
      difficulty: 'Intermediate',
      question: 'Why do Dockerfiles typically copy `package.json` and run `npm ci` BEFORE copying the rest of `src/`?',
      options: [
        'Docker refuses to copy `src/` first',
        'To leverage Docker layer caching so dependencies aren’t reinstalled when only application source code changes',
        'Because `npm ci` deletes `src/`',
        'To expose port 80 automatically',
      ],
      correctIndex: 1,
      explanation:
        'Ordering rarely-changing dependency layers before frequently-changing source code dramatically speeds up rebuilds.',
    },
    {
      id: 'cq-3',
      difficulty: 'Beginner',
      question: 'What is the purpose of a `.dockerignore` file?',
      options: [
        'To exclude bulky or sensitive local files like `node_modules` and `.env` from the Docker build context',
        'To stop containers from logging to stdout',
        'To disable HTTPS on production servers',
        'To ignore TypeScript errors',
      ],
      correctIndex: 0,
      explanation:
        '`.dockerignore` keeps local `node_modules` and secrets out of the image build context, making builds faster and safer.',
    },
    {
      id: 'cq-4',
      difficulty: 'Intermediate',
      question: 'What is the primary benefit of a multi-stage Docker build for a React/Vite frontend?',
      options: [
        'It installs two copies of Node.js in the final container',
        'It builds the static bundle in a Node stage and copies only `dist/` into a tiny Nginx/static runtime image',
        'It disables browser caching',
        'It runs unit tests inside the browser',
      ],
      correctIndex: 1,
      explanation:
        'Multi-stage builds discard build tools and `devDependencies`, producing small, secure production images.',
    },
    {
      id: 'cq-5',
      difficulty: 'Intermediate',
      question: 'In a CI/CD pipeline, which check should run automatically on every Pull Request before merging?',
      options: [
        'Manual deletion of the main branch',
        'Automated install, lint/static checks, tests, and production build verification',
        'Uploading `.env` secrets to the repository',
        'Rebooting developer laptops',
      ],
      correctIndex: 1,
      explanation:
        'Automated lint, test, and build gates catch regressions early before code lands on the main branch.',
    },
  ],
  'applied-ai-prompts': [
    {
      id: 'aq-1',
      difficulty: 'Beginner',
      question: 'What is "few-shot prompting" when working with a Large Language Model?',
      options: [
        'Limiting the model to 3 words per answer',
        'Providing 2–4 input/output examples inside the prompt so the model matches the desired format and reasoning style',
        'Running the model without a system prompt',
        'Training a new neural network from scratch',
      ],
      correctIndex: 1,
      explanation:
        'Few-shot examples anchor formatting, tone, and edge-case handling far more reliably than abstract instructions alone.',
    },
    {
      id: 'aq-2',
      difficulty: 'Intermediate',
      question: 'Why is Retrieval-Augmented Generation (RAG) used when building an AI study assistant over course notes?',
      options: [
        'To force the model to guess facts from memory',
        'To inject relevant chunks from verified source notes into context, reducing hallucinations and keeping facts current',
        'To remove the need for user questions',
        'To compress images into MP4 videos',
      ],
      correctIndex: 1,
      explanation:
        'RAG grounds LLM answers in retrieved documents so responses stay accurate to your actual curriculum.',
    },
    {
      id: 'aq-3',
      difficulty: 'Beginner',
      question: 'Which prompt instruction best reduces vague answers when asking an AI mentor to review your code?',
      options: [
        '"Make this better"',
        '"Review this React component for state bugs, accessibility issues, and edge cases; output numbered fixes with short explanations"',
        '"Write everything in uppercase"',
        '"Do not read the code"',
      ],
      correctIndex: 1,
      explanation:
        'Specifying criteria (bugs, accessibility, edge cases) and output structure yields focused, actionable feedback.',
    },
    {
      id: 'aq-4',
      difficulty: 'Intermediate',
      question: 'What does a lower `temperature` setting (e.g., `0.1` vs `0.9`) generally do to LLM outputs?',
      options: [
        'Makes outputs more deterministic, consistent, and factual for structured tasks',
        'Makes the model invent more random creative stories',
        'Increases token count limits by 10x',
        'Turns off system instructions',
      ],
      correctIndex: 0,
      explanation:
        'Lower temperature sharpens the probability distribution toward top-ranked tokens, improving consistency for code and quizzes.',
    },
    {
      id: 'aq-5',
      difficulty: 'Advanced',
      question: 'When building an automated AI grading or quiz feature, what is the strongest safeguard against unreliable output?',
      options: [
        'Assuming every generated response is 100% accurate without checks',
        'Enforcing structured JSON schemas, validating fields, and grounding questions in verified curriculum materials',
        'Hiding answers from the user forever',
        'Using the longest possible prompt with contradictory rules',
      ],
      correctIndex: 1,
      explanation:
        'Schema validation plus grounded reference content keeps AI-assisted assessments trustworthy and predictable.',
    },
  ],
};
