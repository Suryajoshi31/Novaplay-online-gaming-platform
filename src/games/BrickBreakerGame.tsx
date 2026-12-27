import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const W = 760;
const H = 480;

export const BrickBreakerGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 });

  const stateRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    paddleX: W / 2 - 58,
    paddleW: 116,
    wideUntil: 0,
    score: 0,
    lives: 3,
    level: 1,
    keys: {} as Record<string, boolean>,
    balls: [{ x: W / 2, y: H - 62, vx: 4, vy: -4.8 }],
    bricks: [] as { x: number; y: number; w: number; h: number; hp: number; color: string }[],
    drops: [] as { x: number; y: number; kind: 'multi' | 'wide' }[],
  });

  const buildLevel = (lvl: number) => {
    const colors = ['#ff5d3a', '#ffb020', '#c6ff3d', '#2ce8f5', '#a855f7'];
    const rows = Math.min(6, 4 + Math.floor((lvl - 1) / 2));
    const cols = 10;
    const pad = 8;
    const bw = (W - 60 - pad * (cols - 1)) / cols;
    const bricks: typeof stateRef.current.bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: 30 + c * (bw + pad),
          y: 52 + r * 30,
          w: bw,
          h: 20,
          hp: r === 0 && lvl >= 2 ? 2 : 1,
          color: colors[r % colors.length],
        });
      }
    }
    stateRef.current.bricks = bricks;
  };

  const start = () => {
    const st = stateRef.current;
    st.status = 'playing';
    st.score = 0;
    st.lives = 3;
    st.level = 1;
    st.paddleW = 116;
    st.wideUntil = 0;
    st.paddleX = W / 2 - 58;
    st.balls = [{ x: W / 2, y: H - 62, vx: 3.8 * (Math.random() > 0.5 ? 1 : -1), vy: -5.2 }];
    st.drops = [];
    buildLevel(1);
    setStatus('playing');
    setHud({ score: 0, lives: 3, level: 1 });
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      stateRef.current.keys[e.key.toLowerCase()] = true;
    };
    const up = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = false;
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
    const loop = (now: number) => {
      const st = stateRef.current;
      if (st.status === 'playing') {
        st.paddleW = now < st.wideUntil ? 170 : 116;
        if (st.keys['arrowleft'] || st.keys['a']) st.paddleX -= 7.5;
        if (st.keys['arrowright'] || st.keys['d']) st.paddleX += 7.5;
        st.paddleX = Math.max(10, Math.min(W - st.paddleW - 10, st.paddleX));

        for (let bi = st.balls.length - 1; bi >= 0; bi--) {
          const b = st.balls[bi];
          b.x += b.vx;
          b.y += b.vy;

          if (b.x < 8) { b.x = 8; b.vx = Math.abs(b.vx); }
          if (b.x > W - 8) { b.x = W - 8; b.vx = -Math.abs(b.vx); }
          if (b.y < 8) { b.y = 8; b.vy = Math.abs(b.vy); }

          // Paddle bounce
          if (b.vy > 0 && b.y >= H - 36 && b.y <= H - 20 && b.x >= st.paddleX - 6 && b.x <= st.paddleX + st.paddleW + 6) {
            const rel = (b.x - (st.paddleX + st.paddleW / 2)) / (st.paddleW / 2);
            const speed = Math.min(8.5, Math.hypot(b.vx, b.vy) * 1.015);
            const angle = rel * (Math.PI / 3);
            b.vx = Math.sin(angle) * speed;
            b.vy = -Math.cos(angle) * speed;
            soundEngine.playSfx('click', muted);
          }

          // Brick hit
          for (let i = st.bricks.length - 1; i >= 0; i--) {
            const br = st.bricks[i];
            if (b.x + 7 > br.x && b.x - 7 < br.x + br.w && b.y + 7 > br.y && b.y - 7 < br.y + br.h) {
              b.vy *= -1;
              br.hp -= 1;
              if (br.hp <= 0) {
                st.score += 20;
                onScore?.(st.score);
                soundEngine.playSfx('score', muted);
                if (Math.random() < 0.16) {
                  st.drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: Math.random() < 0.5 ? 'multi' : 'wide' });
                }
                st.bricks.splice(i, 1);
              } else {
                soundEngine.playSfx('click', muted);
              }
              break;
            }
          }

          if (b.y > H + 15) {
            st.balls.splice(bi, 1);
          }
        }

        // Drops
        for (let i = st.drops.length - 1; i >= 0; i--) {
          const d = st.drops[i];
          d.y += 3.2;
          if (d.y >= H - 38 && d.y <= H - 14 && d.x >= st.paddleX && d.x <= st.paddleX + st.paddleW) {
            if (d.kind === 'wide') st.wideUntil = now + 10000;
            else if (st.balls.length > 0 && st.balls.length < 5) {
              const src = st.balls[0];
              st.balls.push({ x: src.x, y: src.y, vx: -src.vx, vy: src.vy });
            }
            soundEngine.playSfx('combo', muted);
            st.drops.splice(i, 1);
          } else if (d.y > H + 20) {
            st.drops.splice(i, 1);
          }
        }

        if (st.balls.length === 0) {
          st.lives -= 1;
          soundEngine.playSfx('hit', muted);
          if (st.lives <= 0) {
            st.status = 'over';
            setStatus('over');
            soundEngine.playSfx('gameover', muted);
            onGameOver?.(st.score);
          } else {
            st.balls = [{ x: st.paddleX + st.paddleW / 2, y: H - 60, vx: 4, vy: -5 }];
          }
        }

        if (st.bricks.length === 0 && st.status === 'playing') {
          st.level += 1;
          st.score += 150;
          onScore?.(st.score);
          buildLevel(st.level);
          st.balls = [{ x: st.paddleX + st.paddleW / 2, y: H - 60, vx: 4.5, vy: -5.4 }];
          soundEngine.playSfx('levelup', muted);
        }

        setHud({ score: st.score, lives: st.lives, level: st.level });
      }

      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#0d0914';
        ctx.fillRect(0, 0, W, H);

        // Bricks
        st.bricks.forEach((br) => {
          ctx.fillStyle = br.color;
          ctx.globalAlpha = br.hp > 1 ? 1 : 0.85;
          ctx.beginPath();
          ctx.roundRect(br.x, br.y, br.w, br.h, 6);
          ctx.fill();
          if (br.hp > 1) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        });

        // Drops
        st.drops.forEach((d) => {
          ctx.fillStyle = d.kind === 'multi' ? '#c6ff3d' : '#2ce8f5';
          ctx.beginPath();
          ctx.roundRect(d.x - 16, d.y - 9, 32, 18, 9);
          ctx.fill();
          ctx.fillStyle = '#0a0c10';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(d.kind === 'multi' ? '2X' : 'WIDE', d.x, d.y + 3.5);
        });

        // Paddle
        ctx.fillStyle = '#2ce8f5';
        ctx.beginPath();
        ctx.roundRect(st.paddleX, H - 30, st.paddleW, 14, 7);
        ctx.fill();

        // Balls
        ctx.fillStyle = '#ffffff';
        st.balls.forEach((b) => {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, onGameOver, onScore, cRef]);

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const st = stateRef.current;
    st.paddleX = Math.max(10, Math.min(W - st.paddleW - 10, x - st.paddleW / 2));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0d0914] p-3 select-none">
      <div className="flex items-center justify-between w-full max-w-[760px] mb-2 text-xs font-mono-code">
        <div className="flex gap-3">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ff5d3a] font-bold">SCORE: {hud.score}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d]">STAGE {hud.level}</span>
        </div>
        <span className="text-[#ff3b8b] font-bold">{'♥ '.repeat(Math.max(0, hud.lives))}</span>
      </div>

      <div className="relative w-full max-w-[760px]">
        <canvas
          ref={cRef}
          width={W}
          height={H}
          onPointerMove={onPointerMove}
          className="w-full h-auto rounded-xl border border-white/10 block"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/72 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'BRICK BREAKER PULSE' : 'RUN COMPLETE'}
            </div>
            <p className="text-sm text-white/70 mb-4">
              {status === 'over' ? `Final Score: ${hud.score} • Stage ${hud.level}` : 'Slide with Mouse or Arrows. Catch 2X Multi-Ball & WIDE capsules!'}
            </p>
            <button onClick={start} className="px-6 py-2.5 rounded-xl bg-[#ff5d3a] text-white font-bold text-sm cursor-pointer hover:brightness-110 transition">
              {status === 'over' ? 'Play Again' : 'Start Breaking'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
