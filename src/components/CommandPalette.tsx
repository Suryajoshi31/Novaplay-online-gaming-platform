import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Headphones, Palette, Play, Search, X } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onPlayGame: (game: GameItem) => void;
  onOpenSurprise: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onPlayGame,
  onOpenSurprise,
}) => {
  const { games, setTheme, prefs, setRadioMode, radioMode } = useArcade();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return games.slice(0, 8);
    return games
      .filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 10);
  }, [games, query]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border-[1.5px] overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-ink)',
          boxShadow: 'var(--shadow-hard)',
        }}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <Search className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 50+ free games by name, genre, or tag (e.g. '2-player', 'racing', 'snake')..."
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-2.5 flex flex-wrap gap-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={() => {
              onClose();
              onOpenSurprise();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            <Dices className="w-3.5 h-3.5 text-[#ff5d3a]" /> Surprise Me Roulette
          </button>
          <button
            onClick={() => setRadioMode(radioMode === 'off' ? 'synthwave' : 'off')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            <Headphones className="w-3.5 h-3.5 text-[#2ce8f5]" /> Radio: {radioMode === 'off' ? 'Turn On Synthwave' : 'Mute Radio'}
          </button>
          <button
            onClick={() =>
              setTheme(prefs.theme === 'obsidian' ? 'daylight' : prefs.theme === 'daylight' ? 'synthwave' : 'obsidian')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            <Palette className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Switch Theme ({prefs.theme})
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[52vh] overflow-y-auto p-3 space-y-1">
          {matches.length === 0 ? (
            <div className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No games matched &quot;{query}&quot; — try &quot;Puzzle&quot;, &quot;Racing&quot;, or &quot;Original&quot;.
            </div>
          ) : (
            matches.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  onPlayGame(g);
                  onClose();
                }}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 transition text-left cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={g.thumb} alt={g.title} className="w-12 h-9 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                      {g.title}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {g.category} • {g.isOriginal ? 'Ad-Free Original' : 'Free Web Game'}
                    </div>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold opacity-75 group-hover:opacity-100"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <Play className="w-3 h-3 fill-current" /> Play
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
