import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface Target {
  id: number;
  x: number;
  y: number;
  r: number;
  spawnedAt: number;
}

export const AimTrainerGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver }) => {
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [mode, setMode] = useState<'blitz' | 'precision'>('blitz');
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [combo, setCombo] = useState(0);
  const [avgMs, setAvgMs] = useState(0);
  const [targets, setTargets] = useState<Target[]>([]);

  const nextId = useRef(1);
  const reactionSum = useRef(0);
  const scoreRef = useRef(0);

  const spawnTarget = (currentMode: 'blitz' | 'precision'): Target => ({
    id: nextId.current++,
    x: 10 + Math.random() * 80,
    y: 14 + Math.random() * 72,
    r: currentMode === 'precision' ? 18 : 28,
    spawnedAt: performance.now(),
  });

  const start = () => {
    setScore(0);
    scoreRef.current = 0;
    setHits(0);
    setMisses(0);
    setCombo(0);
    setAvgMs(0);
    reactionSum.current = 0;
    setTimeLeft(30);
    setTargets([spawnTarget(mode), spawnTarget(mode), spawnTarget(mode)]);
    setStatus('playing');
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(t);
          setStatus('over');
          soundEngine.playSfx('win', muted);
          onGameOver?.(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [status, muted, onGameOver]);

  const hitTarget = (target: Target, e: React.MouseEvent) => {
    e.stopPropagation();
    if (status !== 'playing') return;
    const elapsed = Math.max(90, Math.round(performance.now() - target.spawnedAt));
    reactionSum.current += elapsed;
    const nextHits = hits + 1;
    const nextCombo = combo + 1;
    const speedBonus = Math.max(10, Math.round(1200 / elapsed) * 10);
    const pts = (mode === 'precision' ? 40 : 25) + Math.min(60, nextCombo * 5) + Math.min(40, speedBonus);
    const nextScore = score + pts;

    setHits(nextHits);
    setCombo(nextCombo);
    setAvgMs(Math.round(reactionSum.current / nextHits));
    setScore(nextScore);
    scoreRef.current = nextScore;
    onScore?.(nextScore);
    soundEngine.playSfx(nextCombo % 5 === 0 ? 'combo' : 'score', muted);

    setTargets((prev) => [...prev.filter((t) => t.id !== target.id), spawnTarget(mode)]);
  };

  const missArena = () => {
    if (status !== 'playing') return;
    setMisses((m) => m + 1);
    setCombo(0);
    soundEngine.playSfx('hit', muted);
  };

  const accuracy = hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0d0a0d] p-3 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[760px] mb-2 gap-2 text-xs font-mono-code">
        <div className="flex flex-wrap gap-2">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d] font-bold">SCORE: {score}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ff5d3a] font-bold">TIME: {timeLeft}s</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#2ce8f5]">ACC: {accuracy}%</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ffb020]">AVG: {avgMs}ms</span>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setMode('blitz')}
            className={`px-2.5 py-1 rounded cursor-pointer ${mode === 'blitz' ? 'bg-[#ff5d3a] text-white font-bold' : 'bg-white/10 text-white/70'}`}
          >
            Blitz
          </button>
          <button
            onClick={() => setMode('precision')}
            className={`px-2.5 py-1 rounded cursor-pointer ${mode === 'precision' ? 'bg-[#ff5d3a] text-white font-bold' : 'bg-white/10 text-white/70'}`}
          >
            Precision
          </button>
        </div>
      </div>

      <div
        onClick={missArena}
        className="relative w-full max-w-[760px] h-[420px] rounded-2xl border border-white/10 bg-[#140e13] overflow-hidden cursor-crosshair"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        {status === 'playing' &&
          targets.map((t) => (
            <button
              key={t.id}
              onClick={(e) => hitTarget(t, e)}
              style={{
                left: `${t.x}%`,
                top: `${t.y}%`,
                width: `${t.r * 2}px`,
                height: `${t.r * 2}px`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#ff5d3a] to-[#ff3b8b] border-2 border-white shadow-[0_0_24px_rgba(255,93,58,0.65)] hover:scale-110 active:scale-90 transition-transform flex items-center justify-center cursor-crosshair"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#c6ff3d]" />
            </button>
          ))}

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'AIM PULSE TRAINER' : 'DRILL COMPLETE'}
            </div>
            <p className="text-sm text-white/75 mb-4">
              {status === 'over'
                ? `Score: ${score} • Accuracy: ${accuracy}% • Avg Reaction: ${avgMs}ms (${hits} hits)`
                : '30-second flick & precision lab. Chain streaks without missing to multiply points.'}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                start();
              }}
              className="px-6 py-2.5 rounded-xl bg-[#ff5d3a] text-white font-bold text-sm cursor-pointer hover:brightness-110"
            >
              {status === 'over' ? 'Run Again' : 'Start 30s Drill'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
