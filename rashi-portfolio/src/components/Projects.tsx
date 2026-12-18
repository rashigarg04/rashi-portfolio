import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, X } from 'lucide-react';
import { profile, ProjectItem } from '../data';

const CATEGORIES = ['All', 'Full Stack', 'AI', 'Security'];
const BENTO_SPANS = [7, 5, 4, 4, 4, 4, 4, 4];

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
        Full-stack platforms, multilingual AI assistants, and security systems built
        with modern web technologies.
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
              <div className="proj-media">
                <img
                  src={proj.image}
                  alt={`${proj.name} preview`}
                  width={1200}
                  height={750}
                  loading="lazy"
                  decoding="async"
                />
                <div className="proj-media-overlay" aria-hidden="true" />
              </div>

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
                  {proj.demoUrl && (
                    <a
                      href={proj.demoUrl}
                      target={proj.demoUrl === '#' ? undefined : '_blank'}
                      rel={proj.demoUrl === '#' ? undefined : 'noreferrer'}
                      className="proj-btn primary"
                      title={
                        proj.demoUrl === '#'
                          ? 'Add your live demo URL in shared/profile.json'
                          : undefined
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (proj.demoUrl === '#') {
                          e.preventDefault();
                          setSelected(proj);
                        }
                      }}
                    >
                      Live Demo <ExternalLink size={13} />
                    </a>
                  )}

                  {proj.github && (
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="proj-btn"
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`View ${proj.name} on GitHub`}
                    >
                      <Github size={14} />
                      GitHub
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

              <div className="modal-media">
                <img
                  src={selected.image}
                  alt={`${selected.name} preview`}
                  width={1200}
                  height={750}
                />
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

              {(selected.demoUrl || selected.github) && (
                <div className="btns" style={{ marginTop: 22 }}>
                  {selected.demoUrl && (
                    <a
                      className="btn p"
                      href={selected.demoUrl}
                      target={selected.demoUrl === '#' ? undefined : '_blank'}
                      rel={selected.demoUrl === '#' ? undefined : 'noreferrer'}
                      onClick={(e) => {
                        if (selected.demoUrl === '#') {
                          e.preventDefault();
                        }
                      }}
                    >
                      Live Demo
                      <ExternalLink size={14} />
                    </a>
                  )}
                  {selected.github && (
                    <a
                      className={`btn ${selected.demoUrl ? '' : 'p'}`}
                      href={selected.github}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Github size={16} />
                      View Repository
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
