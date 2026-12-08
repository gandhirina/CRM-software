import { useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import {
  CheckCircleIcon,
  DownloadIcon,
  SearchIcon,
  SparklesIcon,
  TrophyIcon,
} from '../components/Icons';

export default function CertificatesPage({ onOpenLms }) {
  const {
    currentStudent,
    allCourses,
    getCourseCompletion,
    generateCourseCertificate,
    downloadCertificateAsPdf,
    verifyCertificateById,
  } = useSkillSphere();

  const certificates = currentStudent.certificates || [];

  const [verifyInput, setVerifyInput] = useState(
    certificates[0]?.verificationId || ''
  );
  const [verifyOutcome, setVerifyOutcome] = useState(null); // { checked: true, cert: object | null }
  const [previewCert, setPreviewCert] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const coursesWithStatus = allCourses.map((course) => {
    const completion = getCourseCompletion(course);
    const issuedCert = certificates.find((c) => c.courseId === course.id) || null;
    return {
      course,
      completion,
      issuedCert,
    };
  });

  const readyToClaimCount = coursesWithStatus.filter(
    (item) => item.completion.overallPercent === 100 && !item.issuedCert
  ).length;

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    const found = verifyCertificateById(verifyInput);
    setVerifyOutcome({ checked: true, query: verifyInput.trim(), cert: found });
  };

  const handleCopyId = (id) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(id).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  return (
    <div>
      {/* KPI Strip */}
      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <div className="stat-card">
          <div className="stat-icon emerald">
            <TrophyIcon size={20} />
          </div>
          <div>
            <div className="stat-value">{certificates.length}</div>
            <div className="stat-label">Certificates Earned</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon indigo">
            <SparklesIcon size={20} />
          </div>
          <div>
            <div className="stat-value">{readyToClaimCount}</div>
            <div className="stat-label">Ready to Generate (100%)</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon sky">
            <CheckCircleIcon size={20} />
          </div>
          <div>
            <div className="stat-value">{certificates.length}</div>
            <div className="stat-label">Verified IDs Active</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <DownloadIcon size={20} />
          </div>
          <div>
            <div className="stat-value">PDF</div>
            <div className="stat-label">Printable Credentials</div>
          </div>
        </div>
      </div>

      {/* Certificate Verification ID Lookup */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="card-title">Certificate Verification ID Lookup</h2>
            <p className="card-subtitle">
              Verify any SkillSphere credential by entering its unique Certificate Verification ID.
            </p>
          </div>
        </div>

        <form onSubmit={handleVerifySubmit} className="ai-input-row" style={{ marginBottom: 12 }}>
          <div className="search-box" style={{ maxWidth: 'none' }}>
            <SearchIcon />
            <input
              type="text"
              className="form-input"
              placeholder="Enter Certificate Verification ID (e.g., SS-2026-UIUX-84F2A9)"
              value={verifyInput}
              onChange={(e) => setVerifyInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Verify Certificate ID
          </button>
        </form>

        {certificates.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Your active IDs:
            </span>
            {certificates.map((cert) => (
              <button
                key={cert.id}
                type="button"
                className="ai-chip-btn"
                onClick={() => {
                  setVerifyInput(cert.verificationId);
                  setVerifyOutcome({
                    checked: true,
                    query: cert.verificationId,
                    cert: verifyCertificateById(cert.verificationId),
                  });
                }}
              >
                {cert.verificationId}
              </button>
            ))}
          </div>
        )}

        {verifyOutcome?.checked && (
          <div
            className="ai-feedback-box"
            style={{
              marginTop: 14,
              background: verifyOutcome.cert ? '#f0fdf4' : '#fffbeb',
              borderColor: verifyOutcome.cert ? '#bbf7d0' : '#fde68a',
            }}
          >
            {verifyOutcome.cert ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 800, color: '#047857', marginBottom: 4 }}>
                    ✓ Verified Authentic Credential — {verifyOutcome.cert.verificationId}
                  </div>
                  <div style={{ fontSize: '0.86rem' }}>
                    Recipient: <strong>{verifyOutcome.cert.studentName}</strong> • Course:{' '}
                    <strong>{verifyOutcome.cert.courseTitle}</strong> • Issued:{' '}
                    <strong>{verifyOutcome.cert.issuedAt}</strong> • Instructor:{' '}
                    <strong>{verifyOutcome.cert.instructor}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setPreviewCert(verifyOutcome.cert)}
                >
                  View Certificate
                </button>
              </div>
            ) : (
              <div>
                <strong>Not Found:</strong> No certificate matched ID{' '}
                <code>{verifyOutcome.query}</code>. Double-check the ID format (e.g.,{' '}
                <code>SS-2026-UIUX-84F2A9</code>).
              </div>
            )}
          </div>
        )}
      </div>

      {/* Earned Certificates Gallery */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">My Course Completion Certificates</h2>
            <p className="card-subtitle">
              Preview official credentials, copy your Verification ID, or download as printable PDF.
            </p>
          </div>
        </div>

        {certificates.length === 0 ? (
          <div className="empty-state">
            <h3>No certificates issued yet</h3>
            <p>
              Reach 100% completion in any Learning Management course below to generate your
              official certificate.
            </p>
          </div>
        ) : (
          <div className="certificates-grid">
            {certificates.map((cert) => (
              <div key={cert.id} className="cert-card">
                <div className="cert-card-ribbon">
                  <span>SKILLSPHERE VERIFIED</span>
                  <span>{cert.issuedAt}</span>
                </div>

                <div className="cert-card-body">
                  <div className="cert-seal-row">
                    <div className="cert-seal">
                      <TrophyIcon size={20} />
                    </div>
                    <span className="badge badge-indigo">{cert.category}</span>
                  </div>

                  <h3 className="cert-title">{cert.courseTitle}</h3>
                  <p className="cert-recipient">
                    Awarded to <strong>{cert.studentName}</strong> • Instructor: {cert.instructor}
                  </p>

                  <div className="cert-id-box">
                    <span>Verification ID</span>
                    <code>{cert.verificationId}</code>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCopyId(cert.verificationId)}
                    >
                      {copiedId === cert.verificationId ? 'Copied!' : 'Copy ID'}
                    </button>
                  </div>
                </div>

                <div className="cert-card-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setPreviewCert(cert)}
                  >
                    Preview Certificate
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => downloadCertificateAsPdf(cert)}
                  >
                    <DownloadIcon size={15} />
                    Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Certificate from Courses */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Generate Course Completion Certificate</h2>
            <p className="card-subtitle">
              Courses at 100% completion in Learning Management unlock instant certificate generation.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {coursesWithStatus.map(({ course, completion, issuedCert }) => (
            <div key={course.id} className="material-card" style={{ justifyContent: 'space-between' }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{course.title}</span>
                  <span className="badge badge-slate">{course.category}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="progress-track" style={{ maxWidth: 220 }}>
                    <div
                      className={`progress-fill ${completion.overallPercent === 100 ? 'success' : ''}`}
                      style={{ width: `${completion.overallPercent}%` }}
                    />
                  </div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {completion.overallPercent}% Complete
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {issuedCert ? (
                  <>
                    <span className="badge badge-emerald">Issued • {issuedCert.verificationId}</span>
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      onClick={() => downloadCertificateAsPdf(issuedCert)}
                    >
                      <DownloadIcon size={14} />
                      PDF
                    </button>
                  </>
                ) : completion.overallPercent === 100 ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const created = generateCourseCertificate(course);
                      if (created) setPreviewCert(created);
                    }}
                  >
                    <SparklesIcon size={14} />
                    Generate Certificate
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenLms(course.id)}
                  >
                    Finish in LMS →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Certificate Preview Modal */}
      {previewCert && (
        <div className="modal-backdrop" onClick={() => setPreviewCert(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: 740, padding: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cert-preview-frame">
              <div className="cert-preview-inner">
                <div className="cert-preview-top">
                  <div className="cert-seal" style={{ width: 46, height: 46 }}>
                    <TrophyIcon size={22} />
                  </div>
                  <div className="cert-preview-brand">SKILLSPHERE ACADEMY</div>
                  <h2 className="cert-preview-heading">Certificate of Completion</h2>
                </div>

                <div className="cert-preview-presented">THIS IS PROUDLY PRESENTED TO</div>
                <div className="cert-preview-name">{previewCert.studentName}</div>
                <p className="cert-preview-desc">
                  for successfully completing all video lectures, study notes, practical assignments,
                  and online quizzes for the course
                </p>
                <div className="cert-preview-course">{previewCert.courseTitle}</div>

                <div className="cert-preview-footer">
                  <div>
                    <div className="cert-sign-line">{previewCert.instructor}</div>
                    <div className="cert-sign-label">Course Instructor</div>
                  </div>
                  <div>
                    <div className="cert-sign-line">{previewCert.issuedAt}</div>
                    <div className="cert-sign-label">Date Issued</div>
                  </div>
                  <div>
                    <div className="cert-sign-line" style={{ color: 'var(--brand-primary)' }}>
                      {previewCert.verificationId}
                    </div>
                    <div className="cert-sign-label">Certificate Verification ID</div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setPreviewCert(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => downloadCertificateAsPdf(previewCert)}
              >
                <DownloadIcon size={16} />
                Download PDF Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
