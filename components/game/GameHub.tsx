import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGame } from './GameContext';
import CodeInvaders from './CodeInvaders';
import GameBar from './GameBar';

// Star field background
function StarField() {
  const stars = useMemo(() =>
    Array.from({ length: 100 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() > 0.88 ? 'large' : 'normal',
      duration: 2 + Math.random() * 5,
      delay: Math.random() * 4,
    })), []);

  return (
    <div className="starfield">
      {stars.map(s => (
        <div
          key={s.id}
          className={`star ${s.size === 'large' ? 'star--large' : ''}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            '--duration': `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

// Matrix rain
function MatrixRain() {
  const columns = useMemo(() => {
    const chars = 'アイウエオ01{}[]<>/;=+-*@!ABCDjava.spring.boot.kafka.docker'.split('');
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: (i / 15) * 100 + Math.random() * 5,
      text: Array.from({ length: 25 }, () => chars[Math.floor(Math.random() * chars.length)]).join(' '),
      duration: 10 + Math.random() * 18,
      delay: Math.random() * 12,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {columns.map(col => (
        <div
          key={col.id}
          className="matrix-column"
          style={{
            left: `${col.left}%`,
            '--fall-duration': `${col.duration}s`,
            '--fall-delay': `${col.delay}s`,
          } as React.CSSProperties}
        >
          {col.text}
        </div>
      ))}
    </div>
  );
}

// Floating orbs for ambient light
function AmbientOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute w-96 h-96 rounded-full opacity-[0.04] blur-3xl"
        style={{ background: 'radial-gradient(circle, #22d3ee, transparent)', top: '10%', left: '-5%', animation: 'float 8s ease-in-out infinite' }} />
      <div className="absolute w-80 h-80 rounded-full opacity-[0.03] blur-3xl"
        style={{ background: 'radial-gradient(circle, #f472b6, transparent)', bottom: '15%', right: '-5%', animation: 'float 10s ease-in-out infinite reverse' }} />
      <div className="absolute w-64 h-64 rounded-full opacity-[0.03] blur-3xl"
        style={{ background: 'radial-gradient(circle, #a78bfa, transparent)', top: '50%', left: '50%', animation: 'float 12s ease-in-out infinite' }} />
    </div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const GameHub: React.FC = () => {
  const { xp, level, achievements, highScore } = useGame();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <div className="min-h-screen bg-[#050816] text-white relative overflow-hidden">
      <StarField />
      <MatrixRain />
      <AmbientOrbs />
      <div className="crt-overlay" />
      <GameBar />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen pt-16 pb-8 px-4">

        {/* Title block */}
        <motion.div className="text-center mb-6" custom={0} variants={fadeUp} initial="hidden" animate="visible">
          <h1
            className="font-pixel text-2xl sm:text-3xl md:text-5xl text-cyan-400 neon-glow-cyan glitch-text mb-4 leading-relaxed"
            data-text="ARSHAD.DEV"
          >
            ARSHAD.DEV
          </h1>
        </motion.div>

        <motion.div className="text-center mb-4" custom={1} variants={fadeUp} initial="hidden" animate="visible">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 font-pixel text-[0.45rem] sm:text-[0.55rem] text-slate-400 mb-3">
            <span className="text-pink-400">Backend Engineer</span>
            <span className="text-slate-700">•</span>
            <span className="text-purple-400">Code Warrior</span>
            <span className="text-slate-700">•</span>
            <span className="text-green-400">Bug Slayer</span>
          </div>
          <p className="font-mono text-[0.65rem] sm:text-xs text-slate-600 animate-neon-pulse">
            ▸ Insert coin to begin ◂
          </p>
        </motion.div>

        {/* Game preview */}
        <motion.div className="mb-6 w-full flex justify-center" custom={2} variants={fadeUp} initial="hidden" animate="visible">
          <div className="animate-float">
            <CodeInvaders mini={true} />
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 w-full max-w-md sm:max-w-none sm:w-auto" custom={3} variants={fadeUp} initial="hidden" animate="visible">
          <Link to="/portfolio" className="arcade-btn arcade-btn--primary justify-center">
            <span>▶</span>
            <span>PORTFOLIO</span>
          </Link>
          <Link to="/game" className="arcade-btn arcade-btn--secondary justify-center">
            <span>🎮</span>
            <span>PLAY GAME</span>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div className="hub-stats w-full max-w-lg flex flex-wrap items-center justify-center gap-4 sm:gap-8 rounded-lg" custom={4} variants={fadeUp} initial="hidden" animate="visible">
          <div className="flex items-center gap-1.5">
            <span className="text-cyan-400">⚡</span>
            <span>XP: {xp}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-purple-400">🎯</span>
            <span>LV: {level}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-yellow-400">🏅</span>
            <span>{unlockedCount}/{achievements.length}</span>
          </div>
          {highScore > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-pink-400">🏆</span>
              <span>HI: {highScore}</span>
            </div>
          )}
        </motion.div>

        {/* Achievement badges */}
        {unlockedCount > 0 && (
          <motion.div className="mt-5 flex flex-wrap justify-center gap-2 max-w-lg px-2" custom={5} variants={fadeUp} initial="hidden" animate="visible">
            {achievements.filter(a => a.unlocked).map(a => (
              <div
                key={a.id}
                className="pixel-border bg-slate-900/60 backdrop-blur-sm px-2.5 py-1 flex items-center gap-1.5 rounded"
                title={a.description}
              >
                <span className="text-sm">{a.icon}</span>
                <span className="font-pixel text-[0.35rem] text-slate-300">{a.name}</span>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default GameHub;
