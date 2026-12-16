import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  ExternalLink,
  Fingerprint,
  GitBranch,
  Github,
  Layers,
  Mic,
  Sparkles,
  X,
} from 'lucide-react';
import { profile, ProjectItem } from '../data';

const CATEGORIES = ['All', 'Full Stack', 'AI', 'Security'];

const BENTO_SPANS = [7, 5, 5, 7, 4, 4, 4];

function ProjectPreview({ project }: { project: ProjectItem }) {
  const accent = `hsl(${project.hue} 85% 65%)`;
  const soft = `hsl(${project.hue} 85% 65% / 0.14)`;

  const renderVisual = () => {
    switch (project.id) {
      case 'vaani-ai':
        return (
          <div className="pv-inner pv-voice">
            <div className="pv-chip" style={{ borderColor: accent, color: accent }}>
              <Mic size={13} /> HI · EN · Hinglish
            </div>
            <div className="pv-bars" aria-hidden="true">
              {[24, 44, 62, 36, 72, 48, 56, 30, 64, 40].map((h, idx) => (
                <span
                  key={idx}
                  style={{ height: `${h}%`, background: accent }}
                />
              ))}
            </div>
            <div className="pv-caption">STT → LLM → TTS Pipeline</div>
          </div>
        );

      case 'tasknova':
        return (
          <div className="pv-inner pv-list">
            <div className="pv-chip" style={{ borderColor: accent, color: accent }}>
              <Sparkles size={13} /> NLP · Web Speech
            </div>
            <div className="pv-rows" aria-hidden="true">
              <div className="pv-row">
                <span className="pv-dot" style={{ background: accent }} />
                <span className="pv-bar w80" />
              </div>
              <div className="pv-row">
                <span className="pv-dot" style={{ background: accent }} />
                <span className="pv-bar w60" />
              </div>
              <div className="pv-row">
                <span className="pv-dot" style={{ background: accent }} />
                <span className="pv-bar w70" />
              </div>
            </div>
          </div>
        );

      case 'secure-mfa':
        return (
          <div className="pv-inner pv-center">
            <div className="pv-ring" style={{ borderColor: accent, background: soft }}>
              <Fingerprint size={28} style={{ color: accent }} />
            </div>
            <div className="pv-caption">Password + WebAuthn Biometric</div>
          </div>
        );

      case 'careerbridge':
        return (
          <div className="pv-inner pv-arch">
            <div className="pv-node" style={{ borderColor: accent }}>
              Client UI
            </div>
            <span className="pv-line" style={{ background: accent }} />
            <div className="pv-node" style={{ borderColor: accent, background: soft }}>
              <GitBranch size={13} /> API
            </div>
            <span className="pv-line" style={{ background: accent }} />
            <div className="pv-node" style={{ borderColor: accent }}>
              Server
            </div>
          </div>
        );

      case 'skillnest':
        return (
          <div className="pv-inner pv-center">
            <div className="pv-ring" style={{ borderColor: accent, background: soft }}>
              <BookOpen size={24} style={{ color: accent }} />
            </div>
            <div className="pv-caption">Structured Learning Platform</div>
          </div>
        );

      case 'mojito-tracker':
        return (
          <div className="pv-inner pv-chart">
            <div className="pv-chip" style={{ borderColor: accent, color: accent }}>
              <BarChart3 size={13} /> React + Vite
            </div>
            <div className="pv-cols" aria-hidden="true">
              {[42, 68, 54, 86, 62, 74].map((h, idx) => (
                <span key={idx} style={{ height: `${h}%`, background: accent }} />
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="pv-inner pv-center">
            <div className="pv-ring" style={{ borderColor: accent, background: soft }}>
              <Layers size={24} style={{ color: accent }} />
            </div>
            <div className="pv-caption">{project.tag}</div>
          </div>
        );
    }
  };

  return (
    <div
      className="proj-thumb"
      style={{
        background: `radial-gradient(circle at 80% 20%, ${soft}, rgba(255,255,255,0.015) 70%)`,
      }}
    >
      {renderVisual()}
    </div>
  );
}

export function Projects() {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const visibleProjects = profile.projects.filter(
    (proj) => filter === 'All' || proj.cats.includes(filter)
  );

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <section id="projects">
      <span className="eyebrow">03 · Selected Work</span>
      <h2>Featured Projects</h2>
      <p className="lead">
        Full-stack web platforms, voice &amp; NLP assistants, and security systems.
      </p>

      <div className="tabs" role="tablist" aria-label="Filter projects by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            className={filter === cat ? 'on' : undefined}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={filter === 'All' ? 'bento-grid' : 'grid'}>
        {visibleProjects.map((proj, index) => {
          const span = filter === 'All' ? BENTO_SPANS[index] ?? 4 : undefined;
          const githubUrl = proj.github || profile.github;

          return (
            <motion.article
              layout
              key={proj.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: index * 0.04 }}
              className={`card proj-card ${span ? `span-${span}` : ''}`}
              style={{ ['--h' as string]: proj.hue }}
              onClick={() => setSelected(proj)}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelected(proj);
                }
              }}
              aria-label={`Inspect ${proj.name}`}
            >
              <ProjectPreview project={proj} />

              <div className="proj-body">
                <div className="proj-top">
                  <span className="when" style={{ color: `hsl(${proj.hue} 90% 72%)` }}>
                    {proj.tag}
                  </span>
                </div>

                <h3>{proj.name}</h3>
                <p className="proj-summary">{proj.summary}</p>

                <div className="pills">
                  {proj.stack.map((tech) => (
                    <span className="pill" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="proj-actions">
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="proj-btn"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={
                      proj.github
                        ? `View ${proj.name} repository on GitHub`
                        : `View Rashi's GitHub profile for ${proj.name}`
                    }
                  >
                    <Github size={14} />
                    {proj.github ? 'GitHub Repo' : 'GitHub'}
                  </a>

                  {proj.demoUrl && (
                    <a
                      href={proj.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="proj-btn primary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Live Demo <ExternalLink size={13} />
                    </a>
                  )}

                  <span className="proj-more">
                    Details <ArrowUpRight size={14} />
                  </span>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              className="modal-card"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{ borderTop: `3px solid hsl(${selected.hue} 90% 60%)` }}
            >
              <div className="modal-head">
                <div>
                  <span
                    className="when"
                    style={{ color: `hsl(${selected.hue} 90% 72%)` }}
                  >
                    {selected.tag}
                  </span>
                  <h3 id="project-modal-title">{selected.name}</h3>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSelected(null)}
                  aria-label="Close project details"
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginTop: 16 }}>
                <ProjectPreview project={selected} />
              </div>

              <ul className="modal-list">
                {selected.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className="pills">
                {selected.stack.map((tech) => (
                  <span className="pill" key={tech}>
                    {tech}
                  </span>
                ))}
              </div>

              <div className="btns" style={{ marginTop: 22 }}>
                <a
                  className="btn p"
                  href={selected.github || profile.github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github size={16} />
                  {selected.github ? 'View Repository' : 'View GitHub Profile'}
                  <ExternalLink size={14} />
                </a>
                {selected.demoUrl && (
                  <a
                    className="btn"
                    href={selected.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Live Demo
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
