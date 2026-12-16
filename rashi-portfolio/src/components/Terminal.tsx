import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { profile } from '../data';

const COMMANDS: Record<string, () => string> = {
  help: () =>
    'Available commands: about, experience, projects, skills, education, contact, clear',
  about: () =>
    `${profile.name} — ${profile.education.degree} (${profile.education.institution}, CGPA ${profile.education.cgpa}).\n${profile.availability}.`,
  experience: () =>
    profile.experience
      .map((e) => `• ${e.role} @ ${e.company} (${e.when})`)
      .join('\n'),
  projects: () =>
    profile.projects
      .map(
        (p) =>
          `• ${p.name} [${p.stack.slice(0, 3).join(', ')}]${p.github ? ` — ${p.github}` : ''}`
      )
      .join('\n'),
  skills: () =>
    Object.entries(profile.skills)
      .map(([cat, list]) => `${cat}: ${list.join(', ')}`)
      .join('\n'),
  education: () =>
    `${profile.education.degree} — ${profile.education.institution} (${profile.education.period}, CGPA ${profile.education.cgpa})`,
  contact: () =>
    `Email: ${profile.email}\nGitHub: ${profile.github}\nLinkedIn: ${profile.linkedin}`,
};

const QUICK_COMMANDS = ['about', 'projects', 'skills', 'experience', 'contact'];

export function Terminal() {
  const [log, setLog] = useState<string[]>([
    'Interactive CLI ready. Type "help" or click a command below.',
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [log]);

  const execute = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
      setLog([]);
      return;
    }
    const handler = COMMANDS[cmd];
    const output = handler
      ? handler()
      : `Command not found: "${cmd}". Type "help" to see available commands.`;
    setLog((prev) => [...prev, `$ ${cmd}`, output]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    execute(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const prefix = input.trim().toLowerCase();
      if (!prefix) return;
      const match = [...Object.keys(COMMANDS), 'clear'].find((c) =>
        c.startsWith(prefix)
      );
      if (match) setInput(match);
    }
  };

  return (
    <section id="terminal">
      <div className="section-head">
        <span className="eyebrow">Interactive CLI</span>
        <h2>
          <TerminalIcon size={26} className="inline-icon" aria-hidden="true" /> Quick
          Terminal
        </h2>
        <p className="lead" style={{ marginBottom: 18 }}>
          Explore my profile via terminal commands (supports Tab autocomplete).
        </p>
      </div>

      <div className="quick-cmds" role="group" aria-label="Quick terminal commands">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            className="chip-btn"
            onClick={() => execute(cmd)}
          >
            $ {cmd}
          </button>
        ))}
        <button
          type="button"
          className="chip-btn"
          onClick={() => execute('clear')}
        >
          clear
        </button>
      </div>

      <div className="term" onClick={() => inputRef.current?.focus()}>
        {log.map((line, i) => (
          <div
            key={i}
            className={line.startsWith('$ ') ? 'term-cmd' : 'term-out'}
          >
            {line}
          </div>
        ))}
        <form onSubmit={handleSubmit} className="term-form">
          <span className="term-prompt" aria-hidden="true">
            $
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command"
            placeholder="type a command..."
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        <div ref={endRef} />
      </div>
    </section>
  );
}
