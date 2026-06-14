import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from './GameContext';
import CodeInvaders from './CodeInvaders';
import GameBar from './GameBar';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const GamePage: React.FC = () => {
  const { highScore } = useGame();
  const [currentScore, setCurrentScore] = useState(0);
  const [lastGameScore, setLastGameScore] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#050816] text-white relative">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute w-96 h-96 rounded-full opacity-[0.03] blur-3xl"
          style={{ background: 'radial-gradient(circle, #22d3ee, transparent)', top: '20%', left: '-10%' }} />
        <div className="absolute w-80 h-80 rounded-full opacity-[0.03] blur-3xl"
          style={{ background: 'radial-gradient(circle, #f472b6, transparent)', bottom: '20%', right: '-10%' }} />
      </div>

      {/* Subtle grid */}
      <div className="fixed inset-0 opacity-10 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(34,211,238,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.06) 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      <div className="crt-overlay" />
      <GameBar />

      <div className="relative z-10 flex flex-col items-center pt-20 pb-10 px-4 max-w-2xl mx-auto">
        {/* Title */}
        <motion.h1 className="font-pixel text-lg sm:text-xl md:text-2xl text-cyan-400 neon-glow-cyan mb-1" custom={0} variants={fadeUp} initial="hidden" animate="visible">
          CODE INVADERS
        </motion.h1>
        <motion.p className="font-pixel text-[0.38rem] sm:text-[0.45rem] text-slate-600 mb-5 text-center" custom={1} variants={fadeUp} initial="hidden" animate="visible">
          Eliminate bugs • Collect commits • Save the codebase
        </motion.p>

        {/* Score bar */}
        <motion.div className="flex items-center gap-6 sm:gap-8 mb-4 font-pixel text-[0.5rem] sm:text-[0.55rem]" custom={2} variants={fadeUp} initial="hidden" animate="visible">
          <div className="flex items-center gap-2">
            <span className="text-slate-600">SCORE</span>
            <span className="score-display">{currentScore}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-600">HIGH</span>
            <span className="text-yellow-400" style={{ textShadow: '0 0 6px rgba(250,204,21,0.4)' }}>
              {highScore}
            </span>
          </div>
        </motion.div>

        {/* Game */}
        <motion.div className="mb-5 w-full" custom={3} variants={fadeUp} initial="hidden" animate="visible">
          <CodeInvaders onScore={setCurrentScore} onGameOver={setLastGameScore} />
        </motion.div>

        {/* Keyboard controls */}
        <motion.div className="hidden sm:flex flex-wrap justify-center gap-3 font-pixel text-[0.38rem] text-slate-600 mb-5" custom={4} variants={fadeUp} initial="hidden" animate="visible">
          <div className="flex items-center gap-1.5">
            <kbd className="px-2 py-1 bg-slate-800/60 border border-slate-700/60 rounded text-slate-400 text-[0.45rem]">← →</kbd>
            <span>MOVE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-2 py-1 bg-slate-800/60 border border-slate-700/60 rounded text-slate-400 text-[0.45rem]">SPACE</kbd>
            <span>SHOOT</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-2 py-1 bg-slate-800/60 border border-slate-700/60 rounded text-slate-400 text-[0.45rem]">ENTER</kbd>
            <span>START</span>
          </div>
        </motion.div>

        {/* Last game score */}
        {lastGameScore !== null && (
          <motion.div
            className="pixel-border bg-slate-900/60 backdrop-blur-sm p-4 text-center mb-5 w-full rounded-lg"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <div className="font-pixel text-[0.5rem] text-pink-400 mb-2">GAME OVER</div>
            <div className="font-pixel text-base text-cyan-400 neon-glow-cyan mb-1">{lastGameScore}</div>
            <div className="font-pixel text-[0.38rem] text-slate-600">
              +{Math.floor(lastGameScore / 2)} XP EARNED
            </div>
          </motion.div>
        )}

        {/* Powerup legend */}
        <motion.div className="pixel-border bg-slate-900/40 backdrop-blur-sm p-4 w-full rounded-lg" custom={5} variants={fadeUp} initial="hidden" animate="visible">
          <div className="font-pixel text-[0.45rem] text-slate-500 mb-3">POWER-UPS</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-green-400/10 border border-green-400/40 flex items-center justify-center flex-shrink-0">
                <span className="text-green-400 text-xs font-bold">+</span>
              </div>
              <div>
                <div className="text-green-400 font-mono text-[0.55rem]">Commit</div>
                <div className="text-slate-600 text-[0.45rem]">+25 pts</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-purple-400/10 border border-purple-400/40 flex items-center justify-center flex-shrink-0">
                <span className="text-purple-300 text-xs">S</span>
              </div>
              <div>
                <div className="text-purple-400 font-mono text-[0.55rem]">Shield</div>
                <div className="text-slate-600 text-[0.45rem]">3s guard</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default GamePage;
