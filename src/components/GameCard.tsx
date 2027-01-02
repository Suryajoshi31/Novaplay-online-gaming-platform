import React from 'react';
import { Clock, Eye, Heart, ListPlus, Play, Star, Users } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

export type CardDensity = 'gallery' | 'compact' | 'list';

interface GameCardProps {
  game: GameItem;
  density?: CardDensity;
  onPlay: (game: GameItem) => void;
  onOpenPlaylistForGame?: (game: GameItem) => void;
  onQuickPeek?: (game: GameItem) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  density = 'gallery',
  onPlay,
  onOpenPlaylistForGame,
  onQuickPeek,
}) => {
  const { currentUser, toggleFavorite } = useArcade();
  const isFav = currentUser.favorites.includes(game.id);
  const bestScore = currentUser.highScores[game.id];

  // List Row Layout (Steam / Itch.io power catalog view)
  if (density === 'list') {
    return (
      <article
        onClick={() => onPlay(game)}
        className="card-editorial rounded-xl p-3 flex items-center justify-between gap-4 cursor-pointer group"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <img
            src={game.thumb}
            alt={game.title}
            loading="lazy"
            className="w-24 h-16 rounded-lg object-cover shrink-0 border"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-sm sm:text-base truncate" style={{ color: 'var(--text-primary)' }}>
                {game.title}
              </h3>
              {game.isOriginal && (
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono-code font-bold uppercase shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Original
                </span>
              )}
              {game.controls.includes('2-player') && (
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono-code font-bold shrink-0"
                  style={{ backgroundColor: 'var(--accent-2)', color: '#fff' }}
                >
                  2P
                </span>
              )}
            </div>
            <p className="text-xs line-clamp-1 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {game.tagline || game.description}
            </p>
            <div className="flex items-center gap-3 mt-1 text-[11px] font-mono-code" style={{ color: 'var(--text-muted)' }}>
              <span>{game.category}</span>
              <span>•</span>
              <span>{game.duration === '1-min' ? '1 min' : game.duration === '5-min' ? '5 min' : 'Deep'}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {game.rating}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onQuickPeek && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickPeek(game);
              }}
              className="p-2 rounded-lg border hover:border-[var(--border-ink)] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title="Inspect game details"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(game.id);
            }}
            className="p-2 rounded-lg border hover:border-[var(--border-ink)] cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            title="Bookmark"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-[#e8491d] text-[#e8491d]' : ''}`} />
          </button>
          <span
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-bold text-xs"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Play className="w-3.5 h-3.5 fill-current" /> Play
          </span>
        </div>
      </article>
    );
  }

  const isCompact = density === 'compact';

  return (
    <article
      onClick={() => onPlay(game)}
      className="card-editorial group relative rounded-xl overflow-hidden cursor-pointer flex flex-col"
    >
      {/* Crisp Framed Cover */}
      <div className={`relative ${isCompact ? 'aspect-[4/3]' : 'aspect-[16/10]'} overflow-hidden bg-black/20`}>
        <img
          src={game.thumb}
          alt={game.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />

        {/* Single Clean Corner Tag */}
        <div className="absolute top-2 left-2 flex items-center gap-1">
          {game.isOriginal && (
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-mono-code font-bold uppercase tracking-wide border border-black/40"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              Original
            </span>
          )}
          {game.controls.includes('2-player') && (
            <span
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono-code font-bold text-white border border-black/30"
              style={{ backgroundColor: 'var(--accent-2)' }}
            >
              <Users className="w-2.5 h-2.5" /> 2P
            </span>
          )}
        </div>

        {/* Hover Micro-Actions */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {onQuickPeek && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuickPeek(game);
              }}
              className="w-7 h-7 rounded-md bg-black/70 hover:bg-black text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              title="Quick Inspect"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
          {onOpenPlaylistForGame && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenPlaylistForGame(game);
              }}
              className="w-7 h-7 rounded-md bg-black/70 hover:bg-black text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              title="Add to playlist"
            >
              <ListPlus className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(game.id);
            }}
            className={`w-7 h-7 rounded-md bg-black/70 hover:bg-black flex items-center justify-center transition cursor-pointer ${
              isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            title={isFav ? 'Remove bookmark' : 'Bookmark'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#ff541f] text-[#ff541f]' : 'text-white'}`} />
          </button>
        </div>

        {/* Bottom Minimal Telemetry */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono-code text-white">
          <span className="inline-flex items-center gap-1 opacity-90">
            <Clock className="w-3 h-3" />
            {game.duration === '1-min' ? '1m' : game.duration === '5-min' ? '5m' : 'Deep'}
          </span>
          {bestScore ? (
            <span className="px-1.5 py-0.5 rounded bg-black/80 text-amber-300 font-bold text-[10px]">
              BEST {bestScore.toLocaleString()}
            </span>
          ) : (
            <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
              <Star className="w-3 h-3 fill-amber-300" /> {game.rating}
            </span>
          )}
        </div>
      </div>

      {/* Editorial Footer */}
      <div className={`${isCompact ? 'p-2.5' : 'p-3.5'} flex-1 flex flex-col justify-between gap-1.5`}>
        <div>
          <h3
            className={`font-display font-bold ${isCompact ? 'text-xs' : 'text-[15px]'} leading-snug truncate`}
            style={{ color: 'var(--text-primary)' }}
          >
            {game.title}
          </h3>
          {!isCompact && (
            <p className="text-xs line-clamp-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {game.tagline || game.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {game.category}
          </span>
          <span className="font-mono-code" style={{ color: 'var(--text-muted)' }}>
            {game.isOriginal ? 'Ad-Free' : `${Math.round(game.plays / 1000)}k`}
          </span>
        </div>
      </div>
    </article>
  );
};
