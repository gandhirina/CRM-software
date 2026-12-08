const SKILL_TO_COURSE_MAP = {
  'react-ui': ['course-react-bootcamp', 'course-lms-mastery'],
  'css-design-systems': ['course-ui-ux-craft', 'course-react-bootcamp'],
  'node-rest-apis': ['course-node-postgres', 'course-lms-mastery'],
  'python-data-science': ['course-ai-python'],
  'applied-ai-prompts': ['course-ai-python'],
  'sql-databases': ['course-node-postgres'],
  'cloud-docker-git': ['course-cloud-devops'],
  'ui-ux-foundations': ['course-ui-ux-craft'],
  'technical-communication': ['course-career-prep'],
};

const TOPIC_TO_COURSE_MAP = {
  'react-ui': 'course-react-bootcamp',
  'python-data-science': 'course-ai-python',
  'sql-databases': 'course-node-postgres',
  'node-rest-apis': 'course-node-postgres',
  'cloud-docker-git': 'course-cloud-devops',
  'applied-ai-prompts': 'course-ai-python',
};

const ROLE_KEYWORDS = [
  { keywords: ['frontend', 'ui', 'react', 'web', 'full-stack', 'fullstack'], categories: ['Web Development', 'UI/UX Design'] },
  { keywords: ['backend', 'api', 'node', 'database', 'sql', 'full-stack', 'fullstack'], categories: ['Database & Backend', 'Cloud & DevOps'] },
  { keywords: ['ai', 'ml', 'data', 'python', 'analyst', 'scientist'], categories: ['Data Science & AI'] },
  { keywords: ['design', 'ux', 'product'], categories: ['UI/UX Design'] },
  { keywords: ['devops', 'cloud', 'sre'], categories: ['Cloud & DevOps'] },
  { keywords: ['intern', 'placement', 'engineer', 'developer'], categories: ['Career & Interview'] },
];

export function getPersonalizedRecommendations({
  student,
  allCourses,
  getCourseCompletion,
  limit = 3,
  focusCategory = 'All',
  pricingPreference = 'All',
}) {
  if (!student || !Array.isArray(allCourses)) return [];

  const enrolledIds = student.enrolledCourseIds || [];
  const selectedSkillIds = student.selectedSkillIds || [];
  const assessmentResults = student.assessmentResults || [];
  const roleText = (student.targetRole || '').toLowerCase();

  const scored = allCourses
    .map((course) => {
      const completion = getCourseCompletion ? getCourseCompletion(course) : null;
      const isCompleted = completion?.overallPercent === 100;
      const isEnrolled = enrolledIds.includes(course.id);

      if (isCompleted) return null;
      if (pricingPreference !== 'All' && course.pricingType !== pricingPreference) return null;

      let score = 56;
      const reasons = [];
      const signalTags = [];
      let matchTag = 'Recommended Track';

      if (focusCategory !== 'All' && course.category === focusCategory) {
        score += 18;
        signalTags.push(`Focus: ${focusCategory}`);
        reasons.push(`Matches your selected focus area (${focusCategory})`);
      }

      const roleMatched = ROLE_KEYWORDS.some(
        (entry) =>
          entry.keywords.some((kw) => roleText.includes(kw)) &&
          entry.categories.includes(course.category)
      );
      if (roleMatched) {
        score += 16;
        matchTag = 'Career Role Match';
        signalTags.push('Role Alignment');
        reasons.push(`Aligns directly with your "${student.targetRole}" goal`);
      }

      const matchingSkillIds = selectedSkillIds.filter((skillId) =>
        (SKILL_TO_COURSE_MAP[skillId] || []).includes(course.id)
      );
      if (matchingSkillIds.length > 0) {
        score += 14;
        if (!roleMatched) matchTag = 'Skill Track Synergy';
        signalTags.push('Skill Synergy');
        reasons.push('Pairs directly with your selected SkillSphere skill tracks');
      }

      const lowQuiz = assessmentResults.find(
        (r) => r.scorePercent < 75 && TOPIC_TO_COURSE_MAP[r.topicId] === course.id
      );
      if (lowQuiz) {
        score += 20;
        matchTag = 'Skill Gap Boost';
        signalTags.push('Quiz Gap Boost');
        reasons.push(
          `Helps strengthen your ${lowQuiz.topicTitle} assessment (${lowQuiz.scorePercent}%)`
        );
      }

      if (!isEnrolled) {
        score += 9;
        signalTags.push('New Discovery');
      } else {
        score -= 3;
        signalTags.push(`${completion?.overallPercent || 0}% In Progress`);
        reasons.push(`Continue your progress (${completion?.overallPercent || 0}% complete)`);
      }

      if (course.pricingType === 'Free') {
        score += 3;
      }

      if (reasons.length === 0) {
        reasons.push(`High-rated ${course.category} course (${course.rating}★) for well-rounded growth`);
      }

      return {
        course,
        isEnrolled,
        completionPercent: completion?.overallPercent || 0,
        matchPercent: Math.min(99, Math.max(68, score)),
        matchTag,
        signalTags: signalTags.slice(0, 3),
        primaryReason: reasons[0],
        reasons,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.matchPercent - a.matchPercent);

  return scored.slice(0, limit);
}
