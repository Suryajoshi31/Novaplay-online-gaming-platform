import React, { useState } from 'react';
import { Dices, Play, Sparkles, X } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';
import { soundEngine } from '../utils/soundEngine';

interface SurpriseModalProps {
  open: boolean;
  onClose: () => void;
  onPlay: (game: GameItem, viaRoulette: boolean) => void;
}

export const SurpriseModal: React.FC<SurpriseModalProps> = ({ open, onClose, onPlay }) => {
  const { games, prefs } = useArcade();
  const [filter, setFilter] = useState<'any' | 'originals' | '1-min' | '2-player'>('any');
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<GameItem | null>(null);

  if (!open) return null;

  const pool = games.filter((g) => {
    if (filter === 'originals') return g.isOriginal;
    if (filter === '1-min') return g.duration === '1-min';
    if (filter === '2-player') return g.controls.includes('2-player');
    return true;
  });

  const spin = () => {
    if (pool.length === 0 || spinning) return;
    setSpinning(true);
    let ticks = 0;
    const maxTicks = 14;
    const iv = window.setInterval(() => {
      const candidate = pool[Math.floor(Math.random() * pool.length)];
      setPicked(candidate);
      soundEngine.playSfx('click', prefs.muted);
      ticks++;
      if (ticks >= maxTicks) {
        window.clearInterval(iv);
        setSpinning(false);
        soundEngine.playSfx('combo', prefs.muted);
      }
    }, 85);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border p-6 shadow-2xl text-center"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-2 font-display font-bold text-lg">
            <Dices className="w-5 h-5" style={{ color: 'var(--accent-2)' }} /> Arcade Roulette
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5 mb-5">
          {([
            ['any', 'Any Game'],
            ['originals', 'Ad-Free Originals'],
            ['1-min', '1-Min Quick'],
            ['2-player', '2-Player'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className="px-3 py-1 rounded-full text-xs font-semibold cursor-pointer"
              style={
                filter === id
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
              }
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="rounded-2xl border overflow-hidden mb-5 min-h-[210px] flex flex-col items-center justify-center"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          {picked ? (
            <div className="w-full">
              <img src={picked.thumb} alt={picked.title} className="w-full h-36 object-cover" />
              <div className="p-3">
                <div className="font-display font-bold text-base">{picked.title}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {picked.category} • {picked.isOriginal ? 'Ad-Free Original' : 'Free Web Game'}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center">
              <Sparkles className="w-10 h-10 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Can&apos;t decide? Spin from {pool.length} free games!
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-center">
          <button
            onClick={spin}
            disabled={spinning}
            className="flex-1 py-2.5 rounded-xl border font-bold text-sm cursor-pointer hover:brightness-110 transition"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
          >
            {spinning ? 'Spinning...' : picked ? 'Spin Again' : 'Spin Roulette'}
          </button>
          {picked && !spinning && (
            <button
              onClick={() => {
                onPlay(picked, true);
                onClose();
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Play className="w-4 h-4 fill-current" /> Launch Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
