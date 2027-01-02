import React from 'react';
import {
  Clock,
  Heart,
  Keyboard,
  ListPlus,
  Play,
  ShieldCheck,
  Star,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface QuickPeekDrawerProps {
  game: GameItem | null;
  onClose: () => void;
  onPlay: (game: GameItem) => void;
  onInvite: (game: GameItem) => void;
  onPlaylist: (game: GameItem) => void;
}

export const QuickPeekDrawer: React.FC<QuickPeekDrawerProps> = ({
  game,
  onClose,
  onPlay,
  onInvite,
  onPlaylist,
}) => {
  const { currentUser, toggleFavorite } = useArcade();
  if (!game) return null;

  const isFav = currentUser.favorites.includes(game.id);
  const best = currentUser.highScores[game.id];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full border-l-[1.5px] flex flex-col shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-ink)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Game Dossier
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border hover:border-[var(--border-ink)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Cover Frame */}
          <div
            className="rounded-xl overflow-hidden border-[1.5px] relative"
            style={{ borderColor: 'var(--border-ink)', boxShadow: 'var(--shadow-hard-sm)' }}
          >
            <img src={game.thumb} alt={game.title} className="w-full aspect-[16/10] object-cover block" />
            <div className="absolute bottom-2.5 left-2.5 flex gap-1.5">
              {game.isOriginal && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <ShieldCheck className="w-3 h-3" /> Ad-Free Original
                </span>
              )}
              {game.controls.includes('2-player') && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-code font-bold text-white"
                  style={{ backgroundColor: 'var(--accent-2)' }}
                >
                  <Users className="w-3 h-3" /> 2-Player
                </span>
              )}
            </div>
          </div>

          {/* Title & Meta */}
          <div>
            <h2 className="font-display font-extrabold text-2xl leading-tight" style={{ color: 'var(--text-primary)' }}>
              {game.title}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono-code" style={{ color: 'var(--text-secondary)' }}>
              <span>{game.category}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {game.rating}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {game.duration === '1-min' ? '1-Min' : game.duration === '5-min' ? '5-Min' : 'Deep'}
              </span>
              {best && (
                <>
                  <span>•</span>
                  <span style={{ color: 'var(--accent)' }} className="font-bold">
                    BEST {best.toLocaleString()}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {game.description}
          </p>

          {/* Controls Box */}
          <div
            className="p-4 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase mb-2" style={{ color: 'var(--accent)' }}>
              <Keyboard className="w-3.5 h-3.5" /> Controls &amp; Rules
            </div>
            <p className="text-xs leading-relaxed mb-3" style={{ color: 'var(--text-primary)' }}>
              {game.instructions}
            </p>
            {game.controlHints && (
              <div className="space-y-1.5">
                {game.controlHints.map((h) => (
                  <div key={h.key} className="flex items-center justify-between text-xs">
                    <kbd
                      className="font-mono-code font-bold px-2 py-0.5 rounded border text-[11px]"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                    >
                      {h.key}
                    </kbd>
                    <span style={{ color: 'var(--text-secondary)' }}>{h.action}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5">
            {game.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-md border text-[11px] font-mono-code"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Sticky Action Dock */}
        <div
          className="p-4 border-t space-y-2.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
        >
          <button
            onClick={() => {
              onPlay(game);
              onClose();
            }}
            className="btn-tactile w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Play className="w-4 h-4 fill-current" /> Launch Game
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => {
                onInvite(game);
                onClose();
              }}
              className="py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 hover:border-[var(--border-ink)] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <UserPlus className="w-3.5 h-3.5" /> Invite
            </button>
            <button
              onClick={() => toggleFavorite(game.id)}
              className="py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 hover:border-[var(--border-ink)] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#e8491d] text-[#e8491d]' : ''}`} />
              {isFav ? 'Saved' : 'Save'}
            </button>
            <button
              onClick={() => onPlaylist(game)}
              className="py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 hover:border-[var(--border-ink)] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <ListPlus className="w-3.5 h-3.5" /> List
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
