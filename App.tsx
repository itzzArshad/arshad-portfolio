import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Certifications from './components/Certifications';
import Contact from './components/Contact';
import Footer from './components/Footer';
import PrepApp from './components/prep/PrepApp';
import { GameProvider } from './components/game/GameContext';
import GameHub from './components/game/GameHub';
import GamePage from './components/game/GamePage';
import './components/game/GameStyles.css';

const pageVariants = {
  initial: { opacity: 0, scale: 0.98, filter: 'blur(6px)' },
  enter: {
    opacity: 1, scale: 1, filter: 'blur(0px)',
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
  exit: {
    opacity: 0, scale: 1.01, filter: 'blur(4px)',
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

function Portfolio() {
  return (
    <div className="min-h-screen bg-background text-slate-300">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="enter"
        exit="exit"
        style={{ minHeight: '100vh' }}
      >
        <Routes location={location}>
          <Route path="/" element={<GameHub />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="/prep" element={<PrepApp />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <AnimatedRoutes />
      </GameProvider>
    </BrowserRouter>
  );
}

export default App;