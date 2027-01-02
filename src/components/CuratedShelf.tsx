import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GameItem } from '../types/game';
import { GameCard } from './GameCard';

interface CuratedShelfProps {
  eyebrow: string;
  title: string;
  games: GameItem[];
  onPlay: (game: GameItem) => void;
  onQuickPeek: (game: GameItem) => void;
  onOpenPlaylist: (game: GameItem) => void;
  actionLabel?: string;
  onAction?: () => void;
}

export const CuratedShelf: React.FC<CuratedShelfProps> = ({
  eyebrow,
  title,
  games,
  onPlay,
  onQuickPeek,
  onOpenPlaylist,
  actionLabel,
  onAction,
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  if (games.length === 0) return null;

  const nudge = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.72), behavior: 'smooth' });
  };

  return (
    <section className="mb-10">
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <div className="font-mono-code text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            {eyebrow}
          </div>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight mt-0.5">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {actionLabel && onAction && (
            <button
              onClick={onAction}
              className="hidden sm:inline-flex text-xs font-bold underline underline-offset-4 mr-2 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {actionLabel}
            </button>
          )}
          <button
            onClick={() => nudge(-1)}
            className="w-8 h-8 rounded-lg border flex items-center justify-center hover:border-[var(--border-ink)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => nudge(1)}
            className="w-8 h-8 rounded-lg border flex items-center justify-center hover:border-[var(--border-ink)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1 snap-x"
      >
        {games.map((g) => (
          <div key={g.id} className="w-[240px] sm:w-[260px] shrink-0 snap-start">
            <GameCard
              game={g}
              density="gallery"
              onPlay={onPlay}
              onQuickPeek={onQuickPeek}
              onOpenPlaylistForGame={onOpenPlaylist}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
