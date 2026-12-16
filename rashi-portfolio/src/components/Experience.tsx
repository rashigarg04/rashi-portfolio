import { motion } from 'framer-motion';
import { Briefcase } from 'lucide-react';
import { profile } from '../data';

export function Experience() {
  return (
    <section id="experience">
      <span className="eyebrow">02 · Experience</span>
      <h2>Professional Experience</h2>
      <p className="lead">
        Hands-on software internships and developer community leadership.
      </p>

      <div className="tl">
        {profile.experience.map((exp, idx) => (
          <motion.div
            key={`${exp.company}-${exp.role}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
            className="tl-item card exp-card"
          >
            <div className="tl-head">
              <div className="exp-title">
                <Briefcase size={17} className="accent-c" aria-hidden="true" />
                <h3>
                  {exp.role} · <span className="grad">{exp.company}</span>
                </h3>
              </div>
              <span className="when">{exp.when}</span>
            </div>

            <ul>
              {exp.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <div className="pills">
              {exp.stack.map((tech) => (
                <span className="pill" key={tech}>
                  {tech}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
