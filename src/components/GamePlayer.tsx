import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Camera,
  Columns2,
  Copy,
  ExternalLink,
  Heart,
  Keyboard,
  ListPlus,
  Maximize2,
  MessageSquare,
  Minimize2,
  Moon,
  PictureInPicture2,
  RefreshCw,
  ShieldCheck,
  Star,
  Trophy,
  Tv,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GameItem, InviteSession } from '../types/game';
import { useArcade } from '../context/ArcadeContext';
import { NATIVE_GAME_COMPONENTS } from '../games/GameRegistry';
import { GameCard } from './GameCard';

interface GamePlayerProps {
  game: GameItem;
  inviteSession?: InviteSession | null;
  onBack: () => void;
  onSelectGame: (game: GameItem) => void;
  onMinimizePiP: (game: GameItem) => void;
  onOpenPlaylistModal: (game: GameItem) => void;
  onOpenLogin: () => void;
  onOpenInvite: (game: GameItem) => void;
  onLeaveInviteRoom?: () => void;
}

const REACTIONS = ['🔥', '🤯', '🏆', '😂', '💯'];

export const GamePlayer: React.FC<GamePlayerProps> = ({
  game,
  inviteSession,
  onBack,
  onSelectGame,
  onMinimizePiP,
  onOpenPlaylistModal,
  onOpenLogin,
  onOpenInvite,
  onLeaveInviteRoom,
}) => {
  const {
    games,
    accounts,
    currentUser,
    prefs,
    toggleMute,
    toggleFps,
    toggleCrt,
    toggleFavorite,
    reportScore,
    recordPlaySeconds,
    rateGame,
    reactToGame,
    comments,
    addComment,
    unlockAchievement,
    pushToast,
  } = useArcade();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [theater, setTheater] = useState(false);
  const [zenDim, setZenDim] = useState(false);
  const [aspectMode, setAspectMode] = useState<'fit' | '16:9' | '4:3' | 'cinema'>('fit');
  const [splitGame, setSplitGame] = useState<GameItem | null>(null);
  const [pickingSplit, setPickingSplit] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [fps, setFps] = useState(60);
  const [activeInfoTab, setActiveInfoTab] = useState<'controls' | 'leaderboard' | 'community'>('controls');
  const [commentText, setCommentText] = useState('');
  const [commentRating, setCommentRating] = useState(5);

  const isFav = currentUser.favorites.includes(game.id);
  const personalBest = currentUser.highScores[game.id] || 0;
  const userRating = currentUser.ratings[game.id] || 0;
  const gameReactions = currentUser.reactions[game.id] || {};
  const gameComments = useMemo(() => comments.filter((c) => c.gameId === game.id), [comments, game.id]);

  // Reset per game switch
  useEffect(() => {
    setSessionSeconds(0);
    setLiveScore(0);
    setIframeKey((k) => k + 1);
  }, [game.id]);

  // Track session timer
  useEffect(() => {
    const t = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [game.id]);

  // Flush play seconds periodically
  useEffect(() => {
    if (sessionSeconds > 0 && sessionSeconds % 15 === 0) {
      recordPlaySeconds(game.id, 15);
    }
  }, [sessionSeconds, game.id, recordPlaySeconds]);

  // Optional live FPS monitor
  useEffect(() => {
    if (!prefs.showFps) return;
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frames++;
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prefs.showFps]);

  const toggleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  };

  const captureSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      pushToast({
        title: 'Canvas capture is available on canvas Originals',
        subtitle: 'Tip: Use PrtScn for DOM/Web iframe games.',
        icon: '📸',
        tone: 'amber',
      });
      return;
    }
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `novaplay-${game.id}-${Date.now()}.png`;
      a.click();
      pushToast({ title: 'Gameplay Snapshot Saved!', subtitle: 'Downloaded as PNG.', icon: '📸', tone: 'lime' });
    } catch {
      pushToast({ title: 'Could not capture frame', icon: '⚠️', tone: 'coral' });
    }
  };

  const leaderboard = useMemo(() => {
    const entries = accounts
      .filter((acc) => !acc.isGuest && (acc.highScores[game.id] || 0) > 0)
      .map((acc) => ({
        player: acc.id === currentUser.id ? `${acc.username} (You)` : acc.username,
        avatar: acc.avatar,
        score: acc.highScores[game.id],
        date: acc.id === currentUser.id ? 'Your Best' : 'Player Record',
      }));
    return entries.sort((a, b) => b.score - a.score).slice(0, 10);
  }, [accounts, game.id, currentUser.id]);

  // Aggregate real logged-in reactions across accounts (starts at 0 initially)
  const totalReactions = useMemo(() => {
    const sums: Record<string, number> = {};
    accounts.forEach((acc) => {
      if (acc.isGuest) return;
      const r = acc.reactions[game.id];
      if (!r) return;
      Object.entries(r).forEach(([em, count]) => {
        sums[em] = (sums[em] || 0) + count;
      });
    });
    return sums;
  }, [accounts, game.id]);

  const relatedGames = useMemo(() => {
    return games
      .filter((g) => g.id !== game.id && (g.category === game.category || g.isOriginal === game.isOriginal))
      .slice(0, 6);
  }, [games, game]);

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderGameSurface = (target: GameItem, isPrimary: boolean) => {
    if (target.isOriginal && target.originalKey) {
      const Comp = NATIVE_GAME_COMPONENTS[target.originalKey];
      return (
        <Comp
          muted={prefs.muted}
          canvasRef={isPrimary ? canvasRef : undefined}
          inviteSession={isPrimary ? inviteSession : null}
          onScore={(sc) => {
            if (isPrimary) setLiveScore(sc);
            reportScore(target.id, sc);
          }}
          onGameOver={(finalSc, meta) => {
            if (isPrimary) setLiveScore(finalSc);
            reportScore(target.id, finalSc, meta?.won);
          }}
        />
      );
    }

    return (
      <div className="relative w-full h-full bg-black flex flex-col">
        <iframe
          key={`${target.id}-${iframeKey}`}
          src={target.embedUrl}
          title={target.title}
          className="w-full h-full border-0 flex-1"
          allow="fullscreen; autoplay; gamepad; clipboard-write"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock"
        />
      </div>
    );
  };

  return (
    <div className="relative">
      {/* Zen Dimmer Backdrop */}
      {zenDim && (
        <div
          onClick={() => setZenDim(false)}
          className="fixed inset-0 bg-black/85 z-30 transition-opacity cursor-pointer"
        />
      )}

      {/* Top Breadcrumb & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 relative z-20">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold hover:brightness-110 transition cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Arcade
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-code">
          <span
            className="px-2.5 py-1.5 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            ⏱ {formatClock(sessionSeconds)}
          </span>
          {game.isOriginal && (
            <span
              className="px-2.5 py-1.5 rounded-xl border font-bold"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--accent)' }}
            >
              BEST: {Math.max(personalBest, liveScore).toLocaleString()}
            </span>
          )}
          {prefs.showFps && (
            <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 font-bold">
              {fps} FPS
            </span>
          )}
        </div>
      </div>

      {/* Active 2-Player Invite Room Banner */}
      {inviteSession && inviteSession.gameId === game.id && (
        <div
          className="mb-4 px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 relative z-20"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent)' }}
        >
          <div className="flex items-center gap-3 text-xs">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Users className="w-4 h-4" />
            </span>
            <div>
              <div className="font-display font-bold text-sm flex items-center gap-2">
                2-Player Room <span className="font-mono-code" style={{ color: 'var(--accent)' }}>{inviteSession.roomCode}</span>
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {inviteSession.hostName} vs {inviteSession.guestName || 'Friend'} •{' '}
                {inviteSession.role === 'host' ? 'You are Host (P1)' : 'You joined as Friend (P2)'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const url = `${window.location.origin}${window.location.pathname}?invite=${encodeURIComponent(
                  inviteSession.roomCode
                )}&game=${encodeURIComponent(game.id)}&host=${encodeURIComponent(inviteSession.hostName)}`;
                navigator.clipboard.writeText(url).then(() => {
                  pushToast({ title: 'Invite Link Copied!', subtitle: `Room ${inviteSession.roomCode}`, icon: '🔗', tone: 'lime' });
                }).catch(() => {});
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
            >
              <Copy className="w-3.5 h-3.5" /> Copy Invite Link
            </button>
            {onLeaveInviteRoom && (
              <button
                onClick={onLeaveInviteRoom}
                className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                Leave Room
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Game Stage Console */}
      <div
        ref={stageRef}
        className={`relative z-40 rounded-2xl overflow-hidden border-[1.5px] transition-all ${
          theater || aspectMode === 'cinema' ? 'w-full' : 'max-w-[1160px] mx-auto'
        }`}
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: zenDim ? 'var(--accent)' : 'var(--border-ink)',
          boxShadow: 'var(--shadow-hard)',
        }}
      >
        {/* Hardware Monitor Top Telemetry Strip */}
        <div
          className="px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code"
          style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-3)' }} />
            <span className="font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              {game.title}
            </span>
            <span className="hidden sm:inline opacity-65">• {game.isOriginal ? 'LOCAL ENGINE' : 'HTML5 STREAM'}</span>
          </div>
          <div className="flex items-center gap-1">
            {(['fit', '16:9', '4:3', 'cinema'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setAspectMode(m)}
                className="px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer transition"
                style={
                  aspectMode === m
                    ? { backgroundColor: 'var(--text-primary)', color: 'var(--bg-surface)' }
                    : { color: 'var(--text-muted)' }
                }
                title={`Viewport ratio: ${m}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Viewport */}
        <div
          className={`w-full bg-[#0a0a0c] flex items-center justify-center overflow-hidden`}
          style={{
            minHeight: theater || aspectMode === 'cinema' ? '76vh' : '540px',
            height: theater || aspectMode === 'cinema' ? '76vh' : '62vh',
            maxHeight: '780px',
          }}
        >
          <div
            className={`h-full grid ${splitGame ? 'w-full grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/10' : 'grid-cols-1'} ${
              !splitGame && aspectMode === '4:3'
                ? 'aspect-[4/3] max-w-full'
                : !splitGame && aspectMode === '16:9'
                  ? 'aspect-video max-w-full'
                  : 'w-full'
            }`}
          >
            <div className="w-full h-full overflow-hidden">{renderGameSurface(game, true)}</div>
            {splitGame && (
              <div className="w-full h-full overflow-hidden relative">
                <button
                  onClick={() => setSplitGame(null)}
                  className="absolute top-2 right-2 z-20 px-2.5 py-1 rounded-lg bg-black/80 text-white text-xs flex items-center gap-1 hover:bg-red-500 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Close Split
                </button>
                {renderGameSurface(splitGame, false)}
              </div>
            )}
          </div>
        </div>

        {/* Stage Control Dock (Way richer than CrazyGames) */}
        <div
          className="px-4 py-3 border-t flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {/* Left: Game Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <img src={game.thumb} alt={game.title} className="w-10 h-10 rounded-xl object-cover shrink-0 border border-white/10" />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base truncate flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                {game.title}
                {game.isOriginal && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <ShieldCheck className="w-3 h-3" /> Ad-Free
                  </span>
                )}
              </div>
              <div className="text-xs flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <span>{game.category}</span>
                <span>•</span>
                <span>{game.controls.join(' / ')}</span>
              </div>
            </div>
          </div>

          {/* Right: Power Features Bar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => toggleFavorite(game.id)}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title="Bookmark Favorite"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-[#ff5d3a] text-[#ff5d3a]' : ''}`} />
            </button>

            <button
              onClick={() => onOpenPlaylistModal(game)}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title="Add to Custom Playlist"
            >
              <ListPlus className="w-4 h-4" />
            </button>

            <button
              onClick={toggleMute}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title={prefs.muted ? 'Unmute SFX' : 'Mute SFX'}
            >
              {prefs.muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              onClick={toggleFps}
              className="px-2.5 py-2 rounded-xl border text-xs font-mono-code flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: prefs.showFps ? 'var(--accent)' : 'var(--bg-elevated)',
                color: prefs.showFps ? 'var(--accent-ink)' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
              title="Toggle Live FPS Counter"
            >
              <Activity className="w-3.5 h-3.5" /> FPS
            </button>

            <button
              onClick={toggleCrt}
              className="px-2.5 py-2 rounded-xl border text-xs font-mono-code flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: prefs.crtOverlay ? 'var(--accent-2)' : 'var(--bg-elevated)',
                color: prefs.crtOverlay ? '#fff' : 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
              title="Toggle Retro CRT Scanlines"
            >
              <Tv className="w-3.5 h-3.5" /> CRT
            </button>

            {game.isOriginal && (
              <button
                onClick={captureSnapshot}
                className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                title="Capture PNG Snapshot"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => onOpenInvite(game)}
              className="px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition hover:brightness-110"
              style={
                game.controls.includes('2-player')
                  ? { backgroundColor: 'var(--accent-2)', color: '#ffffff', borderColor: 'transparent' }
                  : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }
              }
              title="Invite a friend to play 2-Player"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Invite Friend</span>
            </button>

            <button
              onClick={() => setPickingSplit((p) => !p)}
              className="px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor: splitGame ? 'var(--accent-3)' : 'var(--bg-elevated)',
                color: splitGame ? '#090b0f' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
              title="Split-Screen Dual Game Mode"
            >
              <Columns2 className="w-3.5 h-3.5" /> Split
            </button>

            <button
              onClick={() => onMinimizePiP(game)}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title="Pop out into Floating Mini-Player while browsing"
            >
              <PictureInPicture2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setZenDim((z) => !z)}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{
                backgroundColor: zenDim ? 'var(--accent)' : 'var(--bg-elevated)',
                color: zenDim ? 'var(--accent-ink)' : 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
              title="Zen Focus Dimmer"
            >
              <Moon className="w-4 h-4" />
            </button>

            <button
              onClick={() => setTheater((t) => !t)}
              className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              title={theater ? 'Standard View' : 'Theater Mode'}
            >
              {theater ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {!game.isOriginal && (
              <>
                <button
                  onClick={() => setIframeKey((k) => k + 1)}
                  className="p-2 rounded-xl border hover:brightness-110 transition cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                  title="Reload Game"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                {game.embedUrl && (
                  <a
                    href={game.embedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl border hover:brightness-110 transition"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                    title="Open Direct Game Link"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </>
            )}

            <button
              onClick={toggleFullscreen}
              className="btn-tactile px-3 py-1.5 rounded-lg font-bold text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              Fullscreen
            </button>
          </div>
        </div>

        {/* Split-Screen Picker Drawer */}
        {pickingSplit && (
          <div
            className="p-4 border-t"
            style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-display font-bold">
                Pick a second game to run side-by-side (Dual-Screen Mode):
              </div>
              <button onClick={() => setPickingSplit(false)} className="text-xs underline cursor-pointer">
                Close
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {games
                .filter((g) => g.isOriginal && g.id !== game.id)
                .map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      setSplitGame(g);
                      setPickingSplit(false);
                      setTheater(true);
                      unlockAchievement('dual-mode');
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border shrink-0 hover:brightness-110 cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <img src={g.thumb} alt={g.title} className="w-6 h-6 rounded object-cover" />
                    <span className="text-xs font-semibold">{g.title}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Below Stage: Info + Leaderboard + Community */}
      <div className={`mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 ${theater ? '' : 'max-w-[1160px] mx-auto'}`}>
        {/* Left 8 Cols */}
        <div
          className="lg:col-span-8 rounded-3xl border p-5 sm:p-6"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          {/* Tab Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex gap-1.5">
              {([
                ['controls', 'Overview & Controls', <Keyboard key="k" className="w-3.5 h-3.5" />],
                ['leaderboard', 'Leaderboard', <Trophy key="t" className="w-3.5 h-3.5" />],
                ['community', `Reviews (${gameComments.length})`, <MessageSquare key="m" className="w-3.5 h-3.5" />],
              ] as const).map(([id, label, icon]) => (
                <button
                  key={id}
                  onClick={() => setActiveInfoTab(id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                  style={
                    activeInfoTab === id
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                  }
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>

            {/* Quick Star Rating */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => rateGame(game.id, s)}
                  className="p-0.5 cursor-pointer hover:scale-125 transition-transform"
                  title={`Rate ${s} stars`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      s <= userRating ? 'fill-amber-400 text-amber-400' : 'opacity-30'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {activeInfoTab === 'controls' && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {game.description}
              </p>

              <div className="p-4 rounded-2xl border" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                <div className="text-xs font-mono-code uppercase tracking-wider mb-2" style={{ color: 'var(--accent)' }}>
                  How to Play
                </div>
                <p className="text-sm mb-3" style={{ color: 'var(--text-primary)' }}>
                  {game.instructions}
                </p>
                {game.controlHints && (
                  <div className="flex flex-wrap gap-2">
                    {game.controlHints.map((h) => (
                      <div
                        key={h.key}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs"
                        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                      >
                        <kbd
                          className="font-mono-code font-bold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                        >
                          {h.key}
                        </kbd>
                        <span style={{ color: 'var(--text-secondary)' }}>{h.action}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Emoji Reactions (Login required, starts at 0) */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-mono-code uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    Player Reactions
                  </div>
                  {currentUser.isGuest && (
                    <button
                      onClick={onOpenLogin}
                      className="text-xs font-semibold underline cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      Login to react
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {REACTIONS.map((emoji) => {
                    const count = totalReactions[emoji] || 0;
                    const myCount = !currentUser.isGuest ? (gameReactions[emoji] || 0) : 0;
                    return (
                      <button
                        key={emoji}
                        onClick={() => {
                          if (currentUser.isGuest) {
                            onOpenLogin();
                          } else {
                            reactToGame(game.id, emoji);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold hover:scale-105 transition cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: myCount > 0 ? 'var(--accent)' : 'var(--border-subtle)',
                        }}
                        title={currentUser.isGuest ? 'Login to add your reaction' : 'Add reaction'}
                      >
                        <span className="text-base">{emoji}</span>
                        <span className="font-mono-code">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeInfoTab === 'leaderboard' && (
            <div className="space-y-2">
              {!game.isOriginal && (
                <div className="p-3 rounded-xl text-xs mb-3" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
                  Note: Automatic live score syncing works on all 12 NOVAPLAY Originals. External web games track scores inside their own game window.
                </div>
              )}
              {leaderboard.length === 0 ? (
                <div
                  className="p-6 rounded-2xl border text-center space-y-2"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-sm font-display font-bold">No Leaderboard Scores Yet</div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {currentUser.isGuest
                      ? 'Log in and play a round to record your score on the leaderboard!'
                      : 'Play a round right now to set the #1 score!'}
                  </p>
                  {currentUser.isGuest && (
                    <button
                      onClick={onOpenLogin}
                      className="mt-1 px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      Login to Compete
                    </button>
                  )}
                </div>
              ) : (
                leaderboard.map((entry, idx) => (
                <div
                  key={`${entry.player}-${idx}`}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl border"
                  style={{
                    backgroundColor: entry.date === 'Your Best' ? 'var(--bg-elevated)' : 'transparent',
                    borderColor: entry.date === 'Your Best' ? 'var(--accent)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center font-mono-code font-bold text-sm" style={{ color: idx < 3 ? 'var(--accent)' : 'var(--text-muted)' }}>
                      #{idx + 1}
                    </span>
                    <span className="text-lg">{entry.avatar}</span>
                    <div>
                      <div className="text-sm font-bold">{entry.player}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{entry.date}</div>
                    </div>
                  </div>
                  <div className="font-mono-code font-bold text-base" style={{ color: 'var(--accent)' }}>
                    {entry.score.toLocaleString()}
                  </div>
                </div>
              )))}
            </div>
          )}

          {activeInfoTab === 'community' && (
            <div className="space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentText.trim()) return;
                  addComment(game.id, commentText, commentRating);
                  setCommentText('');
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={`Drop a tip or review as ${currentUser.username} (no login needed)...`}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                <select
                  value={commentRating}
                  onChange={(e) => setCommentRating(Number(e.target.value))}
                  className="px-3 py-2.5 rounded-xl border text-xs font-bold outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} ★</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Post
                </button>
              </form>

              <div className="space-y-3">
                {gameComments.length === 0 ? (
                  <p className="text-sm py-4 text-center" style={{ color: 'var(--text-muted)' }}>
                    No reviews yet — be the first to share your high score or strategy!
                  </p>
                ) : (
                  gameComments.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-2xl border"
                      style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span>{c.avatar}</span>
                          <span>{c.author}</span>
                        </div>
                        <span className="text-xs text-amber-400">{'★'.repeat(c.rating)}</span>
                      </div>
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{c.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right 4 Cols: Up Next Rail */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="font-display font-bold text-base">Up Next — Similar Free Games</h3>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            {relatedGames.slice(0, 4).map((rg) => (
              <GameCard
                key={rg.id}
                game={rg}
                onPlay={onSelectGame}
                onOpenPlaylistForGame={onOpenPlaylistModal}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
