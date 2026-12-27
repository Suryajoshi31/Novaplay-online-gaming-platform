import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const WORDS = [
  'neon', 'pixel', 'turbo', 'arcade', 'laser', 'cyber', 'orbit', 'drift', 'nova', 'pulse',
  'hyper', 'matrix', 'synth', 'glitch', 'quantum', 'vector', 'plasma', 'comet', 'spark', 'voxel',
  'shield', 'combo', 'rocket', 'portal', 'cobalt', 'prism', 'sonic', 'stealth', 'photon', 'vortex',
  'zenith', 'binary', 'kernel', 'cipher', 'reflex', 'beacon', 'charge', 'fusion', 'sprint', 'chronos',
];

interface FallingWord {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
}

export const TypingBlitzGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver }) => {
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [words, setWords] = useState<FallingWord[]>([]);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(4);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ wpm: 0, acc: 100 });

  const idRef = useRef(1);
  const startTimeRef = useRef(0);
  const charsHit = useRef(0);
  const charsMiss = useRef(0);
  const scoreRef = useRef(0);

  const start = () => {
    setWords([]);
    setTyped('');
    setScore(0);
    scoreRef.current = 0;
    setLives(4);
    setStreak(0);
    charsHit.current = 0;
    charsMiss.current = 0;
    startTimeRef.current = performance.now();
    setStats({ wpm: 0, acc: 100 });
    setStatus('playing');
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const spawn = () => {
      const text = WORDS[Math.floor(Math.random() * WORDS.length)];
      setWords((prev) => [
        ...prev,
        {
          id: idRef.current++,
          text,
          x: 10 + Math.random() * 72,
          y: 0,
          speed: 0.38 + Math.min(0.95, scoreRef.current / 1200),
        },
      ]);
    };
    spawn();
    const spawnInt = window.setInterval(spawn, 1750);
    const tickInt = window.setInterval(() => {
      let breached = 0;
      setWords((prev) => {
        const next: FallingWord[] = [];
        for (const w of prev) {
          const ny = w.y + w.speed;
          if (ny >= 92) {
            breached++;
          } else {
            next.push({ ...w, y: ny });
          }
        }
        return next;
      });
      if (breached > 0) {
        soundEngine.playSfx('hit', muted);
        setStreak(0);
        setLives((l) => {
          const nl = l - breached;
          if (nl <= 0) {
            setStatus('over');
            soundEngine.playSfx('gameover', muted);
            onGameOver?.(scoreRef.current);
            return 0;
          }
          return nl;
        });
      }
      const mins = Math.max(0.05, (performance.now() - startTimeRef.current) / 60000);
      const wpm = Math.round((charsHit.current / 5) / mins);
      const total = charsHit.current + charsMiss.current;
      const acc = total === 0 ? 100 : Math.round((charsHit.current / total) * 100);
      setStats({ wpm, acc });
    }, 50);

    return () => {
      window.clearInterval(spawnInt);
      window.clearInterval(tickInt);
    };
  }, [status, muted, onGameOver]);

  useEffect(() => {
    if (status !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        setTyped('');
        return;
      }
      if (e.key === 'Backspace') {
        setTyped((t) => t.slice(0, -1));
        return;
      }
      if (!/^[a-zA-Z]$/.test(e.key)) return;
      e.preventDefault();
      const ch = e.key.toLowerCase();
      const candidate = typed + ch;
      const match = words.find((w) => w.text.startsWith(candidate));
      if (match) {
        charsHit.current += 1;
        if (match.text === candidate) {
          const pts = match.text.length * 10 + streak * 5;
          const nextScore = scoreRef.current + pts;
          scoreRef.current = nextScore;
          setScore(nextScore);
          setStreak((s) => s + 1);
          setTyped('');
          setWords((prev) => prev.filter((w) => w.id !== match.id));
          onScore?.(nextScore);
          soundEngine.playSfx('score', muted);
        } else {
          setTyped(candidate);
          soundEngine.playSfx('click', muted);
        }
      } else {
        charsMiss.current += 1;
        setStreak(0);
        soundEngine.playSfx('hit', muted);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, typed, words, streak, muted, onScore]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#08120e] p-3 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[760px] mb-2 gap-2 text-xs font-mono-code">
        <div className="flex gap-2">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d] font-bold">SCORE: {score}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#2ce8f5]">{stats.wpm} WPM</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ffb020]">ACC {stats.acc}%</span>
        </div>
        <span className="text-[#ff3b8b] font-bold">{'♥ '.repeat(Math.max(0, lives))}</span>
      </div>

      <div className="relative w-full max-w-[760px] h-[400px] rounded-2xl border border-white/10 bg-[#0d1914] overflow-hidden">
        {words.map((w) => {
          const isLocked = typed.length > 0 && w.text.startsWith(typed);
          return (
            <div
              key={w.id}
              style={{ left: `${w.x}%`, top: `${w.y}%` }}
              className={`absolute px-3 py-1 rounded-lg font-mono-code text-sm font-bold border transition-colors ${
                isLocked
                  ? 'bg-[#c6ff3d]/20 border-[#c6ff3d] text-white shadow-[0_0_16px_rgba(198,255,61,0.4)]'
                  : 'bg-black/60 border-white/15 text-white/90'
              }`}
            >
              {isLocked ? (
                <>
                  <span className="text-[#c6ff3d]">{typed}</span>
                  <span>{w.text.slice(typed.length)}</span>
                </>
              ) : (
                w.text
              )}
            </div>
          );
        })}

        <div className="absolute bottom-0 inset-x-0 h-10 bg-black/70 border-t border-[#c6ff3d]/30 flex items-center justify-between px-4 font-mono-code text-xs">
          <span className="text-white/50">BUFFER: <strong className="text-[#c6ff3d] text-sm">{typed || '_'}</strong></span>
          <span className="text-white/50">STREAK: x{streak}</span>
        </div>

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'TYPING BLITZ' : 'FIREWALL BREACHED'}
            </div>
            <p className="text-sm text-white/75 mb-4">
              {status === 'over'
                ? `Score: ${score} • ${stats.wpm} WPM • ${stats.acc}% Accuracy`
                : 'Type falling cyber-words directly on your keyboard before they reach the bottom.'}
            </p>
            <button onClick={start} className="px-6 py-2.5 rounded-xl bg-[#c6ff3d] text-black font-bold text-sm cursor-pointer">
              {status === 'over' ? 'Play Again' : 'Start Typing'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
