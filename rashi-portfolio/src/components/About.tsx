import { motion } from 'framer-motion';
import { GraduationCap, Layers, MapPin, Sparkles } from 'lucide-react';
import { profile } from '../data';

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

export function About() {
  return (
    <section id="about">
      <motion.div {...fade}>
        <span className="eyebrow">01 · About Me</span>
        <h2>
          Engineering with purpose &amp; <span className="grad">product craft.</span>
        </h2>

        <div className="about">
          <div className="about-text">
            {profile.aboutParagraphs.map((paragraph) => (
              <p className="lead" style={{ maxWidth: 'none', marginBottom: 16 }} key={paragraph}>
                {paragraph}
              </p>
            ))}

            <div className="about-highlights">
              {profile.aboutHighlights.map((hl, idx) => (
                <div className="highlight-box" key={hl.label}>
                  <span className="hl-icon" aria-hidden="true">
                    {idx === 0 ? <Layers size={16} /> : <Sparkles size={16} />}
                  </span>
                  <div>
                    <div className="hl-label">{hl.label}</div>
                    <div className="hl-val">{hl.value}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="meta-row">
              <span className="meta-chip">
                <MapPin size={15} />
                {profile.location}
              </span>
              <span className="meta-chip">
                <GraduationCap size={15} />
                {profile.education.institution} ({profile.education.period})
              </span>
            </div>
          </div>

          <div className="about-visual">
            <div className="stats-grid">
              {profile.stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="card stat-card"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                >
                  <div className="stat-val sg grad">{stat.value}</div>
                  <div className="stat-label">{stat.label}</div>
                </motion.div>
              ))}
            </div>

            <div className="card journey-card">
              <div className="journey-title sg">Engineering Journey</div>
              <div className="tl compact-tl">
                {profile.journey.map(([year, milestone]) => (
                  <div key={year}>
                    <b className="sg">{year}</b>
                    <p className="muted">{milestone}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
