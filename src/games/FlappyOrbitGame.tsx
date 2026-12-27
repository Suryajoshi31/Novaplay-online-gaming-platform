import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const W = 720;
const H = 460;

export const FlappyOrbitGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);

  const stRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    y: H / 2,
    vy: 0,
    score: 0,
    pipes: [] as { x: number; gapY: number; passed: boolean }[],
    trail: [] as { x: number; y: number }[],
    frame: 0,
  });

  const flap = () => {
    const st = stRef.current;
    if (st.status === 'ready' || st.status === 'over') {
      st.status = 'playing';
      st.y = H / 2;
      st.vy = -7.2;
      st.score = 0;
      st.pipes = [];
      st.trail = [];
      st.frame = 0;
      setScore(0);
      setStatus('playing');
      soundEngine.playSfx('jump', muted);
      return;
    }
    st.vy = -7.2;
    soundEngine.playSfx('jump', muted);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [muted]);

  useEffect(() => {
    let raf = 0;
    const GAP = 136;
    const PIPE_W = 58;

    const loop = () => {
      const st = stRef.current;
      if (st.status === 'playing') {
        st.frame++;
        st.vy += 0.36;
        st.y += st.vy;
        st.trail.push({ x: 180, y: st.y });
        if (st.trail.length > 22) st.trail.shift();
        st.trail.forEach((t) => (t.x -= 3.5));

        if (st.frame % 95 === 10) {
          st.pipes.push({ x: W + 40, gapY: 95 + Math.random() * (H - 190 - GAP), passed: false });
        }

        const speed = 3.5 + Math.min(2.2, st.score * 0.08);
        for (let i = st.pipes.length - 1; i >= 0; i--) {
          const p = st.pipes[i];
          p.x -= speed;
          if (!p.passed && p.x + PIPE_W < 180) {
            p.passed = true;
            st.score += 1;
            setScore(st.score);
            onScore?.(st.score);
            soundEngine.playSfx('score', muted);
          }
          // Collision
          const hitX = 180 + 14 > p.x && 180 - 14 < p.x + PIPE_W;
          const hitY = st.y - 14 < p.gapY || st.y + 14 > p.gapY + GAP;
          if (hitX && hitY) {
            st.status = 'over';
            setStatus('over');
            soundEngine.playSfx('gameover', muted);
            onGameOver?.(st.score);
          }
          if (p.x + PIPE_W < -20) st.pipes.splice(i, 1);
        }

        if (st.y < 14 || st.y > H - 14) {
          st.status = 'over';
          setStatus('over');
          soundEngine.playSfx('gameover', muted);
          onGameOver?.(st.score);
        }
      }

      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#071a26');
        g.addColorStop(1, '#102d3e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Pipes
        st.pipes.forEach((p) => {
          ctx.fillStyle = '#17b890';
          ctx.beginPath();
          ctx.roundRect(p.x, -6, PIPE_W, p.gapY + 6, 8);
          ctx.roundRect(p.x, p.gapY + GAP, PIPE_W, H - (p.gapY + GAP) + 6, 8);
          ctx.fill();
          ctx.fillStyle = '#c6ff3d';
          ctx.fillRect(p.x - 4, p.gapY - 12, PIPE_W + 8, 12);
          ctx.fillRect(p.x - 4, p.gapY + GAP, PIPE_W + 8, 12);
        });

        // Trail
        st.trail.forEach((t, i) => {
          ctx.fillStyle = `rgba(44, 232, 245, ${(i / st.trail.length) * 0.5})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4 + (i / st.trail.length) * 6, 0, Math.PI * 2);
          ctx.fill();
        });

        // Orbiter bird
        ctx.save();
        ctx.translate(180, st.y);
        ctx.rotate(Math.max(-0.5, Math.min(0.6, st.vy * 0.06)));
        ctx.fillStyle = '#ffb020';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(6, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090d12';
        ctx.beginPath();
        ctx.arc(7.5, -4, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff5d3a';
        ctx.beginPath();
        ctx.moveTo(13, -1);
        ctx.lineTo(24, 3);
        ctx.lineTo(13, 7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, onGameOver, onScore, cRef]);

  const medal = score >= 30 ? '💎 Platinum' : score >= 20 ? '🥇 Gold' : score >= 10 ? '🥈 Silver' : score >= 5 ? '🥉 Bronze' : null;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#071a26] p-3 select-none">
      <div className="flex items-center justify-between w-full max-w-[720px] mb-2 text-xs font-mono-code">
        <span className="px-2.5 py-1 rounded bg-white/5 text-[#2ce8f5] font-bold">GATES: {score}</span>
        {medal && <span className="px-2.5 py-1 rounded bg-white/10 text-[#ffb020] font-bold">{medal}</span>}
      </div>
      <div className="relative w-full max-w-[720px]">
        <canvas
          ref={cRef}
          width={W}
          height={H}
          onPointerDown={flap}
          className="w-full h-auto rounded-xl border border-white/10 block cursor-pointer"
        />
        {status !== 'playing' && (
          <div
            onClick={flap}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4 cursor-pointer"
          >
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'FLAPPY ORBIT' : 'SIGNAL LOST'}
            </div>
            <p className="text-sm text-white/75 mb-4">
              {status === 'over' ? `Passed ${score} gates${medal ? ` — ${medal} Medal!` : ''}` : 'Tap, Click, or press Space to pulse upward through plasma gates.'}
            </p>
            <button className="px-6 py-2.5 rounded-xl bg-[#2ce8f5] text-black font-bold text-sm">
              {status === 'over' ? 'Fly Again' : 'Tap to Launch'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
