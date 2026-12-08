function sanitizePdfText(input) {
  return String(input || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text, maxChars = 78) {
  const words = sanitizePdfText(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Builds a valid single-page PDF 1.4 Blob containing course study notes.
 */
export function downloadCourseNotesPdf({ course, studentName, personalNotes }) {
  const rawSections = [
    'SKILLSPHERE - COURSE STUDY NOTES & PDF PACKET',
    '====================================================================',
    `Course: ${course.title}`,
    `Category: ${course.category}  |  Level: ${course.level}  |  Instructor: ${course.instructor}`,
    `Student: ${studentName}  |  Date: ${new Date().toISOString().slice(0, 10)}`,
    '',
    'COURSE OVERVIEW',
    course.tagline,
    course.description,
    '',
    'KEY LEARNING OUTCOMES',
    ...(course.outcomes || []).map((o, idx) => `${idx + 1}. ${o}`),
    '',
    'VIDEO LECTURE SUMMARY NOTES',
    ...(course.lectures || []).flatMap((lec) => [
      `* ${lec.title} (${lec.duration})`,
      `  ${lec.summary}`,
    ]),
    '',
    'PERSONAL STUDENT NOTES',
    personalNotes?.trim()
      ? personalNotes.trim()
      : 'No custom notes added yet. Write your takeaways in SkillSphere Notes & PDF tab!',
  ];

  const wrappedLines = rawSections.flatMap((line) =>
    line === '' ? [''] : wrapLine(line, 80)
  );

  // Keep lines within page height cleanly
  const visibleLines = wrappedLines.slice(0, 48);

  const streamOps = ['BT', '/F1 10 Tf', '50 755 Td', '14 TL'];
  visibleLines.forEach((line, idx) => {
    const safe = sanitizePdfText(line);
    if (idx === 0) {
      streamOps.push(`(${safe}) Tj`);
    } else {
      streamOps.push(`T* (${safe}) Tj`);
    }
  });
  streamOps.push('ET');
  const contentStream = streamOps.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    const off = String(offsets[i]).padStart(10, '0');
    pdf += `${off} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = course.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const fileName = `${slug}-study-notes.pdf`;
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}


/**
 * Builds and downloads a landscape (792 x 612) PDF 1.4 Course Completion Certificate.
 */
export function downloadCertificatePdf(certificate) {
  const safeTitle = sanitizePdfText(certificate.courseTitle);
  const safeName = sanitizePdfText(certificate.studentName);
  const safeInstructor = sanitizePdfText(certificate.instructor);
  const safeCategory = sanitizePdfText(certificate.category);
  const safeDate = sanitizePdfText(certificate.issuedAt);
  const safeId = sanitizePdfText(certificate.verificationId);

  const ops = [
    // Outer indigo border & inner gold accent border
    '0.31 0.27 0.90 RG 4 w 24 24 744 564 re S',
    '0.96 0.62 0.04 RG 1.5 w 36 36 720 540 re S',
    // Top decorative header bar
    '0.06 0.09 0.16 rg 36 492 720 84 re f',
    // Header text in white
    'BT /F1 11 Tf 0.65 0.71 0.99 rg 305 546 Td (SKILLSPHERE LEARNING PLATFORM) Tj ET',
    'BT /F1 22 Tf 1 1 1 rg 215 515 Td (CERTIFICATE OF COMPLETION) Tj ET',
    // Body copy
    'BT /F1 12 Tf 0.28 0.33 0.41 rg 295 446 Td (THIS IS PROUDLY PRESENTED TO) Tj ET',
    `BT /F1 28 Tf 0.06 0.09 0.16 rg 180 400 Td (${safeName}) Tj ET`,
    '0.80 0.84 0.90 RG 1 w 160 384 m 632 384 l S',
    'BT /F1 12 Tf 0.28 0.33 0.41 rg 205 352 Td (for successfully completing all video lectures, notes, assignments,) Tj ET',
    'BT /F1 12 Tf 0.28 0.33 0.41 rg 255 334 Td (and online quizzes for the course) Tj ET',
    `BT /F1 18 Tf 0.31 0.27 0.90 rg 130 288 Td (${safeTitle}) Tj ET`,
    `BT /F1 11 Tf 0.39 0.45 0.55 rg 300 262 Td (Category: ${safeCategory}  |  Completion: 100%) Tj ET`,
    // Footer signatures & verification box
    '0.88 0.91 0.95 rg 64 76 664 96 re f',
    '0.80 0.84 0.90 RG 1 w 64 76 664 96 re S',
    `BT /F1 11 Tf 0.06 0.09 0.16 rg 92 136 Td (Instructor: ${safeInstructor}) Tj ET`,
    `BT /F1 10 Tf 0.39 0.45 0.55 rg 92 114 Td (Issue Date: ${safeDate}) Tj ET`,
    `BT /F1 11 Tf 0.31 0.27 0.90 rg 430 136 Td (Verification ID: ${safeId}) Tj ET`,
    'BT /F1 9 Tf 0.04 0.47 0.34 rg 430 114 Td (Status: VERIFIED AUTHENTIC ON SKILLSPHERE) Tj ET',
  ];

  const contentStream = ops.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 792 612] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i += 1) {
    const off = String(offsets[i]).padStart(10, '0');
    pdf += `${off} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const fileName = `SkillSphere-Certificate-${safeId}.pdf`;
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return fileName;
}
