import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import { profile } from '../data';

const QUICK_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href="#top" className="brand sg">
            Rashi<span className="grad">.dev</span>
          </a>
          <p className="muted footer-tagline">
            Building scalable web applications, intuitive interfaces, and intelligent AI
            solutions.
          </p>
        </div>

        <nav className="footer-nav" aria-label="Footer quick links">
          {QUICK_LINKS.map((link) => (
            <a key={link.id} href={`#${link.id}`}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="footer-actions">
          <div className="footer-socials">
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="icon-link"
              aria-label="GitHub"
            >
              <Github size={16} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="icon-link"
              aria-label="LinkedIn"
            >
              <Linkedin size={16} />
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="icon-link"
              aria-label="Email"
            >
              <Mail size={16} />
            </a>
          </div>

          <button
            type="button"
            className="btn back-top"
            onClick={scrollToTop}
            aria-label="Back to top"
          >
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {profile.name}. All rights reserved.</span>
        <span>Crafted with React, TypeScript &amp; Framer Motion</span>
      </div>
    </footer>
  );
}
