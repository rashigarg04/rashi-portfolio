import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Github, Linkedin, Mail, Send } from 'lucide-react';
import { profile } from '../data';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

export function Contact() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const openMailClient = () => {
    const subject = encodeURIComponent(
      form.subject.trim() || `Portfolio inquiry from ${form.name.trim()}`
    );
    const body = encodeURIComponent(
      `${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 2) {
      nextErrors.subject = 'Please add a short subject.';
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = 'Message should be at least 10 characters.';
    }

    setErrors(nextErrors);
    setStatusMsg(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        setStatusMsg({
          type: 'err',
          text: data.error || 'Could not send message right now. Please try email directly.',
        });
      } else if (data.delivered) {
        setStatusMsg({
          type: 'ok',
          text: 'Message sent! Thanks for reaching out — I will get back to you soon.',
        });
        setForm({ name: '', email: '', subject: '', message: '', website: '' });
      } else {
        openMailClient();
        setStatusMsg({
          type: 'ok',
          text: `Opening your email client to send directly to ${profile.email}.`,
        });
      }
    } catch {
      openMailClient();
      setStatusMsg({
        type: 'ok',
        text: `Opening your email client to send directly to ${profile.email}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.45 }}
      >
        <span className="eyebrow">06 · Contact</span>
        <h2>
          Have an Idea? <span className="grad">Let&apos;s Build Something Great.</span>
        </h2>
        <p className="lead">
          <i className="dot inline-dot" aria-hidden="true" />
          Currently {profile.availability.toLowerCase()}.
        </p>

        <div className="contact-layout">
          <div className="contact-info card">
            <h3 className="sg">Direct Channels</h3>
            <p className="muted" style={{ marginTop: 8, marginBottom: 18 }}>
              Prefer direct outreach? Connect via email, LinkedIn, GitHub, or download my
              latest resume.
            </p>

            <div className="contact-links">
              <a className="btn" href={`mailto:${profile.email}`}>
                <Mail size={16} />
                {profile.email}
              </a>
              <button type="button" className="btn" onClick={copyEmail}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied email' : 'Copy email'}
              </button>
              <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
                <Linkedin size={16} />
                LinkedIn
              </a>
              <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
                <Github size={16} />
                GitHub
              </a>
              <a className="btn p" href="/Rashi_Resume.pdf" download>
                <Download size={16} />
                Download Resume
              </a>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="card contact-form">
            <input
              type="text"
              name="website"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              tabIndex={-1}
              autoComplete="off"
              className="hp-field"
              aria-hidden="true"
            />

            <div className="form-row">
              <div>
                <input
                  type="text"
                  placeholder="Your Name"
                  aria-label="Your Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                {errors.name && (
                  <div className="err" role="alert">
                    {errors.name}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="email"
                  placeholder="Your Email"
                  aria-label="Your Email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                {errors.email && (
                  <div className="err" role="alert">
                    {errors.email}
                  </div>
                )}
              </div>
            </div>

            <div>
              <input
                type="text"
                placeholder="Subject (e.g. Internship Opportunity / Collaboration)"
                aria-label="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
              {errors.subject && (
                <div className="err" role="alert">
                  {errors.subject}
                </div>
              )}
            </div>

            <div>
              <textarea
                rows={4}
                placeholder="Tell me about the role, project, or collaboration..."
                aria-label="Message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              {errors.message && (
                <div className="err" role="alert">
                  {errors.message}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn p"
              style={{ justifySelf: 'start' }}
              disabled={submitting}
            >
              <Send size={15} />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>

            {statusMsg && (
              <div className={statusMsg.type} role="status">
                {statusMsg.text}
              </div>
            )}
          </form>
        </div>
      </motion.div>
    </section>
  );
}
