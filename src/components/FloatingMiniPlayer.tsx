import React from 'react';
import { Maximize2, X } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';
import { NATIVE_GAME_COMPONENTS } from '../games/GameRegistry';

interface FloatingMiniPlayerProps {
  game: GameItem | null;
  onExpand: (game: GameItem) => void;
  onClose: () => void;
}

export const FloatingMiniPlayer: React.FC<FloatingMiniPlayerProps> = ({ game, onExpand, onClose }) => {
  const { prefs, reportScore } = useArcade();
  if (!game) return null;

  return (
    <div
      className="fixed bottom-4 left-4 z-50 w-[360px] max-w-[92vw] rounded-2xl border shadow-2xl overflow-hidden"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent)' }}
    >
      <div
        className="px-3 py-2 flex items-center justify-between border-b"
        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#c6ff3d] animate-pulse shrink-0" />
          <span className="text-xs font-display font-bold truncate">{game.title} (Mini-Player)</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onExpand(game)}
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            title="Expand back to full stage"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            title="Close Mini-Player"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="h-[240px] bg-black overflow-hidden">
        {game.isOriginal && game.originalKey ? (
          (() => {
            const Comp = NATIVE_GAME_COMPONENTS[game.originalKey];
            return (
              <Comp
                muted={prefs.muted}
                onScore={(s) => reportScore(game.id, s)}
                onGameOver={(s, m) => reportScore(game.id, s, m?.won)}
              />
            );
          })()
        ) : (
          <iframe
            src={game.embedUrl}
            title={game.title}
            className="w-full h-full border-0"
            allow="fullscreen; autoplay"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        )}
      </div>
    </div>
  );
};
