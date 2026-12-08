import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENT_DEFINITIONS, SKILLS_CATALOG } from '../data/skillsCatalog';
import { ensureCourseLmsData, INITIAL_COURSES } from '../data/coursesCatalog';
import { downloadCertificatePdf, downloadCourseNotesPdf } from '../utils/pdfGenerator';

const STORAGE_STUDENTS_KEY = 'skillsphere_students_v1';
const STORAGE_SESSION_KEY = 'skillsphere_active_email_v1';
const STORAGE_CUSTOM_COURSES_KEY = 'skillsphere_custom_courses_v1';

const DEMO_STUDENT = {
  fullName: 'Aarav Sharma',
  email: 'aarav@skillsphere.edu',
  password: 'Password123',
  institution: 'National Institute of Technology',
  academicTrack: 'B.Tech Computer Science • 3rd Year',
  targetRole: 'Full-Stack & AI Engineer',
  weeklyGoalHours: 8,
  bio: 'Passionate about building clean web interfaces, exploring applied AI, and turning coursework into real portfolio projects.',
  joinedAt: '2026-10-14',
  streakDays: 6,
  hoursLogged: 11.5,
  selectedSkillIds: ['react-ui', 'python-data-science', 'sql-databases'],
  completedModuleIds: ['react-1', 'react-2', 'react-3', 'py-1', 'py-2', 'sql-1'],
  enrolledCourseIds: ['course-lms-mastery', 'course-react-bootcamp', 'course-ui-ux-craft'],
  watchedLectureIds: ['lec-lms-1', 'lec-react-1', 'lec-react-2', 'lec-ux-1', 'lec-ux-2'],
  downloadedMaterialIds: ['mat-react-1'],
  downloadedPdfCourseIds: ['course-ui-ux-craft'],
  studentCourseNotes: {
    'course-lms-mastery':
      'Key takeaway: Combine video checkpoints, PDF study sheets, practical assignments, and quizzes for complete mastery.',
    'course-ui-ux-craft':
      '8px spacing rhythm + WCAG AA contrast + crisp interactive states make interfaces feel effortless.',
  },
  submittedAssignments: {
    'assign-course-ui-ux-craft-1': {
      submissionText: 'Completed spacing rhythm audit and contrast redesign for SkillSphere cards.',
      submittedAt: '2 days ago',
      status: 'Submitted & Verified',
    },
    'assign-course-ui-ux-craft-2': {
      submissionText: 'Submitted interactive wireframe & visual hierarchy case study.',
      submittedAt: 'Yesterday',
      status: 'Submitted & Verified',
    },
  },
  courseQuizScores: {
    'course-ui-ux-craft': {
      scorePercent: 100,
      correctCount: 3,
      totalCount: 3,
      passed: true,
      completedAt: 'Yesterday',
    },
  },
  certificates: [
    {
      id: 'cert-demo-uiux',
      courseId: 'course-ui-ux-craft',
      courseTitle: 'UI/UX Design Systems & Figma Prototyping',
      category: 'UI/UX Design',
      instructor: 'Ananya Verma',
      studentName: 'Aarav Sharma',
      studentEmail: 'aarav@skillsphere.edu',
      issuedAt: '2026-12-02',
      verificationId: 'SS-2026-UIUX-84F2A9',
      completionPercent: 100,
    },
  ],
  assessmentResults: [
    {
      id: 'assess-demo-1',
      topicId: 'react-ui',
      topicTitle: 'React & Modern Frontend',
      scorePercent: 80,
      correctCount: 4,
      totalCount: 5,
      levelEarned: 'Proficient',
      date: 'Yesterday',
    },
  ],
  activities: [
    { id: 'act-1', text: 'Completed "State, Hooks & Predictable Data Flow" in React & Modern UI', time: 'Today, 09:40 AM' },
    { id: 'act-2', text: 'Logged 1.5 study hours toward weekly learning goal', time: 'Yesterday' },
    { id: 'act-3', text: 'Completed "DataFrames, Filtering & Grouping in Pandas"', time: '2 days ago' },
    { id: 'act-4', text: 'Enrolled in SQL Mastery & Relational Modeling', time: '4 days ago' },
  ],
};

function normalizeStudent(student) {
  return {
    ...student,
    selectedSkillIds: Array.isArray(student.selectedSkillIds) ? student.selectedSkillIds : [],
    completedModuleIds: Array.isArray(student.completedModuleIds) ? student.completedModuleIds : [],
    enrolledCourseIds: Array.isArray(student.enrolledCourseIds)
      ? student.enrolledCourseIds
      : ['course-react-bootcamp'],
    watchedLectureIds: Array.isArray(student.watchedLectureIds) ? student.watchedLectureIds : [],
    downloadedMaterialIds: Array.isArray(student.downloadedMaterialIds)
      ? student.downloadedMaterialIds
      : [],
    downloadedPdfCourseIds: Array.isArray(student.downloadedPdfCourseIds)
      ? student.downloadedPdfCourseIds
      : [],
    studentCourseNotes:
      student.studentCourseNotes && typeof student.studentCourseNotes === 'object'
        ? student.studentCourseNotes
        : {},
    submittedAssignments:
      student.submittedAssignments && typeof student.submittedAssignments === 'object'
        ? student.submittedAssignments
        : {},
    courseQuizScores:
      student.courseQuizScores && typeof student.courseQuizScores === 'object'
        ? student.courseQuizScores
        : {},
    assessmentResults: Array.isArray(student.assessmentResults) ? student.assessmentResults : [],
    certificates: Array.isArray(student.certificates)
      ? student.certificates
      : student.email === DEMO_STUDENT.email
        ? DEMO_STUDENT.certificates
        : [],
    activities: Array.isArray(student.activities) ? student.activities : [],
  };
}

function readStoredStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_STUDENTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify([DEMO_STUDENT]));
      return [DEMO_STUDENT];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map(normalizeStudent)
      : [DEMO_STUDENT];
  } catch {
    return [DEMO_STUDENT];
  }
}

function readCustomCourses() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_COURSES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const SkillSphereContext = createContext(null);

export function SkillSphereProvider({ children }) {
  const [students, setStudents] = useState(readStoredStudents);
  const [customCourses, setCustomCourses] = useState(readCustomCourses);
  const [activeEmail, setActiveEmail] = useState(() => localStorage.getItem(STORAGE_SESSION_KEY) || '');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CUSTOM_COURSES_KEY, JSON.stringify(customCourses));
  }, [customCourses]);

  useEffect(() => {
    if (activeEmail) {
      localStorage.setItem(STORAGE_SESSION_KEY, activeEmail);
    } else {
      localStorage.removeItem(STORAGE_SESSION_KEY);
    }
  }, [activeEmail]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const currentStudent = useMemo(
    () => students.find((s) => s.email.toLowerCase() === activeEmail.toLowerCase()) || null,
    [students, activeEmail]
  );

  const updateCurrentStudent = (updater) => {
    if (!currentStudent) return;
    setStudents((prev) =>
      prev.map((student) =>
        student.email.toLowerCase() === currentStudent.email.toLowerCase()
          ? updater(student)
          : student
      )
    );
  };

  const registerStudent = ({ fullName, email, password, institution, academicTrack, targetRole }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const exists = students.some((s) => s.email.toLowerCase() === normalizedEmail);
    if (exists) {
      return { ok: false, error: 'A student account with this email already exists. Try signing in instead.' };
    }

    const newStudent = {
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      institution: institution.trim() || 'Independent Learner',
      academicTrack: academicTrack.trim() || 'Undergraduate Track',
      targetRole: targetRole.trim() || 'Software Developer',
      weeklyGoalHours: 6,
      bio: 'Excited to build real-world skills, track daily milestones, and grow on SkillSphere.',
      joinedAt: new Date().toISOString().slice(0, 10),
      streakDays: 1,
      hoursLogged: 0,
      selectedSkillIds: ['react-ui'],
      completedModuleIds: [],
      enrolledCourseIds: ['course-lms-mastery', 'course-react-bootcamp'],
      watchedLectureIds: [],
      downloadedMaterialIds: [],
      downloadedPdfCourseIds: [],
      studentCourseNotes: {},
      submittedAssignments: {},
      courseQuizScores: {},
      assessmentResults: [],
      certificates: [],
      activities: [
        {
          id: `act-${Date.now()}`,
          text: 'Joined SkillSphere and started with React & Modern UI Architecture',
          time: 'Just now',
        },
      ],
    };

    setStudents((prev) => [...prev, newStudent]);
    setActiveEmail(normalizedEmail);
    showToast(`Welcome to SkillSphere, ${newStudent.fullName.split(' ')[0]}!`);
    return { ok: true };
  };

  const loginStudent = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const match = students.find(
      (s) => s.email.toLowerCase() === normalizedEmail && s.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid email or password. Please check your credentials and try again.' };
    }
    setActiveEmail(match.email);
    showToast(`Welcome back, ${match.fullName.split(' ')[0]}!`);
    return { ok: true };
  };

  const loginDemoStudent = () => {
    const exists = students.some((s) => s.email === DEMO_STUDENT.email);
    if (!exists) {
      setStudents((prev) => [DEMO_STUDENT, ...prev]);
    }
    setActiveEmail(DEMO_STUDENT.email);
    showToast(`Signed in as demo student ${DEMO_STUDENT.fullName}`);
  };

  const logoutStudent = () => {
    setActiveEmail('');
  };

  const toggleSkillSelection = (skillId) => {
    const skill = SKILLS_CATALOG.find((s) => s.id === skillId);
    if (!skill || !currentStudent) return;

    const alreadySelected = currentStudent.selectedSkillIds.includes(skillId);
    updateCurrentStudent((student) => {
      const nextSelected = alreadySelected
        ? student.selectedSkillIds.filter((id) => id !== skillId)
        : [...student.selectedSkillIds, skillId];

      const activityEntry = {
        id: `act-${Date.now()}`,
        text: alreadySelected
          ? `Removed "${skill.title}" from My Learning`
          : `Enrolled in "${skill.title}"`,
        time: 'Just now',
      };

      return {
        ...student,
        selectedSkillIds: nextSelected,
        activities: [activityEntry, ...student.activities].slice(0, 12),
      };
    });

    showToast(
      alreadySelected
        ? `Removed ${skill.title} from your tracks`
        : `Added ${skill.title} to My Learning`
    );
  };

  const toggleModuleCompletion = (skillId, moduleId) => {
    const skill = SKILLS_CATALOG.find((s) => s.id === skillId);
    const mod = skill?.modules.find((m) => m.id === moduleId);
    if (!skill || !mod || !currentStudent) return;

    const isDone = currentStudent.completedModuleIds.includes(moduleId);

    updateCurrentStudent((student) => {
      const nextCompleted = isDone
        ? student.completedModuleIds.filter((id) => id !== moduleId)
        : [...student.completedModuleIds, moduleId];

      const nextHours = isDone
        ? Math.max(0, Number((student.hoursLogged - 0.75).toFixed(2)))
        : Number((student.hoursLogged + 0.75).toFixed(2));

      const activityEntry = {
        id: `act-${Date.now()}`,
        text: isDone
          ? `Unmarked "${mod.title}" in ${skill.title}`
          : `Completed "${mod.title}" in ${skill.title}`,
        time: 'Just now',
      };

      return {
        ...student,
        completedModuleIds: nextCompleted,
        hoursLogged: nextHours,
        activities: [activityEntry, ...student.activities].slice(0, 12),
      };
    });

    if (!isDone) {
      showToast(`Nice work! Completed "${mod.title}"`);
    }
  };

  const logStudySession = (hours, note) => {
    const parsedHours = Number(hours);
    if (!parsedHours || parsedHours <= 0 || !currentStudent) return;

    updateCurrentStudent((student) => ({
      ...student,
      hoursLogged: Number((student.hoursLogged + parsedHours).toFixed(2)),
      streakDays: student.streakDays + (parsedHours >= 1 ? 1 : 0),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: note?.trim()
            ? `Logged ${parsedHours}h study session: ${note.trim()}`
            : `Logged ${parsedHours}h focused study session`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));

    showToast(`Logged ${parsedHours} learning hour${parsedHours === 1 ? '' : 's'}!`);
  };

  const updateProfile = (updates) => {
    updateCurrentStudent((student) => ({
      ...student,
      ...updates,
      activities: [
        {
          id: `act-${Date.now()}`,
          text: 'Updated student profile & learning goals',
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));
    showToast('Student profile saved successfully');
  };

  const allCourses = useMemo(
    () => [...customCourses.map(ensureCourseLmsData), ...INITIAL_COURSES],
    [customCourses]
  );

  const toggleCourseEnrollment = (courseId) => {
    const course = allCourses.find((c) => c.id === courseId);
    if (!course || !currentStudent) return;

    const enrolledIds = currentStudent.enrolledCourseIds || [];
    const isEnrolled = enrolledIds.includes(courseId);

    updateCurrentStudent((student) => {
      const currentEnrolled = student.enrolledCourseIds || [];
      const nextEnrolled = isEnrolled
        ? currentEnrolled.filter((id) => id !== courseId)
        : [...currentEnrolled, courseId];

      const actionText = isEnrolled
        ? `Unenrolled from "${course.title}"`
        : course.pricingType === 'Paid'
          ? `Purchased & enrolled in "${course.title}" ($${course.price})`
          : `Enrolled in free course "${course.title}"`;

      return {
        ...student,
        enrolledCourseIds: nextEnrolled,
        activities: [
          { id: `act-${Date.now()}`, text: actionText, time: 'Just now' },
          ...student.activities,
        ].slice(0, 12),
      };
    });

    showToast(
      isEnrolled
        ? `Removed "${course.title}" from your courses`
        : course.pricingType === 'Paid'
          ? `Unlocked "${course.title}"! Enjoy your video lectures.`
          : `Enrolled in "${course.title}"!`
    );
  };

  const toggleLectureWatched = (courseId, lectureId) => {
    const course = allCourses.find((c) => c.id === courseId);
    const lecture = course?.lectures.find((l) => l.id === lectureId);
    if (!course || !lecture || !currentStudent) return;

    const watchedIds = currentStudent.watchedLectureIds || [];
    const isWatched = watchedIds.includes(lectureId);

    updateCurrentStudent((student) => {
      const currentWatched = student.watchedLectureIds || [];
      const nextWatched = isWatched
        ? currentWatched.filter((id) => id !== lectureId)
        : [...currentWatched, lectureId];

      const nextHours = isWatched
        ? Math.max(0, Number((student.hoursLogged - 0.5).toFixed(2)))
        : Number((student.hoursLogged + 0.5).toFixed(2));

      return {
        ...student,
        watchedLectureIds: nextWatched,
        hoursLogged: nextHours,
        activities: [
          {
            id: `act-${Date.now()}`,
            text: isWatched
              ? `Unmarked lecture "${lecture.title}"`
              : `Watched "${lecture.title}" (${course.title})`,
            time: 'Just now',
          },
          ...student.activities,
        ].slice(0, 12),
      };
    });

    if (!isWatched) {
      showToast(`Lecture completed: ${lecture.title}`);
    }
  };

  const downloadStudyMaterial = (courseTitle, material) => {
    if (!material) return;
    const blob = new Blob([material.content || `${material.title}\nCourse: ${courseTitle}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = material.fileName || 'study-material.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (currentStudent) {
      updateCurrentStudent((student) => {
        const prevDownloads = student.downloadedMaterialIds || [];
        const nextDownloads = prevDownloads.includes(material.id)
          ? prevDownloads
          : [...prevDownloads, material.id];

        return {
          ...student,
          downloadedMaterialIds: nextDownloads,
          activities: [
            {
              id: `act-${Date.now()}`,
              text: `Downloaded "${material.title}" from ${courseTitle}`,
              time: 'Just now',
            },
            ...student.activities,
          ].slice(0, 12),
        };
      });
    }

    showToast(`Downloaded ${material.fileName || material.title}`);
  };

  const createCustomCourse = (payload) => {
    const id = `course-custom-${Date.now()}`;
    const isPaid = payload.pricingType === 'Paid';
    const newCourse = {
      id,
      isCustom: true,
      title: payload.title.trim(),
      category: payload.category,
      level: payload.level,
      pricingType: isPaid ? 'Paid' : 'Free',
      price: isPaid ? Math.max(1, Number(payload.price) || 19) : 0,
      instructor: payload.instructor.trim() || currentStudent?.fullName || 'SkillSphere Instructor',
      rating: 5.0,
      studentsCount: 1,
      duration: payload.lectureDuration.trim() || '1h 15m',
      tagline: payload.tagline.trim(),
      description:
        payload.description.trim() ||
        'Custom course created in SkillSphere Course Management with structured lectures and study resources.',
      outcomes: [
        'Apply practical concepts with guided video lecture walkthroughs',
        'Download study notes and practice checklists for offline review',
      ],
      lectures: [
        {
          id: `lec-custom-${Date.now()}`,
          title: `1. ${payload.lectureTitle.trim() || 'Course Kickoff & Core Concepts'}`,
          duration: payload.lectureDuration.trim() || '15:00',
          summary: payload.tagline.trim(),
          keyPoints: [
            'Foundational overview and real-world student workflow',
            'Hands-on walkthrough and key implementation takeaways',
          ],
        },
      ],
      materials: [
        {
          id: `mat-custom-${Date.now()}`,
          title: payload.materialTitle.trim() || `${payload.title.trim()} Study Guide`,
          format: 'Study Guide (.txt)',
          size: '18 KB',
          fileName: `${payload.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-notes.txt`,
          content: `SKILLSPHERE STUDY MATERIAL\nCourse: ${payload.title.trim()}\nCategory: ${payload.category}\nInstructor: ${payload.instructor.trim() || 'SkillSphere Mentor'}\n\nOverview:\n${payload.tagline.trim()}\n\nNotes:\n${payload.description.trim() || 'Review the lecture key points and practice exercises.'}`,
        },
      ],
    };

    setCustomCourses((prev) => [newCourse, ...prev]);
    if (currentStudent) {
      updateCurrentStudent((student) => ({
        ...student,
        enrolledCourseIds: [...(student.enrolledCourseIds || []), id],
        activities: [
          {
            id: `act-${Date.now()}`,
            text: `Created & published custom course "${newCourse.title}"`,
            time: 'Just now',
          },
          ...student.activities,
        ].slice(0, 12),
      }));
    }
    showToast(`Created course "${newCourse.title}"`);
    return newCourse;
  };

  const deleteCustomCourse = (courseId) => {
    const target = customCourses.find((c) => c.id === courseId);
    if (!target) return;
    setCustomCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (currentStudent) {
      updateCurrentStudent((student) => ({
        ...student,
        enrolledCourseIds: (student.enrolledCourseIds || []).filter((id) => id !== courseId),
      }));
    }
    showToast(`Deleted custom course "${target.title}"`);
  };

  const saveAssessmentResult = ({ topicId, topicTitle, scorePercent, correctCount, totalCount, levelEarned }) => {
    if (!currentStudent) return;
    const entry = {
      id: `assess-${Date.now()}`,
      topicId,
      topicTitle,
      scorePercent,
      correctCount,
      totalCount,
      levelEarned,
      date: 'Just now',
    };

    updateCurrentStudent((student) => ({
      ...student,
      assessmentResults: [entry, ...(student.assessmentResults || [])].slice(0, 15),
      hoursLogged: Number((student.hoursLogged + 0.25).toFixed(2)),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Scored ${scorePercent}% (${levelEarned}) in ${topicTitle} AI Assessment`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));

    showToast(`AI Assessment saved: ${scorePercent}% (${levelEarned})`);
  };

  const saveCourseNote = (courseId, noteText) => {
    const course = allCourses.find((c) => c.id === courseId);
    if (!course || !currentStudent) return;
    updateCurrentStudent((student) => ({
      ...student,
      studentCourseNotes: {
        ...(student.studentCourseNotes || {}),
        [courseId]: noteText,
      },
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Saved study notes for "${course.title}"`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));
    showToast('Course notes saved!');
  };

  const downloadCoursePdf = (course) => {
    if (!course || !currentStudent) return;
    const personalNotes = (currentStudent.studentCourseNotes || {})[course.id] || '';
    const fileName = downloadCourseNotesPdf({
      course,
      studentName: currentStudent.fullName,
      personalNotes,
    });

    updateCurrentStudent((student) => {
      const prevIds = student.downloadedPdfCourseIds || [];
      const nextIds = prevIds.includes(course.id) ? prevIds : [...prevIds, course.id];
      return {
        ...student,
        downloadedPdfCourseIds: nextIds,
        activities: [
          {
            id: `act-${Date.now()}`,
            text: `Downloaded PDF study notes for "${course.title}"`,
            time: 'Just now',
          },
          ...student.activities,
        ].slice(0, 12),
      };
    });

    showToast(`Downloaded ${fileName}`);
  };

  const submitCourseAssignment = (courseId, assignmentId, submissionText) => {
    const course = allCourses.find((c) => c.id === courseId);
    const assignment = course?.assignments?.find((a) => a.id === assignmentId);
    if (!course || !assignment || !currentStudent || !submissionText.trim()) return;

    updateCurrentStudent((student) => ({
      ...student,
      submittedAssignments: {
        ...(student.submittedAssignments || {}),
        [assignmentId]: {
          submissionText: submissionText.trim(),
          submittedAt: 'Just now',
          status: 'Submitted & Verified',
        },
      },
      hoursLogged: Number((student.hoursLogged + 0.5).toFixed(2)),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Submitted "${assignment.title}" in ${course.title}`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));

    showToast(`Submitted ${assignment.title}!`);
  };

  const submitCourseQuiz = (courseId, scorePercent, correctCount, totalCount) => {
    const course = allCourses.find((c) => c.id === courseId);
    if (!course || !currentStudent) return;
    const passed = scorePercent >= 60;

    updateCurrentStudent((student) => ({
      ...student,
      courseQuizScores: {
        ...(student.courseQuizScores || {}),
        [courseId]: {
          scorePercent,
          correctCount,
          totalCount,
          passed,
          completedAt: 'Just now',
        },
      },
      hoursLogged: Number((student.hoursLogged + 0.25).toFixed(2)),
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `${passed ? 'Passed' : 'Attempted'} online quiz in "${course.title}" (${scorePercent}%)`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));

    showToast(
      passed
        ? `Quiz passed with ${scorePercent}%!`
        : `Quiz completed (${scorePercent}%). Score 60%+ to pass!`
    );
  };

  const getCourseCompletion = (course) => {
    if (!course || !currentStudent) {
      return {
        isEnrolled: false,
        watchedCount: 0,
        totalLectures: 0,
        hasNotesOrPdf: false,
        submittedCount: 0,
        totalAssignments: 0,
        quizResult: null,
        overallPercent: 0,
      };
    }

    const isEnrolled = (currentStudent.enrolledCourseIds || []).includes(course.id);
    const lectures = course.lectures || [];
    const watchedCount = lectures.filter((l) =>
      (currentStudent.watchedLectureIds || []).includes(l.id)
    ).length;

    const noteText = ((currentStudent.studentCourseNotes || {})[course.id] || '').trim();
    const pdfDownloaded = (currentStudent.downloadedPdfCourseIds || []).includes(course.id);
    const hasNotesOrPdf = Boolean(noteText) || pdfDownloaded;

    const assignments = course.assignments || [];
    const submittedMap = currentStudent.submittedAssignments || {};
    const submittedCount = assignments.filter((a) => Boolean(submittedMap[a.id])).length;

    const quizResult = (currentStudent.courseQuizScores || {})[course.id] || null;
    const quizPassed = Boolean(quizResult?.passed);

    let score = 0;
    if (isEnrolled) score += 15;
    if (lectures.length > 0) score += (watchedCount / lectures.length) * 35;
    if (hasNotesOrPdf) score += 15;
    if (assignments.length > 0) score += (submittedCount / assignments.length) * 20;
    if (quizPassed) score += 15;

    return {
      isEnrolled,
      watchedCount,
      totalLectures: lectures.length,
      pdfDownloaded,
      hasNotesOrPdf,
      submittedCount,
      totalAssignments: assignments.length,
      quizResult,
      quizPassed,
      overallPercent: Math.min(100, Math.round(score)),
    };
  };

  const generateCourseCertificate = (course) => {
    if (!course || !currentStudent) return null;
    const existing = (currentStudent.certificates || []).find(
      (c) => c.courseId === course.id
    );
    if (existing) {
      showToast(`Certificate ${existing.verificationId} is already issued!`);
      return existing;
    }

    const catCode = course.category
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 4)
      .toUpperCase()
      .padEnd(4, 'X');
    const randHex = Math.random().toString(16).slice(2, 8).toUpperCase();
    const year = new Date().getFullYear();
    const verificationId = `SS-${year}-${catCode}-${randHex}`;

    const newCert = {
      id: `cert-${Date.now()}`,
      courseId: course.id,
      courseTitle: course.title,
      category: course.category,
      instructor: course.instructor,
      studentName: currentStudent.fullName,
      studentEmail: currentStudent.email,
      issuedAt: new Date().toISOString().slice(0, 10),
      verificationId,
      completionPercent: 100,
    };

    updateCurrentStudent((student) => ({
      ...student,
      certificates: [newCert, ...(student.certificates || [])],
      activities: [
        {
          id: `act-${Date.now()}`,
          text: `Generated Course Completion Certificate (${verificationId}) for "${course.title}"`,
          time: 'Just now',
        },
        ...student.activities,
      ].slice(0, 12),
    }));

    showToast(`Certificate issued! ID: ${verificationId}`);
    return newCert;
  };

  const downloadCertificateAsPdf = (certificate) => {
    if (!certificate) return;
    const fileName = downloadCertificatePdf(certificate);
    showToast(`Downloaded ${fileName}`);
  };

  const verifyCertificateById = (rawId) => {
    const query = String(rawId || '').trim().toUpperCase();
    if (!query) return null;
    for (const student of students) {
      const match = (student.certificates || []).find(
        (c) => c.verificationId.toUpperCase() === query
      );
      if (match) return match;
    }
    return null;
  };

  const derivedStats = useMemo(() => {
    if (!currentStudent) {
      return {
        selectedSkills: [],
        totalModulesInSelected: 0,
        completedInSelected: 0,
        overallProgressPercent: 0,
        completedSkillsCount: 0,
        achievements: [],
      };
    }

    const selectedSkills = SKILLS_CATALOG.filter((skill) =>
      currentStudent.selectedSkillIds.includes(skill.id)
    ).map((skill) => {
      const total = skill.modules.length;
      const completed = skill.modules.filter((m) =>
        currentStudent.completedModuleIds.includes(m.id)
      ).length;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      const nextModule = skill.modules.find(
        (m) => !currentStudent.completedModuleIds.includes(m.id)
      );
      return {
        ...skill,
        totalModules: total,
        completedModules: completed,
        progressPercent: percent,
        nextModule,
      };
    });

    const totalModulesInSelected = selectedSkills.reduce((sum, s) => sum + s.totalModules, 0);
    const completedInSelected = selectedSkills.reduce((sum, s) => sum + s.completedModules, 0);
    const overallProgressPercent =
      totalModulesInSelected > 0
        ? Math.round((completedInSelected / totalModulesInSelected) * 100)
        : 0;
    const completedSkillsCount = selectedSkills.filter((s) => s.progressPercent === 100).length;

    const badgeContext = {
      selectedSkillIds: currentStudent.selectedSkillIds,
      completedModuleIds: currentStudent.completedModuleIds,
      totalHoursLogged: currentStudent.hoursLogged,
      completedSkillsCount,
    };

    const achievements = ACHIEVEMENT_DEFINITIONS.map((def) => ({
      ...def,
      unlocked: def.check(badgeContext),
    }));

    const enrolledCourses = allCourses.filter((c) =>
      (currentStudent.enrolledCourseIds || []).includes(c.id)
    );
    const watchedLecturesCount = (currentStudent.watchedLectureIds || []).length;

    return {
      selectedSkills,
      totalModulesInSelected,
      completedInSelected,
      overallProgressPercent,
      completedSkillsCount,
      achievements,
      enrolledCourses,
      watchedLecturesCount,
    };
  }, [currentStudent, allCourses]);

  const value = {
    currentStudent,
    allCourses,
    derivedStats,
    toastMessage,
    registerStudent,
    loginStudent,
    loginDemoStudent,
    logoutStudent,
    toggleSkillSelection,
    toggleModuleCompletion,
    logStudySession,
    updateProfile,
    toggleCourseEnrollment,
    toggleLectureWatched,
    downloadStudyMaterial,
    createCustomCourse,
    deleteCustomCourse,
    saveAssessmentResult,
    saveCourseNote,
    downloadCoursePdf,
    submitCourseAssignment,
    submitCourseQuiz,
    getCourseCompletion,
    generateCourseCertificate,
    downloadCertificateAsPdf,
    verifyCertificateById,
  };

  return <SkillSphereContext.Provider value={value}>{children}</SkillSphereContext.Provider>;
}

export function useSkillSphere() {
  const ctx = useContext(SkillSphereContext);
  if (!ctx) {
    throw new Error('useSkillSphere must be used inside SkillSphereProvider');
  }
  return ctx;
}
