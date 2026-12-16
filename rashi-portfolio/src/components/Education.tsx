import { motion } from 'framer-motion';
import { Award, GraduationCap, School } from 'lucide-react';
import { profile } from '../data';

const fade = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45 },
};

export function Education() {
  const { education, certifications } = profile;

  return (
    <section id="education">
      <span className="eyebrow">05 · Education</span>
      <h2>Academic Background &amp; Certifications</h2>
      <p className="lead">
        Strong computer science fundamentals paired with continuous hands-on learning.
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
            {certifications.map((cert) => (
              <motion.div {...fade} className="card cert-card" key={cert.title}>
                <Award size={18} className="accent-v" aria-hidden="true" />
                <div>
                  <h3>{cert.title}</h3>
                  <p className="when">{cert.issuer}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
