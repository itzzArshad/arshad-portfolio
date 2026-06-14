import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useGame } from './GameContext';

// ---------- Game Constants ----------
const CANVAS_W = 600;
const CANVAS_H = 500;
const PLAYER_W = 40;
const PLAYER_H = 24;
const BULLET_W = 3;
const BULLET_H = 12;
const BUG_W = 30;
const BUG_H = 24;
const BUG_ROWS = 4;
const BUG_COLS = 8;
const BUG_PAD = 10;
const BUG_SPEED_INIT = 0.6;
const BUG_DROP = 18;
const PLAYER_SPEED = 5;
const BULLET_SPEED = 7;
const POWERUP_SPEED = 2;
const POWERUP_SIZE = 14;
const MAX_LIVES = 3;
const FIRE_COOLDOWN = 180; // ms

interface Bullet { x: number; y: number; }
interface Bug { x: number; y: number; alive: boolean; row: number; hitAnim: number; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number; }
interface Powerup { x: number; y: number; type: 'commit' | 'shield'; }

interface CodeInvadersProps {
  mini?: boolean;
  onScore?: (score: number) => void;
  onGameOver?: (score: number) => void;
}

const CodeInvaders: React.FC<CodeInvadersProps> = ({ mini = false, onScore, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<{
    running: boolean;
    playerX: number;
    bullets: Bullet[];
    bugs: Bug[];
    bugDir: number;
    bugSpeed: number;
    particles: Particle[];
    powerups: Powerup[];
    score: number;
    lives: number;
    moveLeft: boolean;
    moveRight: boolean;
    lastFire: number;
    animFrame: number;
    wave: number;
    shieldTimer: number;
    gameOver: boolean;
    started: boolean;
    screenShake: number;
    comboCount: number;
    comboTimer: number;
    bgStars: { x: number; y: number; speed: number; brightness: number }[];
  } | null>(null);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [wave, setWave] = useState(1);

  const { addXP, unlockAchievement, setHighScore } = useGame();

  const scale = mini ? 0.55 : 1;

  // ---------- Spawn helpers ----------
  const spawnBugs = useCallback((waveNum: number): Bug[] => {
    const bugs: Bug[] = [];
    const cols = Math.min(BUG_COLS + Math.floor(waveNum / 3), 10);
    const rows = Math.min(BUG_ROWS + Math.floor(waveNum / 4), 6);
    const totalW = cols * (BUG_W + BUG_PAD);
    const startX = (CANVAS_W - totalW) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bugs.push({
          x: startX + c * (BUG_W + BUG_PAD),
          y: 40 + r * (BUG_H + BUG_PAD),
          alive: true,
          row: r,
          hitAnim: 0,
        });
      }
    }
    return bugs;
  }, []);

  const createBgStars = useCallback(() => {
    return Array.from({ length: 60 }, () => ({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      speed: 0.2 + Math.random() * 0.8,
      brightness: 0.2 + Math.random() * 0.6,
    }));
  }, []);

  const spawnParticles = useCallback((x: number, y: number, color: string, count: number, burst = false) => {
    const g = gameRef.current;
    if (!g) return;
    for (let i = 0; i < count; i++) {
      const angle = burst ? (Math.PI * 2 * i) / count : Math.random() * Math.PI * 2;
      const speed = burst ? 2 + Math.random() * 3 : 1 + Math.random() * 5;
      g.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 25 + Math.random() * 25,
        maxLife: 50,
        color,
        size: 1 + Math.random() * 3,
      });
    }
  }, []);

  // ---------- Fire bullet ----------
  const fireBullet = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.gameOver || !g.started) return;
    const now = Date.now();
    if (now - g.lastFire < FIRE_COOLDOWN) return;
    g.bullets.push({ x: g.playerX + PLAYER_W / 2 - BULLET_W / 2, y: CANVAS_H - 55 });
    g.lastFire = now;
    // Muzzle flash particles
    spawnParticles(g.playerX + PLAYER_W / 2, CANVAS_H - 55, '#22d3ee', 3);
  }, [spawnParticles]);

  // ---------- Start / Restart ----------
  const startGame = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    if (g.gameOver) {
      g.score = 0;
      g.lives = MAX_LIVES;
      g.wave = 1;
      g.bugs = spawnBugs(1);
      g.bugSpeed = BUG_SPEED_INIT;
      g.bugDir = 1;
      g.bullets = [];
      g.powerups = [];
      g.particles = [];
      g.playerX = CANVAS_W / 2 - PLAYER_W / 2;
      g.shieldTimer = 0;
      g.comboCount = 0;
      g.comboTimer = 0;
      g.screenShake = 0;
      g.gameOver = false;
      g.started = true;
      setScore(0);
      setLives(MAX_LIVES);
      setGameOver(false);
      setStarted(true);
      setWave(1);
    } else if (!g.started) {
      g.started = true;
      setStarted(true);
      unlockAchievement('game_starter');
    }
  }, [spawnBugs, unlockAchievement]);

  // ---------- Drawing ----------
  const drawPlayer = useCallback((ctx: CanvasRenderingContext2D, x: number, hasShield: boolean, frame: number) => {
    ctx.save();
    // Engine glow
    const enginePulse = 0.5 + Math.sin(frame * 0.15) * 0.3;
    ctx.fillStyle = `rgba(34, 211, 238, ${enginePulse * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(x + PLAYER_W / 2, CANVAS_H - 22, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ship body
    ctx.fillStyle = '#22d3ee';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(x + PLAYER_W / 2, CANVAS_H - 52);
    ctx.lineTo(x + PLAYER_W + 2, CANVAS_H - 28);
    ctx.lineTo(x + PLAYER_W - 4, CANVAS_H - 24);
    ctx.lineTo(x + 4, CANVAS_H - 24);
    ctx.lineTo(x - 2, CANVAS_H - 28);
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0a0e1a';
    ctx.beginPath();
    ctx.moveTo(x + PLAYER_W / 2, CANVAS_H - 46);
    ctx.lineTo(x + PLAYER_W / 2 + 6, CANVAS_H - 34);
    ctx.lineTo(x + PLAYER_W / 2 - 6, CANVAS_H - 34);
    ctx.closePath();
    ctx.fill();

    // Code symbol
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 7px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('</>', x + PLAYER_W / 2, CANVAS_H - 35);

    // Shield
    if (hasShield) {
      const shieldAlpha = 0.3 + Math.sin(frame * 0.2) * 0.15;
      ctx.strokeStyle = `rgba(74, 222, 128, ${shieldAlpha + 0.3})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(x + PLAYER_W / 2, CANVAS_H - 36, 26, 0, Math.PI * 2);
      ctx.stroke();
      // Inner shield
      ctx.strokeStyle = `rgba(74, 222, 128, ${shieldAlpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + PLAYER_W / 2, CANVAS_H - 36, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  const drawBug = useCallback((ctx: CanvasRenderingContext2D, bug: Bug, frame: number) => {
    if (!bug.alive) return;
    ctx.save();

    const colors = ['#f472b6', '#a78bfa', '#fb923c', '#facc15'];
    const glows = ['rgba(244,114,182,0.4)', 'rgba(167,139,250,0.4)', 'rgba(251,146,60,0.4)', 'rgba(250,204,21,0.4)'];
    const color = colors[bug.row % colors.length];
    const glow = glows[bug.row % glows.length];

    const wobbleX = Math.sin(frame * 0.04 + bug.x * 0.02) * 2;
    const wobbleY = Math.cos(frame * 0.06 + bug.y * 0.01) * 1.5;
    const bx = bug.x + wobbleX;
    const by = bug.y + wobbleY;

    // Outer glow
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(bx + BUG_W / 2, by + BUG_H / 2, BUG_W / 2 + 4, BUG_H / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(bx + BUG_W / 2, by + BUG_H / 2, BUG_W / 2 - 1, BUG_H / 2 - 1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Face
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0a0e1a';
    ctx.beginPath();
    ctx.arc(bx + BUG_W / 2 - 5, by + BUG_H / 2 - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(bx + BUG_W / 2 + 5, by + BUG_H / 2 - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupils (look at player if possible)
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(bx + BUG_W / 2 - 5, by + BUG_H / 2 - 1, 1, 0, Math.PI * 2);
    ctx.arc(bx + BUG_W / 2 + 5, by + BUG_H / 2 - 1, 1, 0, Math.PI * 2);
    ctx.fill();

    // Legs (animated)
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    const legPhase = Math.sin(frame * 0.1 + bug.x) * 3;
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const lx = bx + BUG_W / 2 + side * (BUG_W / 2 - 3);
        const ly = by + BUG_H / 2 - 4 + i * 5;
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + side * (6 + legPhase * (i % 2 === 0 ? 1 : -1)), ly + 3);
        ctx.stroke();
      }
    }

    ctx.restore();
  }, []);

  // ---------- Main game loop ----------
  const gameLoop = useCallback(() => {
    const g = gameRef.current;
    const canvas = canvasRef.current;
    if (!g || !canvas || !g.running) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    g.animFrame++;

    // Screen shake offset
    let shakeX = 0, shakeY = 0;
    if (g.screenShake > 0) {
      g.screenShake *= 0.85;
      shakeX = (Math.random() - 0.5) * g.screenShake;
      shakeY = (Math.random() - 0.5) * g.screenShake;
      if (g.screenShake < 0.5) g.screenShake = 0;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // --- Background ---
    // Gradient bg
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bgGrad.addColorStop(0, '#050816');
    bgGrad.addColorStop(0.5, '#0a0e1a');
    bgGrad.addColorStop(1, '#0d1225');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-5, -5, CANVAS_W + 10, CANVAS_H + 10);

    // Animated stars
    for (const star of g.bgStars) {
      star.y += star.speed;
      if (star.y > CANVAS_H) { star.y = 0; star.x = Math.random() * CANVAS_W; }
      const pulse = star.brightness + Math.sin(g.animFrame * 0.03 + star.x) * 0.15;
      ctx.fillStyle = `rgba(148, 163, 184, ${pulse})`;
      ctx.fillRect(star.x, star.y, 1.5, 1.5);
    }

    // Subtle grid
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.15)';
    ctx.lineWidth = 0.5;
    const gridOffset = (g.animFrame * 0.3) % 40;
    for (let x = -40 + gridOffset; x < CANVAS_W + 40; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke();
    }
    for (let y = -40 + gridOffset; y < CANVAS_H + 40; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
    }

    // --- Game states ---
    if (g.gameOver) {
      ctx.restore();
      // Render game over
      ctx.save();
      ctx.fillStyle = '#050816';
      ctx.globalAlpha = 0.7;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f472b6';
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 30;
      ctx.font = 'bold 24px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 40);
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#22d3ee';
      ctx.font = '14px "Press Start 2P", monospace';
      ctx.fillText(`${g.score}`, CANVAS_W / 2, CANVAS_H / 2 + 10);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#64748b';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.fillText('+' + Math.floor(g.score / 2) + ' XP EARNED', CANVAS_W / 2, CANVAS_H / 2 + 35);
      const blink = Math.floor(g.animFrame / 25) % 2;
      if (blink) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('TAP OR PRESS ENTER', CANVAS_W / 2, CANVAS_H / 2 + 65);
      }
      ctx.restore();
      requestAnimationFrame(gameLoop);
      return;
    }

    if (!g.started) {
      ctx.restore();
      ctx.save();
      // Title screen
      const titlePulse = 0.8 + Math.sin(g.animFrame * 0.05) * 0.2;
      ctx.fillStyle = `rgba(34, 211, 238, ${titlePulse})`;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 25;
      ctx.font = 'bold 18px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CODE INVADERS', CANVAS_W / 2, CANVAS_H / 2 - 50);

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#64748b';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.fillText('ARROWS / SWIPE TO MOVE', CANVAS_W / 2, CANVAS_H / 2);
      ctx.fillText('SPACE / TAP TO SHOOT', CANVAS_W / 2, CANVAS_H / 2 + 18);

      const blink = Math.floor(g.animFrame / 25) % 2;
      if (blink) {
        ctx.fillStyle = '#22d3ee';
        ctx.font = '8px "Press Start 2P", monospace';
        ctx.fillText('TAP OR PRESS ENTER', CANVAS_W / 2, CANVAS_H / 2 + 55);
      }

      // Draw some decorative bugs floating
      for (let i = 0; i < 5; i++) {
        const dx = CANVAS_W / 2 + Math.sin(g.animFrame * 0.02 + i * 1.5) * 150;
        const dy = CANVAS_H / 2 - 100 + Math.cos(g.animFrame * 0.03 + i) * 30;
        drawBug(ctx, { x: dx - BUG_W / 2, y: dy - BUG_H / 2, alive: true, row: i, hitAnim: 0 }, g.animFrame);
      }
      ctx.restore();
      requestAnimationFrame(gameLoop);
      return;
    }

    // --- Input ---
    if (g.moveLeft) g.playerX = Math.max(0, g.playerX - PLAYER_SPEED);
    if (g.moveRight) g.playerX = Math.min(CANVAS_W - PLAYER_W, g.playerX + PLAYER_SPEED);

    // --- Update bullets ---
    g.bullets = g.bullets.filter(b => { b.y -= BULLET_SPEED; return b.y > -BULLET_H; });

    // --- Update bugs ---
    let shouldDrop = false;
    const aliveBugs = g.bugs.filter(b => b.alive);
    for (const bug of aliveBugs) {
      bug.x += g.bugSpeed * g.bugDir;
      if (bug.x <= 0 || bug.x + BUG_W >= CANVAS_W) shouldDrop = true;
    }
    if (shouldDrop) {
      g.bugDir *= -1;
      for (const bug of aliveBugs) {
        bug.y += BUG_DROP;
        if (bug.y + BUG_H >= CANVAS_H - 55) {
          g.gameOver = true;
          setGameOver(true);
          setHighScore(g.score);
          addXP(Math.floor(g.score / 2));
          onGameOver?.(g.score);
        }
      }
    }

    // --- Combo timer ---
    if (g.comboTimer > 0) {
      g.comboTimer--;
      if (g.comboTimer <= 0) g.comboCount = 0;
    }

    // --- Collision: bullets → bugs ---
    for (const bullet of g.bullets) {
      for (const bug of g.bugs) {
        if (!bug.alive) continue;
        if (
          bullet.x < bug.x + BUG_W && bullet.x + BULLET_W > bug.x &&
          bullet.y < bug.y + BUG_H && bullet.y + BULLET_H > bug.y
        ) {
          bug.alive = false;
          bullet.y = -100;
          
          // Combo system
          g.comboCount++;
          g.comboTimer = 90; // 1.5s combo window
          const comboMultiplier = Math.min(g.comboCount, 5);
          const points = 10 * comboMultiplier;
          g.score += points;
          
          setScore(g.score);
          onScore?.(g.score);
          
          // Visual feedback
          g.screenShake = 3 + comboMultiplier;
          spawnParticles(bug.x + BUG_W / 2, bug.y + BUG_H / 2, '#f472b6', 10, true);
          spawnParticles(bug.x + BUG_W / 2, bug.y + BUG_H / 2, '#facc15', 5);

          // Powerup drop
          if (Math.random() < 0.18) {
            g.powerups.push({
              x: bug.x + BUG_W / 2 - POWERUP_SIZE / 2,
              y: bug.y,
              type: Math.random() < 0.7 ? 'commit' : 'shield',
            });
          }

          // Achievements
          if (g.score >= 100) unlockAchievement('bug_slayer_100');
          if (g.score >= 500) unlockAchievement('code_master_500');
          if (g.score >= 1000) unlockAchievement('legend_1000');
        }
      }
    }

    // --- Wave clear ---
    if (g.bugs.every(b => !b.alive)) {
      g.wave++;
      setWave(g.wave);
      g.bugSpeed = BUG_SPEED_INIT + g.wave * 0.15;
      g.bugs = spawnBugs(g.wave);
      g.bugDir = 1;
      addXP(50);
      spawnParticles(CANVAS_W / 2, CANVAS_H / 2, '#4ade80', 30, true);
    }

    // --- Update powerups ---
    g.powerups = g.powerups.filter(p => {
      p.y += POWERUP_SPEED;
      if (
        p.x < g.playerX + PLAYER_W && p.x + POWERUP_SIZE > g.playerX &&
        p.y + POWERUP_SIZE >= CANVAS_H - 50 && p.y < CANVAS_H - 26
      ) {
        if (p.type === 'commit') {
          g.score += 25;
          setScore(g.score);
          spawnParticles(p.x + POWERUP_SIZE / 2, p.y, '#4ade80', 12, true);
        } else {
          g.shieldTimer = 180;
          spawnParticles(p.x + POWERUP_SIZE / 2, p.y, '#a78bfa', 12, true);
        }
        return false;
      }
      return p.y < CANVAS_H;
    });

    if (g.shieldTimer > 0) g.shieldTimer--;

    // --- Update particles ---
    g.particles = g.particles.filter(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      p.vx *= 0.96;
      p.vy *= 0.96;
      return p.life > 0;
    });

    // --- Draw game objects ---

    // Bullets (with trail)
    for (const b of g.bullets) {
      ctx.save();
      const grad = ctx.createLinearGradient(b.x + BULLET_W / 2, b.y, b.x + BULLET_W / 2, b.y + BULLET_H + 8);
      grad.addColorStop(0, '#22d3ee');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(b.x - 1, b.y, BULLET_W + 2, BULLET_H + 8);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 6;
      ctx.fillRect(b.x, b.y, BULLET_W, BULLET_H);
      ctx.restore();
    }

    // Bugs
    for (const bug of g.bugs) drawBug(ctx, bug, g.animFrame);

    // Powerups
    for (const p of g.powerups) {
      ctx.save();
      const floatY = Math.sin(g.animFrame * 0.1 + p.x) * 3;
      const py = p.y + floatY;
      if (p.type === 'commit') {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.15)';
        ctx.beginPath();
        ctx.arc(p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2, POWERUP_SIZE, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2, POWERUP_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#0a0e1a';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('+', p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2 + 3);
      } else {
        ctx.fillStyle = 'rgba(167, 139, 250, 0.15)';
        ctx.beginPath();
        ctx.arc(p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2, POWERUP_SIZE, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a78bfa';
        ctx.shadowColor = '#a78bfa';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2, POWERUP_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.font = '7px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('S', p.x + POWERUP_SIZE / 2, py + POWERUP_SIZE / 2 + 3);
      }
      ctx.restore();
    }

    // Particles
    for (const p of g.particles) {
      ctx.save();
      ctx.globalAlpha = (p.life / p.maxLife) * 0.9;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Player
    drawPlayer(ctx, g.playerX, g.shieldTimer > 0, g.animFrame);

    // --- HUD ---
    ctx.save();
    // Score
    ctx.fillStyle = '#22d3ee';
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 5;
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${g.score}`, 10, 20);

    // Combo
    if (g.comboCount > 1) {
      ctx.fillStyle = '#facc15';
      ctx.shadowColor = '#facc15';
      ctx.font = '7px "Press Start 2P", monospace';
      ctx.fillText(`x${g.comboCount} COMBO`, 10, 35);
    }

    // Wave
    ctx.fillStyle = '#94a3b8';
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillText(`WAVE ${g.wave}`, CANVAS_W / 2, 20);

    // Lives
    ctx.textAlign = 'right';
    for (let i = 0; i < g.lives; i++) {
      ctx.fillStyle = '#f472b6';
      ctx.shadowColor = '#f472b6';
      ctx.shadowBlur = 5;
      ctx.fillText('♥', CANVAS_W - 10 - i * 20, 20);
    }
    ctx.restore();

    ctx.restore(); // end screen shake

    requestAnimationFrame(gameLoop);
  }, [drawPlayer, drawBug, spawnParticles, spawnBugs, addXP, unlockAchievement, setHighScore, onScore, onGameOver]);

  // ---------- Keyboard input ----------
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') g.moveLeft = true;
      if (e.key === 'ArrowRight' || e.key === 'd') g.moveRight = true;
      if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); fireBullet(); }
      if (e.key === 'Enter') { e.preventDefault(); startGame(); }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') g.moveLeft = false;
      if (e.key === 'ArrowRight' || e.key === 'd') g.moveRight = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [fireBullet, startGame]);

  // ---------- Touch input ----------
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let touchStartX = 0;
    let activeTouches = new Map<number, { startX: number; startY: number; currentX: number }>();

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const g = gameRef.current;
      if (!g) return;

      // Tap to start/restart
      if (!g.started || g.gameOver) {
        startGame();
        return;
      }

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const rect = container.getBoundingClientRect();
        const touchX = t.clientX - rect.left;
        const relX = touchX / rect.width;

        activeTouches.set(t.identifier, {
          startX: t.clientX,
          startY: t.clientY,
          currentX: t.clientX,
        });

        // Right half = shoot, left half = also track for movement
        if (relX > 0.6) {
          fireBullet();
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const g = gameRef.current;
      if (!g || !g.started || g.gameOver) return;

      // Use the first touch for movement
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        const info = activeTouches.get(t.identifier);
        if (!info) continue;
        info.currentX = t.clientX;
      }

      // Calculate net movement from all touches
      g.moveLeft = false;
      g.moveRight = false;
      for (const [, info] of activeTouches) {
        const dx = info.currentX - info.startX;
        if (dx < -15) g.moveLeft = true;
        if (dx > 15) g.moveRight = true;
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      const g = gameRef.current;
      if (!g) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        activeTouches.delete(t.identifier);
      }

      if (activeTouches.size === 0) {
        g.moveLeft = false;
        g.moveRight = false;
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [fireBullet, startGame]);

  // ---------- Initialize ----------
  useEffect(() => {
    gameRef.current = {
      running: true,
      playerX: CANVAS_W / 2 - PLAYER_W / 2,
      bullets: [],
      bugs: spawnBugs(1),
      bugDir: 1,
      bugSpeed: BUG_SPEED_INIT,
      particles: [],
      powerups: [],
      score: 0,
      lives: MAX_LIVES,
      moveLeft: false,
      moveRight: false,
      lastFire: 0,
      animFrame: 0,
      wave: 1,
      shieldTimer: 0,
      gameOver: false,
      started: false,
      screenShake: 0,
      comboCount: 0,
      comboTimer: 0,
      bgStars: createBgStars(),
    };
    requestAnimationFrame(gameLoop);
    return () => { if (gameRef.current) gameRef.current.running = false; };
  }, []);

  return (
    <div ref={containerRef} className="game-canvas-wrapper" style={{ width: mini ? `${CANVAS_W * scale}px` : '100%', maxWidth: `${CANVAS_W}px` }}>
      <div className="game-canvas-container">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          style={{ width: '100%', height: 'auto' }}
          tabIndex={0}
        />
      </div>
      {/* Mobile touch controls overlay */}
      {!mini && (
        <div className="touch-controls">
          <div className="touch-controls__zone touch-controls__left"
            onTouchStart={(e) => { e.preventDefault(); const g = gameRef.current; if (g) g.moveLeft = true; }}
            onTouchEnd={(e) => { e.preventDefault(); const g = gameRef.current; if (g) g.moveLeft = false; }}
          >
            <div className="touch-btn">◀</div>
          </div>
          <div className="touch-controls__zone touch-controls__fire"
            onTouchStart={(e) => { e.preventDefault(); fireBullet(); }}
          >
            <div className="touch-btn touch-btn--fire">FIRE</div>
          </div>
          <div className="touch-controls__zone touch-controls__right"
            onTouchStart={(e) => { e.preventDefault(); const g = gameRef.current; if (g) g.moveRight = true; }}
            onTouchEnd={(e) => { e.preventDefault(); const g = gameRef.current; if (g) g.moveRight = false; }}
          >
            <div className="touch-btn">▶</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeInvaders;
