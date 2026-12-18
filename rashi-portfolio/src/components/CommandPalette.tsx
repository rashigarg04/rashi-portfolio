import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Code2,
  Copy,
  Download,
  FolderGit2,
  Github,
  GraduationCap,
  Home,
  Linkedin,
  Mail,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { profile } from '../data';

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  group: 'Navigation' | 'Actions' | 'Links';
  icon: typeof Home;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenChat: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  onOpenChat,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const navigateTo = (id: string) => {
    onOpenChange(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.hash = `#${id}`;
    }
  };

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: 'home',
        label: 'Go to Home',
        hint: 'Hero',
        group: 'Navigation',
        icon: Home,
        action: () => navigateTo('top'),
      },
      {
        id: 'about',
        label: 'Go to About',
        hint: 'Section 01',
        group: 'Navigation',
        icon: User,
        action: () => navigateTo('about'),
      },
      {
        id: 'experience',
        label: 'Go to Experience',
        hint: 'Section 02',
        group: 'Navigation',
        icon: Briefcase,
        action: () => navigateTo('experience'),
      },
      {
        id: 'projects',
        label: 'Go to Projects',
        hint: 'Section 03',
        group: 'Navigation',
        icon: FolderGit2,
        action: () => navigateTo('projects'),
      },
      {
        id: 'skills',
        label: 'Go to Skills',
        hint: 'Section 04',
        group: 'Navigation',
        icon: Code2,
        action: () => navigateTo('skills'),
      },
      {
        id: 'education',
        label: 'Go to Education',
        hint: 'Section 05',
        group: 'Navigation',
        icon: GraduationCap,
        action: () => navigateTo('education'),
      },
      {
        id: 'contact',
        label: 'Go to Contact',
        hint: 'Section 06',
        group: 'Navigation',
        icon: Mail,
        action: () => navigateTo('contact'),
      },
      {
        id: 'rashi-ai',
        label: 'Open Rashi AI',
        hint: 'Assistant',
        group: 'Actions',
        icon: Sparkles,
        action: () => {
          onOpenChange(false);
          onOpenChat();
        },
      },
      {
        id: 'resume',
        label: 'Download Resume',
        hint: 'PDF',
        group: 'Actions',
        icon: Download,
        action: () => {
          onOpenChange(false);
          const link = document.createElement('a');
          link.href = '/Rashi_Resume.pdf';
          link.download = 'Rashi_Resume.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        },
      },
      {
        id: 'copy-email',
        label: 'Copy Email',
        hint: profile.email,
        group: 'Actions',
        icon: Copy,
        action: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setCopiedNotice(true);
            setTimeout(() => {
              setCopiedNotice(false);
              onOpenChange(false);
            }, 650);
          } catch {
            window.location.href = `mailto:${profile.email}`;
            onOpenChange(false);
          }
        },
      },
      {
        id: 'github',
        label: 'Open GitHub',
        hint: 'rashigarg04',
        group: 'Links',
        icon: Github,
        action: () => {
          onOpenChange(false);
          window.open(profile.github, '_blank', 'noopener,noreferrer');
        },
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn',
        hint: 'Profile',
        group: 'Links',
        icon: Linkedin,
        action: () => {
          onOpenChange(false);
          window.open(profile.linkedin, '_blank', 'noopener,noreferrer');
        },
      },
    ],
    [onOpenChange, onOpenChat]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.hint.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!open && isEditableTarget(e.target)) return;
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setCopiedNotice(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((idx) => (idx + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((idx) => (idx - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      filtered[selectedIndex]?.action();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => onOpenChange(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            className="cmd-modal"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cmd-search">
              <Search size={17} className="muted" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Type a command or search..."
                aria-label="Search commands"
                autoComplete="off"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => onOpenChange(false)}
                aria-label="Close command palette"
              >
                <X size={15} />
              </button>
            </div>

            <div className="cmd-list" role="listbox" aria-label="Available commands">
              {filtered.length === 0 ? (
                <div className="cmd-empty">No matching commands found.</div>
              ) : (
                filtered.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`cmd-item ${isSelected ? 'selected' : ''}`}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => cmd.action()}
                    >
                      <span className="cmd-left">
                        <Icon size={16} aria-hidden="true" />
                        <span>
                          {cmd.id === 'copy-email' && copiedNotice
                            ? 'Email copied to clipboard!'
                            : cmd.label}
                        </span>
                      </span>
                      <span className="cmd-hint">{cmd.hint}</span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="cmd-footer">
              <span>↑↓ Navigate</span>
              <span>↵ Select</span>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
