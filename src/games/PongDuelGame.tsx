import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const W = 780;
const H = 460;

export const PongDuelGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef, inviteSession }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;
  const [mode, setMode] = useState<'ai-easy' | 'ai-pro' | '2p'>(inviteSession ? '2p' : 'ai-pro');
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [scores, setScores] = useState({ p1: 0, p2: 0, winner: '' });

  useEffect(() => {
    if (inviteSession) setMode('2p');
  }, [inviteSession]);

  const stRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    mode: 'ai-pro' as 'ai-easy' | 'ai-pro' | '2p',
    p1Y: H / 2 - 48,
    p2Y: H / 2 - 48,
    bx: W / 2,
    by: H / 2,
    bvx: 6,
    bvy: 3,
    p1: 0,
    p2: 0,
    rally: 0,
    keys: {} as Record<string, boolean>,
    trail: [] as { x: number; y: number }[],
  });

  stRef.current.mode = mode;

  const serve = (dir: number) => {
    const st = stRef.current;
    st.bx = W / 2;
    st.by = H / 2;
    st.bvx = 6.2 * dir;
    st.bvy = (Math.random() - 0.5) * 6;
    st.rally = 0;
    st.trail = [];
  };

  const start = () => {
    const st = stRef.current;
    st.p1 = 0;
    st.p2 = 0;
    st.p1Y = H / 2 - 48;
    st.p2Y = H / 2 - 48;
    st.status = 'playing';
    serve(Math.random() > 0.5 ? 1 : -1);
    setScores({ p1: 0, p2: 0, winner: '' });
    setStatus('playing');
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
      stRef.current.keys[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => {
      stRef.current.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const PAD_H = 96;
    const PAD_W = 14;

    const loop = () => {
      const st = stRef.current;
      if (st.status === 'playing') {
        // Player 1: W/S (or Up/Down when vs AI)
        const p1Up = st.keys['w'] || (st.mode !== '2p' && st.keys['arrowup']);
        const p1Down = st.keys['s'] || (st.mode !== '2p' && st.keys['arrowdown']);
        if (p1Up) st.p1Y -= 7.4;
        if (p1Down) st.p1Y += 7.4;
        st.p1Y = Math.max(8, Math.min(H - PAD_H - 8, st.p1Y));

        // Player 2 or AI
        if (st.mode === '2p') {
          if (st.keys['arrowup']) st.p2Y -= 7.4;
          if (st.keys['arrowdown']) st.p2Y += 7.4;
        } else {
          const aiSpeed = st.mode === 'ai-pro' ? 5.6 : 3.8;
          const target = st.by - PAD_H / 2;
          if (Math.abs(target - st.p2Y) > 8) {
            st.p2Y += Math.sign(target - st.p2Y) * aiSpeed;
          }
        }
        st.p2Y = Math.max(8, Math.min(H - PAD_H - 8, st.p2Y));

        st.bx += st.bvx;
        st.by += st.bvy;
        st.trail.push({ x: st.bx, y: st.by });
        if (st.trail.length > 14) st.trail.shift();

        if (st.by < 10) { st.by = 10; st.bvy = Math.abs(st.bvy); soundEngine.playSfx('click', muted); }
        if (st.by > H - 10) { st.by = H - 10; st.bvy = -Math.abs(st.bvy); soundEngine.playSfx('click', muted); }

        // Left paddle hit
        if (st.bvx < 0 && st.bx <= 38 + PAD_W && st.bx >= 26 && st.by >= st.p1Y - 8 && st.by <= st.p1Y + PAD_H + 8) {
          const rel = (st.by - (st.p1Y + PAD_H / 2)) / (PAD_H / 2);
          const sp = Math.min(13.5, Math.hypot(st.bvx, st.bvy) * 1.05);
          st.bvx = Math.abs(Math.cos(rel * 1.1) * sp);
          st.bvy = Math.sin(rel * 1.1) * sp;
          st.rally++;
          soundEngine.playSfx('score', muted);
        }

        // Right paddle hit
        if (st.bvx > 0 && st.bx >= W - 38 - PAD_W && st.bx <= W - 26 && st.by >= st.p2Y - 8 && st.by <= st.p2Y + PAD_H + 8) {
          const rel = (st.by - (st.p2Y + PAD_H / 2)) / (PAD_H / 2);
          const sp = Math.min(13.5, Math.hypot(st.bvx, st.bvy) * 1.05);
          st.bvx = -Math.abs(Math.cos(rel * 1.1) * sp);
          st.bvy = Math.sin(rel * 1.1) * sp;
          st.rally++;
          soundEngine.playSfx('score', muted);
        }

        // Scoring
        if (st.bx < 0) {
          st.p2 += 1;
          soundEngine.playSfx('hit', muted);
          serve(1);
        } else if (st.bx > W) {
          st.p1 += 1;
          soundEngine.playSfx('combo', muted);
          onScore?.(st.p1 * 15);
          serve(-1);
        }

        if (st.p1 >= 7 || st.p2 >= 7) {
          st.status = 'over';
          const winner = st.p1 >= 7 ? 'Player 1 Wins!' : st.mode === '2p' ? 'Player 2 Wins!' : 'Cyber AI Wins!';
          setStatus('over');
          setScores({ p1: st.p1, p2: st.p2, winner });
          soundEngine.playSfx(st.p1 >= 7 ? 'win' : 'gameover', muted);
          onGameOver?.(st.p1 * 15 + (st.p1 >= 7 ? 50 : 0), { won: st.p1 >= 7 });
        } else {
          setScores((prev) => (prev.p1 !== st.p1 || prev.p2 !== st.p2 ? { ...prev, p1: st.p1, p2: st.p2 } : prev));
        }
      }

      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#071118';
        ctx.fillRect(0, 0, W, H);

        // Center dashed line
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 12]);
        ctx.beginPath();
        ctx.moveTo(W / 2, 16);
        ctx.lineTo(W / 2, H - 16);
        ctx.stroke();
        ctx.setLineDash([]);

        // Scores in background
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.font = 'bold 64px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String(st.p1), W / 2 - 90, 86);
        ctx.fillText(String(st.p2), W / 2 + 90, 86);

        // Paddles
        ctx.fillStyle = '#c6ff3d';
        ctx.beginPath();
        ctx.roundRect(30, st.p1Y, PAD_W, PAD_H, 7);
        ctx.fill();

        ctx.fillStyle = '#ff3b8b';
        ctx.beginPath();
        ctx.roundRect(W - 30 - PAD_W, st.p2Y, PAD_W, PAD_H, 7);
        ctx.fill();

        // Trail & Ball
        st.trail.forEach((t, i) => {
          ctx.fillStyle = `rgba(44, 232, 245, ${(i / st.trail.length) * 0.45})`;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 4 + (i / st.trail.length) * 5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(st.bx, st.by, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, onGameOver, onScore, cRef]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#071118] p-3 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[780px] mb-2 gap-2 text-xs font-mono-code">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d] font-bold">
            {inviteSession ? inviteSession.hostName : 'P1'}: {scores.p1}
          </span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ff3b8b] font-bold">
            {mode === '2p' ? (inviteSession ? inviteSession.guestName || 'Friend' : 'P2') : 'AI'}: {scores.p2}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {([
            ['ai-easy', 'vs AI Easy'],
            ['ai-pro', 'vs AI Pro'],
            ['2p', 'Local 2-Player'],
          ] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded cursor-pointer ${mode === m ? 'bg-[#c6ff3d] text-black font-bold' : 'bg-white/10 text-white/75'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full max-w-[780px]">
        <canvas ref={cRef} width={W} height={H} className="w-full h-auto rounded-xl border border-white/10 block" />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'PONG CYBER DUEL' : scores.winner}
            </div>
            <p className="text-sm text-white/75 mb-4">
              {mode === '2p'
                ? 'Player 1: W / S keys • Player 2: Up / Down Arrows. First to 7 wins!'
                : 'Use W / S or Up / Down Arrows to outplay the Cyber AI. First to 7 wins!'}
            </p>
            <button onClick={start} className="px-6 py-2.5 rounded-xl bg-[#c6ff3d] text-black font-bold text-sm cursor-pointer">
              {status === 'over' ? 'Rematch' : 'Start Match'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
