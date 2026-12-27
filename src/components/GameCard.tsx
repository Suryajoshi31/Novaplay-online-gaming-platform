import React from 'react';
import { Clock, Heart, ListPlus, Play, ShieldCheck, Star, Users } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface GameCardProps {
  game: GameItem;
  onPlay: (game: GameItem) => void;
  onOpenPlaylistForGame?: (game: GameItem) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onPlay, onOpenPlaylistForGame }) => {
  const { currentUser, toggleFavorite } = useArcade();
  const isFav = currentUser.favorites.includes(game.id);
  const bestScore = currentUser.highScores[game.id];

  return (
    <article
      onClick={() => onPlay(game)}
      className="group relative rounded-2xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/11] overflow-hidden bg-black/40">
        <img
          src={game.thumb}
          alt={game.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

        {/* Top Left Pills */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {game.isOriginal ? (
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <ShieldCheck className="w-3 h-3" /> Ad-Free Original
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-black/65 text-white/90 backdrop-blur-md">
              Free Web
            </span>
          )}
          {game.controls.includes('2-player') && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#ff3b8b] text-white">
              <Users className="w-3 h-3" /> 2P
            </span>
          )}
        </div>

        {/* Top Right Quick Actions */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onOpenPlaylistForGame && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenPlaylistForGame(game);
              }}
              className="w-7 h-7 rounded-lg bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition cursor-pointer"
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
            className={`w-7 h-7 rounded-lg bg-black/60 hover:bg-black/85 flex items-center justify-center backdrop-blur-md transition cursor-pointer ${
              isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            title={isFav ? 'Remove bookmark' : 'Bookmark'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#ff5d3a] text-[#ff5d3a]' : 'text-white'}`} />
          </button>
        </div>

        {/* Center Hover Play CTA */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div
            className="flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs shadow-xl scale-90 group-hover:scale-100 transition-transform"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Play className="w-3.5 h-3.5 fill-current" /> PLAY NOW
          </div>
        </div>

        {/* Bottom Overlay Info */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono-code text-white/85">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3 opacity-80" />
            {game.duration === '1-min' ? '1m' : game.duration === '5-min' ? '5m' : 'Deep'}
          </span>
          {bestScore ? (
            <span className="px-1.5 py-0.5 rounded bg-black/70 text-[#c6ff3d] font-bold">
              BEST: {bestScore.toLocaleString()}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Star className="w-3 h-3 fill-amber-300" /> {game.rating}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <h3
            className="font-display font-bold text-sm sm:text-[15px] leading-snug truncate group-hover:underline"
            style={{ color: 'var(--text-primary)' }}
          >
            {game.title}
          </h3>
          <p className="text-xs line-clamp-1 mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {game.tagline || game.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1 border-t text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {game.category}
          </span>
          <span className="font-mono-code" style={{ color: 'var(--text-muted)' }}>
            {Math.round(game.plays / 1000)}k plays
          </span>
        </div>
      </div>
    </article>
  );
};
