import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Terminal } from './components/Terminal';
import { Education } from './components/Education';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ChatWidget } from './components/ChatWidget';
import { CommandPalette } from './components/CommandPalette';

export default function App() {
  const [introDone, setIntroDone] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (introDone) return;
    const timer = setTimeout(() => setIntroDone(true), 420);
    return () => clearTimeout(timer);
  }, [introDone]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg" aria-hidden="true" />

      <AnimatePresence>
        {!introDone && (
          <motion.div
            className="intro-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
            aria-hidden="true"
          >
            <motion.div
              className="intro-mark sg"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28 }}
            >
              Rashi<span className="grad">.dev</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar onOpenCommandPalette={() => setPaletteOpen(true)} />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Terminal />
        <Education />
        <Contact />
      </main>
      <Footer />
      <ChatWidget open={chatOpen} onOpenChange={setChatOpen} />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onOpenChat={() => setChatOpen(true)}
      />
    </MotionConfig>
  );
}
