import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const W = 780;
const H = 400;
const GROUND = 330;

export const CyberRunnerGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);

  const stRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    y: GROUND,
    vy: 0,
    jumpsLeft: 2,
    ducking: false,
    speed: 6.2,
    distance: 0,
    bonus: 0,
    nextSpawn: 40,
    obstacles: [] as { x: number; y: number; w: number; h: number; kind: 'spike' | 'drone' }[],
    shards: [] as { x: number; y: number }[],
    frame: 0,
  });

  const start = () => {
    const st = stRef.current;
    st.status = 'playing';
    st.y = GROUND;
    st.vy = 0;
    st.jumpsLeft = 2;
    st.ducking = false;
    st.speed = 6.2;
    st.distance = 0;
    st.bonus = 0;
    st.nextSpawn = 45;
    st.obstacles = [];
    st.shards = [];
    st.frame = 0;
    setScore(0);
    setStatus('playing');
    soundEngine.playSfx('click', muted);
  };

  const jump = () => {
    const st = stRef.current;
    if (st.status !== 'playing') {
      start();
      return;
    }
    if (st.jumpsLeft > 0) {
      st.vy = st.jumpsLeft === 2 ? -12.6 : -10.8;
      st.jumpsLeft -= 1;
      soundEngine.playSfx('jump', muted);
    }
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'arrowup' || k === 'w') jump();
      if (k === 'arrowdown' || k === 's') stRef.current.ducking = true;
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowdown' || k === 's') stRef.current.ducking = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [muted]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const st = stRef.current;
      if (st.status === 'playing') {
        st.frame++;
        st.speed = Math.min(13.5, 6.2 + st.distance * 0.0028);
        st.distance += st.speed * 0.14;
        const total = Math.floor(st.distance) + st.bonus;
        if (st.frame % 4 === 0) {
          setScore(total);
          if (st.frame % 24 === 0) onScore?.(total);
        }

        st.vy += st.ducking ? 1.15 : 0.68;
        st.y += st.vy;
        if (st.y >= GROUND) {
          st.y = GROUND;
          st.vy = 0;
          st.jumpsLeft = 2;
        }

        st.nextSpawn--;
        if (st.nextSpawn <= 0) {
          const isDrone = Math.random() < 0.36;
          if (isDrone) {
            st.obstacles.push({ x: W + 30, y: GROUND - 66, w: 44, h: 24, kind: 'drone' });
          } else {
            const h = 34 + Math.random() * 24;
            st.obstacles.push({ x: W + 30, y: GROUND - h, w: 28, h, kind: 'spike' });
          }
          if (Math.random() < 0.55) {
            st.shards.push({ x: W + 110, y: GROUND - (isDrone ? 24 : 95) });
          }
          st.nextSpawn = Math.max(32, Math.floor(78 - st.speed * 2.8 + Math.random() * 34));
        }

        const pH = st.ducking && st.y >= GROUND - 4 ? 26 : 52;
        const pW = 30;
        const pX = 110;
        const pTop = st.y - pH;

        for (let i = st.shards.length - 1; i >= 0; i--) {
          const s = st.shards[i];
          s.x -= st.speed;
          if (Math.abs(s.x - (pX + pW / 2)) < 24 && Math.abs(s.y - (pTop + pH / 2)) < 28) {
            st.bonus += 35;
            soundEngine.playSfx('score', muted);
            st.shards.splice(i, 1);
          } else if (s.x < -30) {
            st.shards.splice(i, 1);
          }
        }

        for (let i = st.obstacles.length - 1; i >= 0; i--) {
          const o = st.obstacles[i];
          o.x -= st.speed;
          if (pX + pW - 6 > o.x && pX + 6 < o.x + o.w && pTop + pH - 4 > o.y && pTop + 4 < o.y + o.h) {
            st.status = 'over';
            setStatus('over');
            const final = Math.floor(st.distance) + st.bonus;
            setScore(final);
            soundEngine.playSfx('gameover', muted);
            onGameOver?.(final);
          }
          if (o.x + o.w < -30) st.obstacles.splice(i, 1);
        }
      }

      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#14081a');
        bg.addColorStop(1, '#240f2e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Parallax skyline
        ctx.fillStyle = 'rgba(255,59,139,0.12)';
        for (let i = 0; i < 12; i++) {
          const bx = ((i * 90 - (st.distance * 4) % 1080) + 1080) % 1080 - 90;
          const bh = 60 + ((i * 37) % 110);
          ctx.fillRect(bx, GROUND - bh, 64, bh);
        }

        // Ground
        ctx.fillStyle = '#0c0814';
        ctx.fillRect(0, GROUND, W, H - GROUND);
        ctx.strokeStyle = '#ff3b8b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, GROUND);
        ctx.lineTo(W, GROUND);
        ctx.stroke();

        // Shards
        st.shards.forEach((s) => {
          ctx.fillStyle = '#2ce8f5';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 9, 0, Math.PI * 2);
          ctx.fill();
        });

        // Obstacles
        st.obstacles.forEach((o) => {
          if (o.kind === 'spike') {
            ctx.fillStyle = '#ff5d3a';
            ctx.beginPath();
            ctx.moveTo(o.x, o.y + o.h);
            ctx.lineTo(o.x + o.w / 2, o.y);
            ctx.lineTo(o.x + o.w, o.y + o.h);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = '#ffb020';
            ctx.beginPath();
            ctx.roundRect(o.x, o.y, o.w, o.h, 8);
            ctx.fill();
            ctx.fillStyle = '#ff3b8b';
            ctx.fillRect(o.x + 8, o.y + 8, 12, 6);
          }
        });

        // Runner
        const pH = st.ducking && st.y >= GROUND - 4 ? 26 : 52;
        ctx.fillStyle = '#c6ff3d';
        ctx.beginPath();
        ctx.roundRect(110, st.y - pH, 30, pH, 8);
        ctx.fill();
        ctx.fillStyle = '#090d12';
        ctx.fillRect(128, st.y - pH + 8, 8, 6);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, onGameOver, onScore, cRef]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#14081a] p-3 select-none">
      <div className="flex items-center justify-between w-full max-w-[780px] mb-2 text-xs font-mono-code">
        <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d] font-bold">SCORE: {score}</span>
        <span className="text-white/60">Space/↑: Double Jump • ↓: Slide</span>
      </div>
      <div className="relative w-full max-w-[780px]">
        <canvas
          ref={cRef}
          width={W}
          height={H}
          onPointerDown={jump}
          className="w-full h-auto rounded-xl border border-white/10 block cursor-pointer"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'CYBER RUNNER' : 'WIPEOUT!'}
            </div>
            <p className="text-sm text-white/75 mb-4">
              {status === 'over' ? `Final Score: ${score}` : 'Double-jump over spikes, slide under drones, collect cyan energy shards.'}
            </p>
            <button onClick={start} className="px-6 py-2.5 rounded-xl bg-[#ff3b8b] text-white font-bold text-sm cursor-pointer">
              {status === 'over' ? 'Run Again' : 'Start Sprint'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
