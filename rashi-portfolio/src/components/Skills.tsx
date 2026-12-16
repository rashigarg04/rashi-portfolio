import { motion } from 'framer-motion';
import {
  BrainCircuit,
  Code2,
  Database,
  Layout,
  Server,
  Wrench,
} from 'lucide-react';
import { profile } from '../data';

const CATEGORY_META: Record<string, { icon: typeof Layout; hue: number }> = {
  Frontend: { icon: Layout, hue: 200 },
  Backend: { icon: Server, hue: 265 },
  Programming: { icon: Code2, hue: 170 },
  Database: { icon: Database, hue: 40 },
  Tools: { icon: Wrench, hue: 220 },
  'AI & Development': { icon: BrainCircuit, hue: 300 },
};

export function Skills() {
  const categories = Object.entries(profile.skills);

  return (
    <section id="skills">
      <span className="eyebrow">04 · Skills &amp; Stack</span>
      <h2>Technical Arsenal</h2>
      <p className="lead">
        Languages, frameworks, databases, and AI tools I use to ship full-stack software.
      </p>

      <div className="skills-grid">
        {categories.map(([category, items], index) => {
          const meta = CATEGORY_META[category] || { icon: Code2, hue: 250 };
          const Icon = meta.icon;

          return (
            <motion.div
              key={category}
              className="card skill-group"
              style={{ ['--h' as string]: meta.hue }}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <div className="skill-head">
                <span
                  className="skill-icon"
                  style={{
                    color: `hsl(${meta.hue} 90% 72%)`,
                    background: `hsl(${meta.hue} 85% 60% / 0.12)`,
                  }}
                  aria-hidden="true"
                >
                  <Icon size={18} />
                </span>
                <h3 className="skill-title">{category}</h3>
              </div>

              <div className="pills">
                {items.map((skill) => (
                  <span className="pill skill-pill" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
