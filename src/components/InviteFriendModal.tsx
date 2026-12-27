import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Gamepad2,
  Link2,
  Play,
  RefreshCw,
  Share2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { GameItem, InviteSession } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface InviteFriendModalProps {
  open: boolean;
  initialGame?: GameItem | null;
  onClose: () => void;
  onEnterRoom: (game: GameItem, session: InviteSession) => void;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'NP-';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const InviteFriendModal: React.FC<InviteFriendModalProps> = ({
  open,
  initialGame,
  onClose,
  onEnterRoom,
}) => {
  const { games, currentUser, pushToast } = useArcade();

  const twoPlayerGames = useMemo(
    () => games.filter((g) => g.controls.includes('2-player')),
    [games]
  );

  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [selectedGameId, setSelectedGameId] = useState<string>(
    initialGame?.id || twoPlayerGames[0]?.id || 'orig-pong-duel'
  );
  const [hostName, setHostName] = useState<string>(
    currentUser.isGuest ? 'Player 1' : currentUser.username
  );
  const [roomCode, setRoomCode] = useState<string>(() => generateRoomCode());
  const [copiedType, setCopiedType] = useState<'link' | 'code' | null>(null);

  // Join Room state
  const [joinInput, setJoinInput] = useState('');
  const [joinName, setJoinName] = useState(
    currentUser.isGuest ? 'Player 2' : currentUser.username
  );
  const [joinGameId, setJoinGameId] = useState<string>(twoPlayerGames[0]?.id || 'orig-pong-duel');
  const [joinError, setJoinError] = useState('');

  React.useEffect(() => {
    if (open) {
      if (initialGame) setSelectedGameId(initialGame.id);
      setHostName(currentUser.isGuest ? 'Player 1' : currentUser.username);
      setJoinName(currentUser.isGuest ? 'Player 2' : currentUser.username);
      setCopiedType(null);
      setJoinError('');
    }
  }, [open, initialGame, currentUser.isGuest, currentUser.username]);

  if (!open) return null;

  const selectedGame =
    games.find((g) => g.id === selectedGameId) || twoPlayerGames[0] || games[0];

  const cleanHost = hostName.trim() || 'Player 1';
  const inviteUrl = `${window.location.origin}${window.location.pathname}?invite=${encodeURIComponent(
    roomCode
  )}&game=${encodeURIComponent(selectedGame.id)}&host=${encodeURIComponent(cleanHost)}`;

  const shareText = `Play ${selectedGame.title} (2-Player) with me on NOVAPLAY! Room: ${roomCode} — ${inviteUrl}`;

  const copyText = async (text: string, kind: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(kind);
      pushToast({
        title: kind === 'link' ? 'Invite Link Copied!' : `Room Code ${roomCode} Copied!`,
        subtitle: 'Send it to your friend so they can join instantly.',
        icon: '🔗',
        tone: 'lime',
      });
      window.setTimeout(() => setCopiedType(null), 2200);
    } catch {
      pushToast({ title: 'Copy failed — select and copy manually', icon: '⚠️', tone: 'amber' });
    }
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `NOVAPLAY 2-Player Invite: ${selectedGame.title}`,
          text: `Join my 2-Player match in ${selectedGame.title}! Room code: ${roomCode}`,
          url: inviteUrl,
        });
      } catch {
        // user cancelled share
      }
    } else {
      copyText(inviteUrl, 'link');
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError('');
    const raw = joinInput.trim();
    if (!raw) {
      setJoinError('Enter a Room Code (e.g. NP-4K8A) or paste a full Invite Link.');
      return;
    }

    let parsedCode = raw.toUpperCase();
    let parsedGameId = joinGameId;
    let parsedHost = 'Host';

    // Support pasting full invite URL directly
    if (raw.includes('invite=')) {
      try {
        const u = new URL(raw);
        parsedCode = (u.searchParams.get('invite') || '').toUpperCase();
        parsedGameId = u.searchParams.get('game') || joinGameId;
        parsedHost = u.searchParams.get('host') || 'Host';
      } catch {
        // fallback regex
        const mCode = raw.match(/invite=([^&]+)/i);
        const mGame = raw.match(/game=([^&]+)/i);
        const mHost = raw.match(/host=([^&]+)/i);
        if (mCode) parsedCode = decodeURIComponent(mCode[1]).toUpperCase();
        if (mGame) parsedGameId = decodeURIComponent(mGame[1]);
        if (mHost) parsedHost = decodeURIComponent(mHost[1]);
      }
    }

    if (parsedCode.length < 3) {
      setJoinError('Invalid room code.');
      return;
    }

    const targetGame = games.find((g) => g.id === parsedGameId) || twoPlayerGames[0] || games[0];
    onEnterRoom(targetGame, {
      roomCode: parsedCode,
      gameId: targetGame.id,
      hostName: parsedHost,
      guestName: joinName.trim() || 'Player 2',
      role: 'guest',
    });
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl border shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
      >
        {/* Header */}
        <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg leading-tight">
                Invite Friends — 2-Player Match
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Share a room link or code — no login required for either player
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-black/5 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3 pb-3 flex gap-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            onClick={() => setTab('create')}
            className="flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
            style={
              tab === 'create'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
            }
          >
            <Users className="w-4 h-4" /> Create Invite Room
          </button>
          <button
            onClick={() => setTab('join')}
            className="flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
            style={
              tab === 'join'
                ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
            }
          >
            <Link2 className="w-4 h-4" /> Join by Code / Link
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'create' ? (
            <>
              {/* Select 2-Player Game */}
              <div>
                <label className="block text-xs font-bold mb-1.5">1. Pick a 2-Player Game</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {twoPlayerGames.slice(0, 6).map((g) => {
                    const active = g.id === selectedGame.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGameId(g.id)}
                        className="flex items-center gap-2 p-2 rounded-2xl border text-left transition cursor-pointer"
                        style={{
                          backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                          borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        }}
                      >
                        <img src={g.thumb} alt={g.title} className="w-10 h-8 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{g.title}</div>
                          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                            {g.isOriginal ? 'Ad-Free 2P' : 'Web 2P'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Host Name + Room Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">2. Your Name</label>
                  <input
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    placeholder="Player 1"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Room Code</label>
                  <div className="flex gap-1.5">
                    <div
                      className="flex-1 px-3.5 py-2.5 rounded-xl border font-mono-code font-bold text-sm flex items-center justify-between"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', color: 'var(--accent)' }}
                    >
                      <span>{roomCode}</span>
                      <button
                        type="button"
                        onClick={() => copyText(roomCode, 'code')}
                        className="p-1 rounded hover:bg-black/10 cursor-pointer"
                        title="Copy Room Code"
                      >
                        {copiedType === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRoomCode(generateRoomCode())}
                      className="px-3 rounded-xl border hover:brightness-95 cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                      title="Generate new room code"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Invite Link Box */}
              <div>
                <label className="block text-xs font-bold mb-1">3. Share Invite Link with Friend</label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={inviteUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 px-3 py-2.5 rounded-xl border text-xs font-mono-code outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => copyText(inviteUrl, 'link')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer shrink-0"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    {copiedType === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedType === 'link' ? 'Copied' : 'Copy Link'}
                  </button>
                </div>
              </div>

              {/* Quick Share Channels */}
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:brightness-95"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                >
                  💬 WhatsApp
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(`Play ${selectedGame.title} (2P) with me! Room: ${roomCode}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:brightness-95"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                >
                  ✈️ Telegram
                </a>
                <button
                  type="button"
                  onClick={nativeShare}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:brightness-95 cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                >
                  <Share2 className="w-3.5 h-3.5" /> Share...
                </button>
                <a
                  href={inviteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold hover:brightness-95"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                  title="Open the friend view in a second browser tab with live sync"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Friend Tab
                </a>
              </div>

              {/* Enter Match CTA */}
              <button
                type="button"
                onClick={() => {
                  onEnterRoom(selectedGame, {
                    roomCode,
                    gameId: selectedGame.id,
                    hostName: cleanHost,
                    guestName: 'Friend',
                    role: 'host',
                  });
                  onClose();
                }}
                className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md hover:brightness-110 transition cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Play className="w-4 h-4 fill-current" /> Launch 2-Player Room ({selectedGame.title})
              </button>
            </>
          ) : (
            <form onSubmit={handleJoinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Room Code or Invite Link</label>
                <input
                  value={joinInput}
                  onChange={(e) => setJoinInput(e.target.value)}
                  placeholder="Paste NP-XXXX or full invite URL..."
                  className="w-full px-4 py-2.5 rounded-xl border text-sm font-mono-code outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Your Name (Player 2)</label>
                  <input
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder="Player 2"
                    className="w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Game (if entering code only)</label>
                  <select
                    value={joinGameId}
                    onChange={(e) => setJoinGameId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border text-xs font-semibold outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {twoPlayerGames.map((g) => (
                      <option key={g.id} value={g.id} className="text-black">
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {joinError && <div className="text-xs text-rose-500 font-semibold">{joinError}</div>}

              <button
                type="submit"
                className="w-full py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Gamepad2 className="w-4 h-4" /> Join Friend&apos;s 2-Player Match
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
