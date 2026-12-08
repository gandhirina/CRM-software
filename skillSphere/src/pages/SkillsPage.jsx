import { useMemo, useState } from 'react';
import { useSkillSphere } from '../context/SkillSphereContext';
import { SKILL_CATEGORIES, SKILLS_CATALOG } from '../data/skillsCatalog';
import { CheckIcon, PlusIcon, SearchIcon } from '../components/Icons';

export default function SkillsPage() {
  const { currentStudent, toggleSkillSelection } = useSkillSphere();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [previewSkill, setPreviewSkill] = useState(null);

  const filteredSkills = useMemo(() => {
    return SKILLS_CATALOG.filter((skill) => {
      const matchesCat = selectedCategory === 'All' || skill.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || skill.level === selectedLevel;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        skill.title.toLowerCase().includes(q) ||
        skill.tagline.toLowerCase().includes(q) ||
        skill.category.toLowerCase().includes(q);
      return matchesCat && matchesLevel && matchesSearch;
    });
  }, [searchQuery, selectedCategory, selectedLevel]);

  return (
    <div>
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="card-title">Curate Your Skill Stack</h2>
            <p className="card-subtitle">
              Choose the skills that match your academic interests and target career. Currently enrolled in{' '}
              <strong>{currentStudent.selectedSkillIds.length}</strong> track
              {currentStudent.selectedSkillIds.length === 1 ? '' : 's'}.
            </p>
          </div>
          <div style={{ minWidth: 160 }}>
            <select
              aria-label="Filter by difficulty"
              className="form-select"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="All Levels">Open / All Levels</option>
            </select>
          </div>
        </div>

        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              className="form-input"
              placeholder="Search React, Python, SQL, AI, UI/UX..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="pill-group">
            {SKILL_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredSkills.length === 0 ? (
        <div className="empty-state">
          <h3>No matching skills found</h3>
          <p>Try clearing your search or choosing another category filter.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSelectedLevel('All');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="skills-grid">
          {filteredSkills.map((skill) => {
            const isEnrolled = currentStudent.selectedSkillIds.includes(skill.id);
            const completedCount = skill.modules.filter((m) =>
              currentStudent.completedModuleIds.includes(m.id)
            ).length;

            return (
              <article
                key={skill.id}
                data-category={skill.category}
                className={`skill-catalog-card ${isEnrolled ? 'enrolled' : ''}`}
              >
                <div>
                  <div className="skill-card-head">
                    <span className="badge badge-indigo">{skill.category}</span>
                    <span className="badge badge-slate">{skill.level}</span>
                  </div>
                  <h3 className="skill-card-title">{skill.title}</h3>
                  <p className="skill-card-line">{skill.tagline}</p>

                  <div className="skill-meta-row">
                    <span>{skill.modules.length} modules</span>
                    <span>•</span>
                    <span>~{skill.estimatedHours} hrs</span>
                    {isEnrolled && (
                      <>
                        <span>•</span>
                        <span style={{ color: '#047857', fontWeight: 600 }}>
                          {completedCount}/{skill.modules.length} done
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="skill-card-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${isEnrolled ? 'btn-success-soft' : 'btn-primary'}`}
                    style={{ flex: 1 }}
                    onClick={() => toggleSkillSelection(skill.id)}
                  >
                    {isEnrolled ? (
                      <>
                        <CheckIcon />
                        Selected
                      </>
                    ) : (
                      <>
                        <PlusIcon size={14} />
                        Select Skill
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPreviewSkill(skill)}
                  >
                    Syllabus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Syllabus Preview Modal */}
      {previewSkill && (
        <div className="modal-backdrop" onClick={() => setPreviewSkill(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="badge badge-indigo" style={{ marginBottom: 8 }}>
                  {previewSkill.category} • {previewSkill.level}
                </span>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{previewSkill.title}</h2>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setPreviewSkill(null)}
              >
                Close
              </button>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
              {previewSkill.tagline}
            </p>
            <p
              style={{
                fontSize: '0.85rem',
                color: 'var(--brand-primary)',
                background: 'var(--brand-primary-soft)',
                padding: '10px 12px',
                borderRadius: 10,
                marginBottom: 18,
              }}
            >
              <strong>Outcome:</strong> {previewSkill.outcome}
            </p>

            <h4 style={{ fontSize: '0.92rem', marginBottom: 10 }}>
              Course Modules ({previewSkill.modules.length})
            </h4>
            <div style={{ display: 'grid', gap: 8, marginBottom: 20 }}>
              {previewSkill.modules.map((mod, idx) => (
                <div
                  key={mod.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-color)',
                    fontSize: '0.86rem',
                  }}
                >
                  <span>
                    <strong>{idx + 1}.</strong> {mod.title}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    {mod.duration}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className={`btn ${
                currentStudent.selectedSkillIds.includes(previewSkill.id)
                  ? 'btn-danger-soft'
                  : 'btn-primary'
              }`}
              style={{ width: '100%' }}
              onClick={() => {
                toggleSkillSelection(previewSkill.id);
                setPreviewSkill(null);
              }}
            >
              {currentStudent.selectedSkillIds.includes(previewSkill.id)
                ? 'Remove from My Learning'
                : 'Add Skill to My Learning'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
