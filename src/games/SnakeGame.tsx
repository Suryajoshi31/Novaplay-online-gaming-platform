import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const COLS = 28;
const ROWS = 20;
const CELL = 24;

export const SnakeGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const internalRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || internalRef;

  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const [wrapWalls, setWrapWalls] = useState(true);
  const [combo, setCombo] = useState(1);

  const stateRef = useRef({
    snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: { x: 18, y: 10 },
    bonus: null as null | { x: number; y: number; ttl: number },
    score: 0,
    combo: 1,
    lastEatTime: 0,
    boost: false,
    status: 'ready' as 'ready' | 'playing' | 'paused' | 'over',
    wrapWalls: true,
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
  });

  stateRef.current.wrapWalls = wrapWalls;

  const spawnPoint = (snake: { x: number; y: number }[]) => {
    for (let i = 0; i < 200; i++) {
      const p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
      if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
    }
    return { x: 2, y: 2 };
  };

  const startGame = () => {
    const startSnake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    stateRef.current = {
      ...stateRef.current,
      snake: startSnake,
      dir: { x: 1, y: 0 },
      nextDir: { x: 1, y: 0 },
      food: spawnPoint(startSnake),
      bonus: null,
      score: 0,
      combo: 1,
      lastEatTime: 0,
      boost: false,
      status: 'playing',
      particles: [],
    };
    setScore(0);
    setCombo(1);
    setStatus('playing');
    soundEngine.playSfx('click', muted);
  };

  const turn = (dx: number, dy: number) => {
    const st = stateRef.current;
    if (st.status === 'ready' || st.status === 'over') {
      startGame();
    }
    if (st.dir.x + dx === 0 && st.dir.y + dy === 0) return;
    st.nextDir = { x: dx, y: dy };
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') turn(0, -1);
      else if (k === 'arrowdown' || k === 's') turn(0, 1);
      else if (k === 'arrowleft' || k === 'a') turn(-1, 0);
      else if (k === 'arrowright' || k === 'd') turn(1, 0);
      else if (k === ' ' || k === 'shift') stateRef.current.boost = true;
      else if (k === 'p') {
        const st = stateRef.current;
        if (st.status === 'playing') {
          st.status = 'paused';
          setStatus('paused');
        } else if (st.status === 'paused') {
          st.status = 'playing';
          setStatus('playing');
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'shift') stateRef.current.boost = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [muted]);

  useEffect(() => {
    let raf = 0;
    let lastTick = performance.now();

    const loop = (now: number) => {
      const st = stateRef.current;
      const baseStep = Math.max(58, 125 - Math.floor(st.score / 80) * 6);
      const stepMs = st.boost ? Math.max(38, baseStep * 0.55) : baseStep;

      if (st.status === 'playing' && now - lastTick >= stepMs) {
        lastTick = now;
        st.dir = st.nextDir;
        let nx = st.snake[0].x + st.dir.x;
        let ny = st.snake[0].y + st.dir.y;

        if (st.wrapWalls) {
          nx = (nx + COLS) % COLS;
          ny = (ny + ROWS) % ROWS;
        } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
          st.status = 'over';
          setStatus('over');
          soundEngine.playSfx('gameover', muted);
          onGameOver?.(st.score);
        }

        if (st.status === 'playing') {
          if (st.snake.some((s) => s.x === nx && s.y === ny)) {
            st.status = 'over';
            setStatus('over');
            soundEngine.playSfx('gameover', muted);
            onGameOver?.(st.score);
          } else {
            const head = { x: nx, y: ny };
            st.snake.unshift(head);

            let ate = false;
            if (head.x === st.food.x && head.y === st.food.y) {
              ate = true;
              const withinCombo = now - st.lastEatTime < 3500;
              st.combo = withinCombo ? Math.min(5, st.combo + 1) : 1;
              st.lastEatTime = now;
              const pts = 10 * st.combo;
              st.score += pts;
              setScore(st.score);
              setCombo(st.combo);
              onScore?.(st.score);
              soundEngine.playSfx(st.combo > 1 ? 'combo' : 'score', muted);

              for (let i = 0; i < 12; i++) {
                st.particles.push({
                  x: head.x * CELL + CELL / 2,
                  y: head.y * CELL + CELL / 2,
                  vx: (Math.random() - 0.5) * 5,
                  vy: (Math.random() - 0.5) * 5,
                  life: 1,
                  color: '#c6ff3d',
                });
              }

              st.food = spawnPoint(st.snake);
              if (!st.bonus && Math.random() < 0.32) {
                const bp = spawnPoint(st.snake);
                st.bonus = { ...bp, ttl: 55 };
              }
            } else if (st.bonus && head.x === st.bonus.x && head.y === st.bonus.y) {
              ate = true;
              st.score += 50;
              setScore(st.score);
              onScore?.(st.score);
              soundEngine.playSfx('win', muted);
              for (let i = 0; i < 18; i++) {
                st.particles.push({
                  x: head.x * CELL + CELL / 2,
                  y: head.y * CELL + CELL / 2,
                  vx: (Math.random() - 0.5) * 7,
                  vy: (Math.random() - 0.5) * 7,
                  life: 1,
                  color: '#ffb020',
                });
              }
              st.bonus = null;
            }

            if (!ate) st.snake.pop();
            if (st.bonus) {
              st.bonus.ttl -= 1;
              if (st.bonus.ttl <= 0) st.bonus = null;
            }
          }
        }
      }

      // Render
      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#090d12';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Subtle grid
        ctx.strokeStyle = 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= COLS; x++) {
          ctx.beginPath();
          ctx.moveTo(x * CELL, 0);
          ctx.lineTo(x * CELL, ROWS * CELL);
          ctx.stroke();
        }
        for (let y = 0; y <= ROWS; y++) {
          ctx.beginPath();
          ctx.moveTo(0, y * CELL);
          ctx.lineTo(COLS * CELL, y * CELL);
          ctx.stroke();
        }

        // Border indicator
        ctx.strokeStyle = st.wrapWalls ? 'rgba(44,232,245,0.35)' : 'rgba(255,93,58,0.65)';
        ctx.lineWidth = 3;
        ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);

        // Food
        const pulse = 1 + Math.sin(now / 160) * 0.14;
        ctx.save();
        ctx.fillStyle = '#ff5d3a';
        ctx.shadowColor = '#ff5d3a';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(st.food.x * CELL + CELL / 2, st.food.y * CELL + CELL / 2, 8 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Bonus orb
        if (st.bonus) {
          ctx.save();
          ctx.fillStyle = '#ffb020';
          ctx.shadowColor = '#ffb020';
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(st.bonus.x * CELL + CELL / 2, st.bonus.y * CELL + CELL / 2, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Snake
        st.snake.forEach((seg, idx) => {
          const isHead = idx === 0;
          const ratio = 1 - idx / Math.max(st.snake.length, 1);
          ctx.fillStyle = isHead ? '#c6ff3d' : `rgba(198, 255, 61, ${0.32 + ratio * 0.65})`;
          const pad = isHead ? 1.5 : 3;
          ctx.beginPath();
          ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, isHead ? 7 : 5);
          ctx.fill();

          if (isHead) {
            ctx.fillStyle = '#090d12';
            ctx.beginPath();
            ctx.arc(seg.x * CELL + CELL / 2 + st.dir.x * 4 - st.dir.y * 4, seg.y * CELL + CELL / 2 + st.dir.y * 4 + st.dir.x * 4, 2.3, 0, Math.PI * 2);
            ctx.arc(seg.x * CELL + CELL / 2 + st.dir.x * 4 + st.dir.y * 4, seg.y * CELL + CELL / 2 + st.dir.y * 4 - st.dir.x * 4, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Particles
        st.particles = st.particles.filter((p) => p.life > 0.05);
        st.particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.life *= 0.9;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life;
          ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
          ctx.globalAlpha = 1;
        });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, onGameOver, onScore, cRef]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#090d12] p-3 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[672px] mb-2 gap-2 text-xs font-mono-code">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-md bg-white/5 text-[#c6ff3d] font-bold">SCORE: {score}</span>
          <span className="px-2.5 py-1 rounded-md bg-white/5 text-[#2ce8f5]">COMBO x{combo}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWrapWalls((w) => !w)}
            className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white transition cursor-pointer"
          >
            Walls: {wrapWalls ? 'Portal Wrap' : 'Solid'}
          </button>
          <button
            onClick={startGame}
            className="px-3 py-1 rounded-md bg-[#c6ff3d] text-black font-bold hover:brightness-110 transition cursor-pointer"
          >
            {status === 'playing' ? 'Restart' : 'Play'}
          </button>
        </div>
      </div>

      <div className="relative w-full max-w-[672px]">
        <canvas
          ref={cRef}
          width={COLS * CELL}
          height={ROWS * CELL}
          className="w-full h-auto rounded-xl border border-white/10 shadow-2xl block"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'NEON SNAKE TURBO' : status === 'paused' ? 'PAUSED' : 'SYSTEM CRASHED'}
            </div>
            <p className="text-sm text-white/70 mb-4 max-w-sm">
              {status === 'over'
                ? `Final Score: ${score} — Chain apples quickly for up to x5 combo! Hold Space/Shift for Turbo.`
                : 'Use WASD or Arrow keys. Hold Space/Shift for Turbo Boost.'}
            </p>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-xl bg-[#c6ff3d] text-black font-bold text-sm hover:scale-105 transition cursor-pointer"
            >
              {status === 'paused' ? 'Restart Run' : 'Launch Game'}
            </button>
          </div>
        )}
      </div>

      {/* Touch D-Pad */}
      <div className="grid grid-cols-3 gap-1.5 mt-3 sm:hidden">
        <div />
        <button onClick={() => turn(0, -1)} className="w-12 h-10 rounded-lg bg-white/10 text-white font-bold">▲</button>
        <div />
        <button onClick={() => turn(-1, 0)} className="w-12 h-10 rounded-lg bg-white/10 text-white font-bold">◀</button>
        <button onClick={() => turn(0, 1)} className="w-12 h-10 rounded-lg bg-white/10 text-white font-bold">▼</button>
        <button onClick={() => turn(1, 0)} className="w-12 h-10 rounded-lg bg-white/10 text-white font-bold">▶</button>
      </div>
    </div>
  );
};
