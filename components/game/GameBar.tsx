import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useGame } from './GameContext';

const GameBar: React.FC = () => {
  const location = useLocation();
  const { level, xpProgress, achievements } = useGame();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const links = [
    { to: '/', label: 'HUB', icon: '🏠', id: 'nav-hub' },
    { to: '/portfolio', label: 'PORTFOLIO', icon: '📂', id: 'nav-portfolio' },
    { to: '/game', label: 'GAME', icon: '🎮', id: 'nav-game' },
  ];

  return (
    <nav className="game-bar fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 flex items-center justify-between h-12 sm:h-14">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 group flex-shrink-0">
          <span className="font-pixel text-[0.5rem] sm:text-xs text-cyan-400 group-hover:text-white transition-colors duration-300">
            A
          </span>
          <span className="font-pixel text-[0.38rem] sm:text-[0.45rem] text-pink-400">.DEV</span>
        </Link>

        {/* Navigation — always visible, compact on mobile */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          {links.map(link => (
            <Link
              key={link.to}
              to={link.to}
              id={link.id}
              className={`game-bar__link flex items-center gap-1 ${
                location.pathname === link.to ? 'game-bar__link--active' : ''
              }`}
            >
              <span className="sm:hidden text-sm">{link.icon}</span>
              <span className="hidden sm:inline">{link.icon} {link.label}</span>
            </Link>
          ))}
        </div>

        {/* Right: XP & Level */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Achievements - hide on very small */}
          <div className="hidden md:flex items-center gap-1">
            <span className="text-yellow-400 text-xs">🏅</span>
            <span className="font-pixel text-[0.4rem] text-slate-500">
              {unlockedCount}
            </span>
          </div>

          {/* XP Bar */}
          <div className="xp-bar">
            <div className="xp-bar__fill" style={{ width: `${xpProgress}%` }} />
          </div>

          {/* Level */}
          <div className="level-badge">
            {level}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default GameBar;
