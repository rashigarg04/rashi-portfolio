import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Eye, GraduationCap, School, X } from 'lucide-react';
import { CertificationItem, profile } from '../data';

const fade = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45 },
};

export function Education() {
  const { education, certifications } = profile;
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);

  useEffect(() => {
    if (!activeCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCert]);

  return (
    <section id="education">
      <span className="eyebrow">05 · Education</span>
      <h2>Academic Background &amp; Certifications</h2>
      <p className="lead">
        Strong computer science fundamentals paired with verified technical certifications.
      </p>

      <div className="edu-grid-wrap">
        <div className="tl edu-timeline">
          <motion.div {...fade} className="card edu-card">
            <div className="edu-top">
              <div className="edu-head">
                <span className="edu-badge" aria-hidden="true">
                  <GraduationCap size={20} />
                </span>
                <div>
                  <h3>{education.institution}</h3>
                  <p className="muted">{education.degree}</p>
                </div>
              </div>
              <span className="when">{education.period}</span>
            </div>

            <div className="cgpa-pill">
              CGPA: <strong className="grad">{education.cgpa}</strong>
            </div>
          </motion.div>

          {education.schooling.map((school) => (
            <motion.div {...fade} className="card edu-card" key={school.institution}>
              <div className="edu-top">
                <div className="edu-head">
                  <span className="edu-badge secondary" aria-hidden="true">
                    <School size={18} />
                  </span>
                  <div>
                    <h3>{school.institution}</h3>
                    <p className="muted">{school.detail}</p>
                  </div>
                </div>
                <span className="when">{school.period}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="certs-col">
          <h3 className="certs-heading sg">Certifications</h3>
          <div className="certs-grid">
            {certifications.map((cert) => {
              const hasPreview = Boolean(cert.image);
              return (
                <motion.div
                  {...fade}
                  className={`card cert-card ${hasPreview ? 'cert-clickable' : ''}`}
                  key={`${cert.title}-${cert.issuer}`}
                  onClick={hasPreview ? () => setActiveCert(cert) : undefined}
                  role={hasPreview ? 'button' : undefined}
                  tabIndex={hasPreview ? 0 : undefined}
                  onKeyDown={
                    hasPreview
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveCert(cert);
                          }
                        }
                      : undefined
                  }
                  aria-label={
                    hasPreview ? `View ${cert.title} certificate` : undefined
                  }
                >
                  <Award size={18} className="accent-v" aria-hidden="true" />
                  <div className="cert-meta">
                    <h3>{cert.title}</h3>
                    <p className="when">
                      {cert.issuer}
                      {cert.date ? ` · ${cert.date}` : ''}
                    </p>
                  </div>
                  {hasPreview && (
                    <span className="cert-view" aria-hidden="true">
                      <Eye size={14} /> View
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activeCert && activeCert.image && (
          <motion.div
            className="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <motion.div
              className="modal-card cert-modal-card"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-head">
                <div>
                  <span className="when">
                    {activeCert.issuer}
                    {activeCert.date ? ` · ${activeCert.date}` : ''}
                  </span>
                  <h3 id="cert-modal-title">{activeCert.title}</h3>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate preview"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="cert-preview-frame">
                <img
                  src={activeCert.image}
                  alt={`${activeCert.title} — ${activeCert.issuer}`}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
