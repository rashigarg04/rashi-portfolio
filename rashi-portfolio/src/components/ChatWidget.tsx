import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { profile } from '../data';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const STARTER_CHIPS = [
  'Tell me about Rashi.',
  'What projects has she built?',
  'What technologies does she know?',
  'What internship experience does she have?',
  'Why should we hire her?',
  'Is she available for internships?',
];

interface ChatWidgetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createInitialMessage(): ChatMessage {
  return {
    role: 'assistant',
    content:
      "Hi! I'm Rashi AI — Rashi's personal portfolio assistant. Ask me about her projects, internships, tech stack, education, or availability.",
    timestamp: formatTime(),
  };
}

const LINK_REGEX =
  /(https?:\/\/[^\s)]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

function renderFormattedText(text: string) {
  const parts = text.split(LINK_REGEX);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="chat-link"
        >
          {part}
        </a>
      );
    }
    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(part)) {
      return (
        <a key={idx} href={`mailto:${part}`} className="chat-link">
          {part}
        </a>
      );
    }
    return part;
  });
}

export function ChatWidget({ open, onOpenChange }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createInitialMessage(),
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<boolean | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => setLive(Boolean(data.live)))
      .catch(() => setLive(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: formatTime(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setBusy(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(1).map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });
      const data = await response.json();
      const replyText =
        data.reply || data.error || 'Sorry, I could not process that right now.';
      setMessages([
        ...nextMessages,
        { role: 'assistant', content: replyText, timestamp: formatTime() },
      ]);
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content: `I'm having trouble connecting right now. You can reach Rashi directly at ${profile.email}.`,
          timestamp: formatTime(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <motion.button
        type="button"
        className="fab"
        onClick={() => onOpenChange(!open)}
        aria-label={open ? 'Close Rashi AI chat' : 'Open Rashi AI chat'}
        animate={open ? { y: 0 } : { y: [0, -6, 0] }}
        transition={
          open ? { duration: 0.2 } : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
      >
        {open ? <X size={22} /> : <Sparkles size={22} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="chat"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-label="Rashi AI portfolio assistant"
          >
            <header>
              <div className="chat-identity">
                <span className="chat-avatar" aria-hidden="true">
                  <Bot size={16} />
                </span>
                <div>
                  <b className="sg">Rashi AI</b>
                  <div className="chat-sub">
                    <span className={`status-dot ${live ? 'live' : ''}`} aria-hidden="true" />
                    {live ? 'Live AI Assistant' : 'Portfolio Knowledge Assistant'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMessages([createInitialMessage()])}
                aria-label="Reset conversation"
                title="Reset conversation"
              >
                <RotateCcw size={15} />
              </button>
            </header>

            <div className="msgs">
              {messages.map((msg, i) => (
                <div key={i} className={`msg-row ${msg.role === 'user' ? 'u' : 'a'}`}>
                  <div className={`m ${msg.role === 'user' ? 'u' : 'a'}`}>
                    {msg.role === 'assistant'
                      ? renderFormattedText(msg.content)
                      : msg.content}
                  </div>
                  <span className="msg-time">{msg.timestamp}</span>
                </div>
              ))}
              {busy && (
                <div className="msg-row a">
                  <div className="m a ty" aria-label="Rashi AI is typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {messages.length < 2 && (
              <div className="chips">
                {STARTER_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Rashi AI anything..."
                aria-label="Message Rashi AI"
                maxLength={500}
              />
              <button
                type="submit"
                className="btn p"
                style={{ marginLeft: 8, padding: '0 14px' }}
                aria-label="Send message"
                disabled={busy}
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
