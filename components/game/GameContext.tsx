import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// ---------- Types ----------
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface GameState {
  xp: number;
  level: number;
  highScore: number;
  achievements: Achievement[];
  toastMessage: string | null;
}

interface GameContextType extends GameState {
  addXP: (amount: number) => void;
  unlockAchievement: (id: string) => void;
  setHighScore: (score: number) => void;
  xpForNextLevel: number;
  xpProgress: number; // 0–100 percentage
  dismissToast: () => void;
}

// ---------- Constants ----------
const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500];

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_visit', name: 'First Boot', description: 'Visited the portfolio for the first time', icon: '🚀', unlocked: false },
  { id: 'portfolio_explorer', name: 'Portfolio Explorer', description: 'Entered the portfolio section', icon: '📂', unlocked: false },
  { id: 'game_starter', name: 'Game Starter', description: 'Started your first game', icon: '🎮', unlocked: false },
  { id: 'bug_slayer_100', name: 'Bug Slayer', description: 'Scored 100+ in Code Invaders', icon: '🐛', unlocked: false },
  { id: 'code_master_500', name: 'Code Master', description: 'Scored 500+ in Code Invaders', icon: '⚡', unlocked: false },
  { id: 'legend_1000', name: 'Legendary Coder', description: 'Scored 1000+ in Code Invaders', icon: '👑', unlocked: false },
  { id: 'level_5', name: 'Level 5 Unlocked', description: 'Reached Level 5', icon: '🏆', unlocked: false },
  { id: 'all_sections', name: 'Deep Dive', description: 'Scrolled through the entire portfolio', icon: '🔍', unlocked: false },
];

const STORAGE_KEY = 'arshad_game_state';

// ---------- Helpers ----------
function getLevel(xp: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

function getXPForNextLevel(level: number): number {
  if (level >= LEVEL_THRESHOLDS.length) return LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] * 2;
  return LEVEL_THRESHOLDS[level]; // index = level because levels are 1-based
}

function loadState(): Partial<GameState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {};
}

function saveState(state: Pick<GameState, 'xp' | 'level' | 'highScore' | 'achievements'>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

// ---------- Context ----------
const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => {
    const saved = loadState();
    const xp = saved.xp ?? 0;
    const mergedAchievements = DEFAULT_ACHIEVEMENTS.map(a => {
      const savedA = saved.achievements?.find(sa => sa.id === a.id);
      return savedA ? { ...a, unlocked: savedA.unlocked } : a;
    });
    return {
      xp,
      level: getLevel(xp),
      highScore: saved.highScore ?? 0,
      achievements: mergedAchievements,
      toastMessage: null,
    };
  });

  // Persist on change
  useEffect(() => {
    saveState({ xp: state.xp, level: state.level, highScore: state.highScore, achievements: state.achievements });
  }, [state.xp, state.level, state.highScore, state.achievements]);

  // Auto-unlock first visit
  useEffect(() => {
    const a = state.achievements.find(a => a.id === 'first_visit');
    if (a && !a.unlocked) {
      // Delay slightly so the toast is visible
      const t = setTimeout(() => unlockAchievement('first_visit'), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  const addXP = useCallback((amount: number) => {
    setState(prev => {
      const newXP = prev.xp + amount;
      const newLevel = getLevel(newXP);
      const leveledUp = newLevel > prev.level;
      let toast = prev.toastMessage;
      if (leveledUp) {
        toast = `⬆️ LEVEL UP! You are now Level ${newLevel}`;
      }
      return { ...prev, xp: newXP, level: newLevel, toastMessage: toast ?? prev.toastMessage };
    });
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setState(prev => {
      const existing = prev.achievements.find(a => a.id === id);
      if (!existing || existing.unlocked) return prev;
      const updated = prev.achievements.map(a =>
        a.id === id ? { ...a, unlocked: true } : a
      );
      return {
        ...prev,
        achievements: updated,
        toastMessage: `🏅 ${existing.name}: ${existing.description}`,
      };
    });
  }, []);

  const setHighScore = useCallback((score: number) => {
    setState(prev => ({
      ...prev,
      highScore: Math.max(prev.highScore, score),
    }));
  }, []);

  const dismissToast = useCallback(() => {
    setState(prev => ({ ...prev, toastMessage: null }));
  }, []);

  const xpForNextLevel = getXPForNextLevel(state.level);
  const prevLevelXP = LEVEL_THRESHOLDS[state.level - 1] ?? 0;
  const xpProgress = xpForNextLevel > prevLevelXP
    ? Math.min(100, ((state.xp - prevLevelXP) / (xpForNextLevel - prevLevelXP)) * 100)
    : 100;

  return (
    <GameContext.Provider value={{
      ...state,
      addXP,
      unlockAchievement,
      setHighScore,
      xpForNextLevel,
      xpProgress,
      dismissToast,
    }}>
      {children}
      {/* Achievement Toast */}
      {state.toastMessage && (
        <div className="achievement-toast" onClick={dismissToast}>
          {state.toastMessage}
        </div>
      )}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
