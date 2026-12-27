import React, { useState } from 'react';
import { Bookmark, Clock, Heart, Plus, Trash2, Trophy } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';
import { GameCard } from './GameCard';

interface CollectionsViewProps {
  onPlay: (game: GameItem) => void;
  onOpenPlaylistModal: (game: GameItem) => void;
}

export const CollectionsView: React.FC<CollectionsViewProps> = ({ onPlay, onOpenPlaylistModal }) => {
  const { games, currentUser, createPlaylist, deletePlaylist } = useArcade();
  const [newPlName, setNewPlName] = useState('');

  const gameById = (id: string) => games.find((g) => g.id === id);

  const favorites = currentUser.favorites.map(gameById).filter(Boolean) as GameItem[];
  const recents = currentUser.recentlyPlayed
    .map((r) => ({ meta: r, game: gameById(r.gameId) }))
    .filter((x): x is { meta: typeof currentUser.recentlyPlayed[number]; game: GameItem } => Boolean(x.game));

  const highScoreEntries = Object.entries(currentUser.highScores)
    .map(([id, score]) => ({ game: gameById(id), score }))
    .filter((x): x is { game: GameItem; score: number } => Boolean(x.game))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
            Personal Arcade Vault
          </div>
          <h1 className="font-display font-bold text-3xl">Your Library, Playlists &amp; High Scores</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Everything saves automatically in your browser — no compulsory login required.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newPlName.trim()) return;
            createPlaylist(newPlName, '🎮');
            setNewPlName('');
          }}
          className="flex gap-2"
        >
          <input
            value={newPlName}
            onChange={(e) => setNewPlName(e.target.value)}
            placeholder="New playlist name..."
            className="px-3.5 py-2 rounded-xl border text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Plus className="w-3.5 h-3.5" /> New Playlist
          </button>
        </form>
      </div>

      {/* High Scores Trophy Shelf */}
      {highScoreEntries.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
            <Trophy className="w-5 h-5 text-amber-400" /> Personal High Scores
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {highScoreEntries.map(({ game, score }) => (
              <button
                key={game.id}
                onClick={() => onPlay(game)}
                className="flex items-center gap-3 p-3 rounded-2xl border text-left hover:brightness-110 transition cursor-pointer"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <img src={game.thumb} alt={game.title} className="w-14 h-11 rounded-xl object-cover shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{game.title}</div>
                  <div className="font-mono-code font-bold text-base" style={{ color: 'var(--accent)' }}>
                    {score.toLocaleString()}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Custom Playlists */}
      <section className="space-y-5">
        <h2 className="font-display font-bold text-lg flex items-center gap-2">
          <Bookmark className="w-5 h-5" style={{ color: 'var(--accent-3)' }} /> Custom Playlists
        </h2>
        {currentUser.playlists.map((pl) => {
          const plGames = pl.gameIds.map(gameById).filter(Boolean) as GameItem[];
          return (
            <div
              key={pl.id}
              className="p-5 rounded-3xl border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="font-display font-bold text-base flex items-center gap-2">
                  <span>{pl.emoji}</span>
                  <span>{pl.name}</span>
                  <span className="text-xs font-mono-code" style={{ color: 'var(--text-muted)' }}>
                    ({plGames.length} games)
                  </span>
                </div>
                <button
                  onClick={() => deletePlaylist(pl.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                  title="Delete playlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {plGames.length === 0 ? (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Empty playlist — click the + icon on any game card to add games here!
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {plGames.map((g) => (
                    <GameCard key={g.id} game={g} onPlay={onPlay} onOpenPlaylistForGame={onOpenPlaylistModal} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Bookmarked Favorites */}
      <section>
        <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
          <Heart className="w-5 h-5 text-[#ff5d3a]" /> Bookmarked Favorites ({favorites.length})
        </h2>
        {favorites.length === 0 ? (
          <div className="p-8 rounded-3xl border text-center text-sm" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            No favorites yet — tap the heart icon on any game to pin it to your Vault.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {favorites.map((g) => (
              <GameCard key={g.id} game={g} onPlay={onPlay} onOpenPlaylistForGame={onOpenPlaylistModal} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Played */}
      <section>
        <h2 className="font-display font-bold text-lg flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Recently Played ({recents.length})
        </h2>
        {recents.length === 0 ? (
          <div className="p-8 rounded-3xl border text-center text-sm" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            Jump into any game and it will automatically appear here for instant resume.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {recents.map(({ game }) => (
              <GameCard key={game.id} game={game} onPlay={onPlay} onOpenPlaylistForGame={onOpenPlaylistModal} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
