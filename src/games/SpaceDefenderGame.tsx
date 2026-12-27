import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const W = 760;
const H = 480;

export const SpaceDefenderGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;

  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [hud, setHud] = useState({ score: 0, wave: 1, lives: 3, weapon: 'STANDARD' });

  const stateRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    playerX: W / 2,
    playerY: H - 46,
    lives: 3,
    score: 0,
    wave: 1,
    tripleUntil: 0,
    shieldUntil: 0,
    lastShot: 0,
    keys: {} as Record<string, boolean>,
    bullets: [] as { x: number; y: number; vx: number; vy: number }[],
    enemyBullets: [] as { x: number; y: number; vy: number }[],
    enemies: [] as { x: number; y: number; vx: number; hp: number; maxHp: number; kind: 'scout' | 'heavy' | 'boss'; r: number }[],
    powerups: [] as { x: number; y: number; kind: 'triple' | 'shield' | 'life' }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number; color: string }[],
    stars: Array.from({ length: 65 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 2 + 0.5 })),
  });

  const spawnWave = (wave: number) => {
    const enemies: typeof stateRef.current.enemies = [];
    if (wave % 3 === 0) {
      enemies.push({ x: W / 2, y: 76, vx: 2.2 + wave * 0.2, hp: 18 + wave * 5, maxHp: 18 + wave * 5, kind: 'boss', r: 34 });
    }
    const rows = Math.min(4, 2 + Math.floor(wave / 2));
    const cols = Math.min(9, 6 + Math.floor(wave / 2));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const heavy = r === 0 && wave >= 2;
        enemies.push({
          x: 90 + c * ((W - 180) / Math.max(1, cols - 1)),
          y: (wave % 3 === 0 ? 130 : 62) + r * 44,
          vx: (1.1 + wave * 0.18) * (r % 2 === 0 ? 1 : -1),
          hp: heavy ? 3 : 1,
          maxHp: heavy ? 3 : 1,
          kind: heavy ? 'heavy' : 'scout',
          r: heavy ? 17 : 13,
        });
      }
    }
    stateRef.current.enemies = enemies;
  };

  const start = () => {
    const st = stateRef.current;
    st.status = 'playing';
    st.playerX = W / 2;
    st.lives = 3;
    st.score = 0;
    st.wave = 1;
    st.tripleUntil = 0;
    st.shieldUntil = 0;
    st.bullets = [];
    st.enemyBullets = [];
    st.powerups = [];
    st.particles = [];
    spawnWave(1);
    setStatus('playing');
    setHud({ score: 0, wave: 1, lives: 3, weapon: 'STANDARD' });
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      stateRef.current.keys[e.key.toLowerCase()] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const explode = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = Math.random() * 4 + 1;
        stateRef.current.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
      }
    };

    const loop = (now: number) => {
      const st = stateRef.current;

      // Update stars
      st.stars.forEach((s) => {
        s.y += s.s * 0.9;
        if (s.y > H) {
          s.y = 0;
          s.x = Math.random() * W;
        }
      });

      if (st.status === 'playing') {
        const speed = 6.2;
        if (st.keys['arrowleft'] || st.keys['a']) st.playerX -= speed;
        if (st.keys['arrowright'] || st.keys['d']) st.playerX += speed;
        st.playerX = Math.max(26, Math.min(W - 26, st.playerX));

        // Auto fire
        const triple = now < st.tripleUntil;
        const cooldown = triple ? 160 : 210;
        if (now - st.lastShot > cooldown) {
          st.lastShot = now;
          if (triple) {
            st.bullets.push(
              { x: st.playerX, y: st.playerY - 18, vx: 0, vy: -9.5 },
              { x: st.playerX - 10, y: st.playerY - 12, vx: -1.6, vy: -9.2 },
              { x: st.playerX + 10, y: st.playerY - 12, vx: 1.6, vy: -9.2 }
            );
          } else {
            st.bullets.push({ x: st.playerX, y: st.playerY - 18, vx: 0, vy: -9.5 });
          }
          soundEngine.playSfx('shoot', muted);
        }

        // Bullets
        st.bullets.forEach((b) => {
          b.x += b.vx;
          b.y += b.vy;
        });
        st.bullets = st.bullets.filter((b) => b.y > -20);

        // Enemies move & shoot
        let drop = false;
        st.enemies.forEach((en) => {
          en.x += en.vx;
          if (en.x < en.r + 12 || en.x > W - en.r - 12) {
            en.vx *= -1;
            drop = true;
          }
          if (Math.random() < (en.kind === 'boss' ? 0.032 : 0.0045 + st.wave * 0.0008)) {
            st.enemyBullets.push({ x: en.x, y: en.y + en.r, vy: 4.2 + st.wave * 0.25 });
          }
        });
        if (drop) {
          st.enemies.forEach((en) => {
            if (en.kind !== 'boss') en.y += 10;
          });
        }

        // Bullet-Enemy collision
        for (let bi = st.bullets.length - 1; bi >= 0; bi--) {
          const b = st.bullets[bi];
          for (let ei = st.enemies.length - 1; ei >= 0; ei--) {
            const en = st.enemies[ei];
            const dist = Math.hypot(b.x - en.x, b.y - en.y);
            if (dist < en.r + 5) {
              st.bullets.splice(bi, 1);
              en.hp -= 1;
              if (en.hp <= 0) {
                const pts = en.kind === 'boss' ? 250 : en.kind === 'heavy' ? 60 : 25;
                st.score += pts;
                onScore?.(st.score);
                explode(en.x, en.y, en.kind === 'boss' ? '#ffb020' : '#ff3b8b', en.kind === 'boss' ? 32 : 12);
                soundEngine.playSfx(en.kind === 'boss' ? 'win' : 'score', muted);
                if (Math.random() < (en.kind === 'boss' ? 1 : 0.14)) {
                  const r = Math.random();
                  st.powerups.push({
                    x: en.x,
                    y: en.y,
                    kind: r < 0.55 ? 'triple' : r < 0.85 ? 'shield' : 'life',
                  });
                }
                st.enemies.splice(ei, 1);
              }
              break;
            }
          }
        }

        // Powerups
        for (let i = st.powerups.length - 1; i >= 0; i--) {
          const p = st.powerups[i];
          p.y += 2.6;
          if (Math.hypot(p.x - st.playerX, p.y - st.playerY) < 28) {
            if (p.kind === 'triple') st.tripleUntil = now + 9000;
            else if (p.kind === 'shield') st.shieldUntil = now + 7000;
            else st.lives = Math.min(5, st.lives + 1);
            soundEngine.playSfx('combo', muted);
            st.powerups.splice(i, 1);
          } else if (p.y > H + 20) {
            st.powerups.splice(i, 1);
          }
        }

        // Enemy bullets & player collision
        const shielded = now < st.shieldUntil;
        for (let i = st.enemyBullets.length - 1; i >= 0; i--) {
          const eb = st.enemyBullets[i];
          eb.y += eb.vy;
          if (Math.hypot(eb.x - st.playerX, eb.y - st.playerY) < 20) {
            st.enemyBullets.splice(i, 1);
            if (!shielded) {
              st.lives -= 1;
              explode(st.playerX, st.playerY, '#2ce8f5', 18);
              soundEngine.playSfx('hit', muted);
              if (st.lives <= 0) {
                st.status = 'over';
                setStatus('over');
                soundEngine.playSfx('gameover', muted);
                onGameOver?.(st.score);
              }
            }
          } else if (eb.y > H + 20) {
            st.enemyBullets.splice(i, 1);
          }
        }

        // Check enemy breach or wave clear
        if (st.enemies.some((en) => en.y + en.r >= st.playerY - 14)) {
          st.status = 'over';
          setStatus('over');
          soundEngine.playSfx('gameover', muted);
          onGameOver?.(st.score);
        } else if (st.enemies.length === 0 && st.status === 'playing') {
          st.wave += 1;
          st.score += 100;
          onScore?.(st.score);
          spawnWave(st.wave);
          soundEngine.playSfx('levelup', muted);
        }

        setHud({
          score: st.score,
          wave: st.wave,
          lives: st.lives,
          weapon: triple ? 'TRIPLE LASER' : shielded ? 'SHIELD ON' : 'STANDARD',
        });
      }

      // Draw
      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#060814';
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        st.stars.forEach((s) => ctx.fillRect(s.x, s.y, s.s, s.s));

        // Player ship
        ctx.save();
        ctx.translate(st.playerX, st.playerY);
        if (now < st.shieldUntil) {
          ctx.strokeStyle = '#2ce8f5';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#2ce8f5';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(-16, 14);
        ctx.lineTo(0, 7);
        ctx.lineTo(16, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Player bullets
        ctx.fillStyle = '#c6ff3d';
        st.bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 7, 4, 14));

        // Enemy bullets
        ctx.fillStyle = '#ff5d3a';
        st.enemyBullets.forEach((b) => {
          ctx.beginPath();
          ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Enemies
        st.enemies.forEach((en) => {
          ctx.save();
          ctx.translate(en.x, en.y);
          ctx.fillStyle = en.kind === 'boss' ? '#ffb020' : en.kind === 'heavy' ? '#a855f7' : '#ff3b8b';
          ctx.beginPath();
          ctx.moveTo(-en.r, -en.r * 0.5);
          ctx.lineTo(en.r, -en.r * 0.5);
          ctx.lineTo(en.r * 0.7, en.r * 0.7);
          ctx.lineTo(-en.r * 0.7, en.r * 0.7);
          ctx.closePath();
          ctx.fill();
          if (en.maxHp > 1) {
            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.fillRect(-en.r, -en.r - 8, en.r * 2, 4);
            ctx.fillStyle = '#c6ff3d';
            ctx.fillRect(-en.r, -en.r - 8, (en.r * 2 * en.hp) / en.maxHp, 4);
          }
          ctx.restore();
        });

        // Powerups
        st.powerups.forEach((p) => {
          ctx.fillStyle = p.kind === 'triple' ? '#c6ff3d' : p.kind === 'shield' ? '#2ce8f5' : '#ff3b8b';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#060814';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(p.kind === 'triple' ? '3X' : p.kind === 'shield' ? 'S' : '+', p.x, p.y + 4);
        });

        // Particles
        st.particles = st.particles.filter((p) => p.life > 0.05);
        st.particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.life *= 0.92;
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

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    stateRef.current.playerX = Math.max(26, Math.min(W - 26, x));
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#060814] p-3 select-none">
      <div className="flex items-center justify-between w-full max-w-[760px] mb-2 text-xs font-mono-code">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d] font-bold">SCORE: {hud.score}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#2ce8f5]">WAVE {hud.wave}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ffb020]">{hud.weapon}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#ff3b8b] font-bold">{'♥ '.repeat(Math.max(0, hud.lives))}</span>
        </div>
      </div>

      <div className="relative w-full max-w-[760px]">
        <canvas
          ref={cRef}
          width={W}
          height={H}
          onPointerMove={handlePointerMove}
          className="w-full h-auto rounded-xl border border-white/10 block cursor-crosshair"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'SPACE SWARM DEFENDER' : 'DEFENSE BREACHED'}
            </div>
            <p className="text-sm text-white/70 mb-4 max-w-md">
              {status === 'over'
                ? `Final Score: ${hud.score} • Reached Wave ${hud.wave}`
                : 'Slide mouse or use A/D / Arrows. Auto-cannons armed. Grab 3X, Shield & +Life orbs!'}
            </p>
            <button
              onClick={start}
              className="px-6 py-2.5 rounded-xl bg-[#2ce8f5] text-black font-bold text-sm hover:scale-105 transition cursor-pointer"
            >
              {status === 'over' ? 'Play Again' : 'Launch Sortie'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
