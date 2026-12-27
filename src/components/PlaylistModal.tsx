import React, { useState } from 'react';
import { Check, ListPlus, Plus, X } from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface PlaylistModalProps {
  game: GameItem | null;
  onClose: () => void;
}

const EMOJIS = ['⚡', '🔥', '🧠', '🕹️', '🏆', '🌙', '🎉'];

export const PlaylistModal: React.FC<PlaylistModalProps> = ({ game, onClose }) => {
  const { currentUser, createPlaylist, toggleGameInPlaylist } = useArcade();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🔥');

  if (!game) return null;

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl border p-5 shadow-2xl"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="font-display font-bold text-base flex items-center gap-2">
            <ListPlus className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Save to Playlist
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-2xl mb-4" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          <img src={game.thumb} alt={game.title} className="w-12 h-9 rounded-lg object-cover" />
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{game.title}</div>
            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{game.category}</div>
          </div>
        </div>

        <div className="space-y-2 max-h-52 overflow-y-auto mb-4">
          {currentUser.playlists.map((pl) => {
            const added = pl.gameIds.includes(game.id);
            return (
              <button
                key={pl.id}
                onClick={() => toggleGameInPlaylist(pl.id, game.id)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left cursor-pointer transition"
                style={{
                  backgroundColor: added ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: added ? 'var(--accent)' : 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center gap-2.5 text-xs font-bold">
                  <span>{pl.emoji}</span>
                  <span>{pl.name}</span>
                  <span className="font-mono-code text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    ({pl.gameIds.length})
                  </span>
                </div>
                {added && <Check className="w-4 h-4" style={{ color: 'var(--accent)' }} />}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            createPlaylist(name, emoji);
            setName('');
          }}
          className="pt-3 border-t space-y-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex gap-1.5">
            {EMOJIS.map((em) => (
              <button
                type="button"
                key={em}
                onClick={() => setEmoji(em)}
                className={`w-7 h-7 rounded-lg text-sm cursor-pointer border ${emoji === em ? 'scale-110' : 'opacity-65'}`}
                style={{ borderColor: emoji === em ? 'var(--accent)' : 'transparent', backgroundColor: 'var(--bg-elevated)' }}
              >
                {em}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New playlist name..."
              className="flex-1 px-3 py-2 rounded-xl border text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl font-bold text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Plus className="w-3.5 h-3.5" /> Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
