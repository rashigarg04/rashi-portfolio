import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data';

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <section
      className="hero"
      id="top"
      ref={heroRef}
      onMouseMove={handleMouseMove}
    >
      <div className="hero-glow" aria-hidden="true" />

      <motion.div variants={stagger} initial="hidden" animate="show" className="hero-copy">
        <motion.div variants={item}>
          <span className="badge">
            <i className="dot" aria-hidden="true" />
            {profile.availability}
          </span>
        </motion.div>

        <motion.p variants={item} className="hero-kicker sg">
          {profile.name} <span className="sep">·</span>{' '}
          <span className="grad-soft">{profile.roles.join(' | ')}</span>
        </motion.p>

        <motion.h1 variants={item}>
          Building Digital Experiences.
          <br />
          <span className="grad animated-grad">Engineering Intelligent Solutions.</span>
        </motion.h1>

        <motion.p variants={item} className="lead hero-lead">
          {profile.heroDescription}
        </motion.p>

        <motion.div variants={item} className="btns">
          <a className="btn p" href="#projects">
            Explore My Work <ArrowRight size={16} />
          </a>
          <a className="btn" href="#contact">
            Let&apos;s Connect
          </a>
          <a className="btn" href="/Rashi_Resume.pdf" download>
            <Download size={16} />
            Download Resume
          </a>
        </motion.div>

        <motion.div variants={item} className="social-row" aria-label="Social links">
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
          >
            <Github size={17} />
            <span>GitHub</span>
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
          >
            <Linkedin size={17} />
            <span>LinkedIn</span>
          </a>
          <a href={`mailto:${profile.email}`} aria-label="Send email">
            <Mail size={17} />
            <span>{profile.email}</span>
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        className="portrait-wrap"
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="portrait"
          whileHover={{ rotateY: 5, rotateX: -3 }}
          style={{ perspective: 900 }}
        >
          <img
            src="/rashi-profile.jpg"
            alt="Portrait of Rashi Garg"
            width={360}
            height={432}
            decoding="async"
            fetchPriority="high"
          />
          <div className="portrait-vignette" aria-hidden="true" />
        </motion.div>

        <span className="float float-1">React.js</span>
        <span className="float float-2">Python · LLM APIs</span>
        <span className="float float-3">Django &amp; Node</span>
        <span className="float float-4">WebAuthn · Security</span>
      </motion.div>
    </section>
  );
}
