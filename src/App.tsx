import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Clock,
  Filter,
  Gamepad2,
  Globe,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { ArcadeProvider, useArcade } from './context/ArcadeContext';
import { ControlType, DurationTier, GameItem, InviteSession } from './types/game';
import { Navbar, NavTab } from './components/Navbar';
import { BentoHero } from './components/BentoHero';
import { GameCard } from './components/GameCard';
import { GamePlayer } from './components/GamePlayer';
import { CommandPalette } from './components/CommandPalette';
import { AuthProfileModal } from './components/AuthProfileModal';
import { SurpriseModal } from './components/SurpriseModal';
import { RadioWidget } from './components/RadioWidget';
import { PlaylistModal } from './components/PlaylistModal';
import { FloatingMiniPlayer } from './components/FloatingMiniPlayer';
import { CollectionsView } from './components/CollectionsView';
import { InviteFriendModal } from './components/InviteFriendModal';
import { ToastHost } from './components/ToastHost';

const AppShell: React.FC = () => {
  const { games, currentUser, recordGameLaunch, refreshLiveCatalog, webGamesLoading, pushToast } = useArcade();

  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [pipGame, setPipGame] = useState<GameItem | null>(null);
  const [inviteSession, setInviteSession] = useState<InviteSession | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteInitialGame, setInviteInitialGame] = useState<GameItem | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [durationFilter, setDurationFilter] = useState<DurationTier | 'all'>('all');
  const [controlFilter, setControlFilter] = useState<ControlType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'rating' | 'plays' | 'title'>('featured');

  // Modals & Popovers
  const [commandOpen, setCommandOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'overview' | 'auth'>('overview');
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [radioOpen, setRadioOpen] = useState(false);
  const [playlistTargetGame, setPlaylistTargetGame] = useState<GameItem | null>(null);

  // Auto-join 2-Player room if opened via ?invite=CODE&game=ID&host=NAME
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('invite');
    const gameId = params.get('game');
    const host = params.get('host') || 'Host';
    if (!code) return;
    const target =
      games.find((g) => g.id === gameId) ||
      games.find((g) => g.controls.includes('2-player')) ||
      games[0];
    if (!target) return;

    setInviteSession({
      roomCode: code.toUpperCase(),
      gameId: target.id,
      hostName: host,
      guestName: currentUser.isGuest ? 'Friend' : currentUser.username,
      role: 'guest',
    });
    recordGameLaunch(target, false);
    setActiveGame(target);
    pushToast({
      title: `Joined ${host}'s 2-Player Room!`,
      subtitle: `Room ${code.toUpperCase()} • ${target.title}`,
      icon: '🕹️',
      tone: 'lime',
    });
    // Clean query string so refreshing doesn't re-toast repeatedly
    window.history.replaceState({}, '', window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global keyboard shortcuts: Ctrl+K or '/' opens Command Palette
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (
        e.key === '/' &&
        !activeGame &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setCommandOpen(true);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setRadioOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeGame]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    games.forEach((g) => counts.set(g.category, (counts.get(g.category) || 0) + 1));
    return ['All', ...Array.from(counts.keys()).sort()];
  }, [games]);

  const launchGame = (game: GameItem, viaRoulette = false) => {
    recordGameLaunch(game, viaRoulette);
    if (pipGame?.id === game.id) setPipGame(null);
    setActiveGame(game);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickMood = (preset: '1-min' | '2-player' | 'brain' | 'action') => {
    setActiveTab('discover');
    setSearchQuery('');
    if (preset === '1-min') {
      setSelectedCategory('All');
      setDurationFilter('1-min');
      setControlFilter('all');
    } else if (preset === '2-player') {
      setSelectedCategory('All');
      setDurationFilter('all');
      setControlFilter('2-player');
    } else if (preset === 'brain') {
      setSelectedCategory('Puzzle');
      setDurationFilter('all');
      setControlFilter('all');
    } else if (preset === 'action') {
      setSelectedCategory('Action');
      setDurationFilter('all');
      setControlFilter('all');
    }
    const el = document.getElementById('catalog-grid');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games
      .filter((g) => {
        if (activeTab === 'originals' && !g.isOriginal) return false;
        if (activeTab === 'web' && g.isOriginal) return false;
        if (activeTab === 'two-player' && !g.controls.includes('2-player')) return false;
        if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
        if (durationFilter !== 'all' && g.duration !== durationFilter) return false;
        if (controlFilter !== 'all' && !g.controls.includes(controlFilter)) return false;
        if (q) {
          const hit =
            g.title.toLowerCase().includes(q) ||
            g.category.toLowerCase().includes(q) ||
            g.description.toLowerCase().includes(q) ||
            g.tags.some((t) => t.toLowerCase().includes(q));
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'plays') return b.plays - a.plays;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        // featured: Originals first, then higher rating
        if (a.isOriginal !== b.isOriginal) return a.isOriginal ? -1 : 1;
        return b.rating - a.rating;
      });
  }, [games, activeTab, selectedCategory, durationFilter, controlFilter, searchQuery, sortBy]);

  const recentGames = useMemo(() => {
    return currentUser.recentlyPlayed
      .slice(0, 5)
      .map((r) => games.find((g) => g.id === r.gameId))
      .filter(Boolean) as GameItem[];
  }, [currentUser.recentlyPlayed, games]);

  const spotlight = games.find((g) => g.id === 'orig-space-swarm') || games[0];

  return (
    <div className="min-h-screen flex flex-col bg-dot-matrix transition-colors" style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSelectedCategory('All');
          setDurationFilter('all');
          setControlFilter('all');
        }}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenSurprise={() => setSurpriseOpen(true)}
        onOpenAuth={() => {
          setAuthInitialTab('overview');
          setAuthOpen(true);
        }}
        onOpenLogin={() => {
          setAuthInitialTab('auth');
          setAuthOpen(true);
        }}
        onToggleRadioPopover={() => setRadioOpen((o) => !o)}
        onGoHome={() => setActiveGame(null)}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeGame ? (
          <GamePlayer
            game={activeGame}
            inviteSession={inviteSession}
            onBack={() => {
              setActiveGame(null);
              setInviteSession(null);
            }}
            onSelectGame={(g) => {
              setInviteSession(null);
              launchGame(g);
            }}
            onMinimizePiP={(g) => {
              setPipGame(g);
              setActiveGame(null);
            }}
            onOpenPlaylistModal={(g) => setPlaylistTargetGame(g)}
            onOpenLogin={() => {
              setAuthInitialTab('auth');
              setAuthOpen(true);
            }}
            onOpenInvite={(g) => {
              setInviteInitialGame(g);
              setInviteModalOpen(true);
            }}
            onLeaveInviteRoom={() => {
              setInviteSession(null);
              pushToast({ title: 'Left 2-Player Room', icon: '👋', tone: 'cyan' });
            }}
          />
        ) : activeTab === 'collections' ? (
          <CollectionsView
            onPlay={(g) => launchGame(g)}
            onOpenPlaylistModal={(g) => setPlaylistTargetGame(g)}
          />
        ) : (
          <>
            {/* Hero on Discover tab */}
            {activeTab === 'discover' && spotlight && (
              <BentoHero
                spotlight={spotlight}
                onPlay={(g) => launchGame(g)}
                onQuickMood={handleQuickMood}
                onOpenSurprise={() => setSurpriseOpen(true)}
                onOpenInvite={() => {
                  setInviteInitialGame(null);
                  setInviteModalOpen(true);
                }}
              />
            )}

            {/* Section Banners for Specialized Tabs */}
            {activeTab === 'originals' && (
              <div
                className="mb-6 p-6 rounded-3xl border flex flex-wrap items-center justify-between gap-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase mb-1" style={{ color: 'var(--accent)' }}>
                    <ShieldCheck className="w-4 h-4" /> Zero Ads • Instant Offline-Ready Load
                  </div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl">NOVAPLAY Built-In Originals</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    12 handcrafted HTML5 games with live XP, leaderboards, Daily Challenges, and instant PNG snapshots.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'web' && (
              <div
                className="mb-6 p-6 rounded-3xl border flex flex-wrap items-center justify-between gap-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase mb-1" style={{ color: 'var(--accent-3)' }}>
                    <Globe className="w-4 h-4" /> Free HTML5 Web Catalog
                  </div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl">Free Online Web Arcade</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    40+ curated free-to-play browser HTML5 games across Racing, Action, Puzzle, Shooting, and Arcade.
                  </p>
                </div>
                <button
                  onClick={() => refreshLiveCatalog()}
                  disabled={webGamesLoading}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition hover:brightness-110"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <RefreshCw className={`w-4 h-4 ${webGamesLoading ? 'animate-spin' : ''}`} />
                  {webGamesLoading ? 'Syncing Feed...' : 'Sync Fresh Free Games'}
                </button>
              </div>
            )}

            {activeTab === 'two-player' && (
              <div
                className="mb-6 p-6 rounded-3xl border flex flex-wrap items-center justify-between gap-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase mb-1 text-[#ff3b8b]">
                    <Users className="w-4 h-4" /> Couch Co-Op &amp; Head-to-Head
                  </div>
                  <h1 className="font-display font-bold text-2xl sm:text-3xl">Local 2-Player &amp; Friend Invites</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Send a room link or code to invite a friend — or battle right on one keyboard with zero login needed.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setInviteInitialGame(null);
                    setInviteModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs shadow-md hover:brightness-110 transition cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <UserPlus className="w-4 h-4" /> Invite Friend / Join Room
                </button>
              </div>
            )}

            {/* Jump Back In (Recently Played Strip) */}
            {activeTab === 'discover' && recentGames.length > 0 && (
              <section className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Jump Back In
                  </h2>
                  <button
                    onClick={() => setActiveTab('collections')}
                    className="text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    Open Full Vault →
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {recentGames.map((g) => (
                    <GameCard key={g.id} game={g} onPlay={(gm) => launchGame(gm)} onOpenPlaylistForGame={setPlaylistTargetGame} />
                  ))}
                </div>
              </section>
            )}

            {/* Smart Filter & Search Ribbon */}
            <section id="catalog-grid" className="mb-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Inline Search */}
                <div
                  className="flex items-center gap-2 px-3.5 py-2 rounded-2xl border w-full sm:w-80"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter games by title, tag, genre..."
                    className="w-full bg-transparent outline-none text-xs"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </div>

                {/* Secondary Filters */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                    <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    <select
                      value={durationFilter}
                      onChange={(e) => setDurationFilter(e.target.value as DurationTier | 'all')}
                      className="bg-transparent outline-none font-semibold cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="all" className="text-black">Any Length</option>
                      <option value="1-min" className="text-black">1-Min Quick</option>
                      <option value="5-min" className="text-black">5-Min Sprint</option>
                      <option value="deep" className="text-black">Deep Session</option>
                    </select>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                    <Filter className="w-3.5 h-3.5" style={{ color: 'var(--accent-3)' }} />
                    <select
                      value={controlFilter}
                      onChange={(e) => setControlFilter(e.target.value as ControlType | 'all')}
                      className="bg-transparent outline-none font-semibold cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="all" className="text-black">All Controls</option>
                      <option value="mouse" className="text-black">Mouse Friendly</option>
                      <option value="keyboard" className="text-black">Keyboard</option>
                      <option value="touch" className="text-black">Touch / Mobile</option>
                      <option value="2-player" className="text-black">2-Player Local</option>
                    </select>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                    <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--accent-2)' }} />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'featured' | 'rating' | 'plays' | 'title')}
                      className="bg-transparent outline-none font-semibold cursor-pointer"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <option value="featured" className="text-black">Featured First</option>
                      <option value="rating" className="text-black">Top Rated</option>
                      <option value="plays" className="text-black">Most Played</option>
                      <option value="title" className="text-black">A → Z</option>
                    </select>
                  </div>

                  {activeTab === 'discover' && (
                    <button
                      onClick={() => refreshLiveCatalog()}
                      disabled={webGamesLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold hover:brightness-110 cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                      title="Fetch fresh free HTML5 games from live feed"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${webGamesLoading ? 'animate-spin' : ''}`} />
                      <span className="hidden md:inline">Sync Live</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Horizontal Genre Pill Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition cursor-pointer"
                      style={
                        active
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: 'transparent' }
                          : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Games Count Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-xl">
                  {selectedCategory === 'All' ? 'All Playable Games' : `${selectedCategory} Games`}
                </h2>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-mono-code font-bold"
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent)' }}
                >
                  {filteredGames.length}
                </span>
              </div>
              {(selectedCategory !== 'All' || durationFilter !== 'all' || controlFilter !== 'all' || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setDurationFilter('all');
                    setControlFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-semibold underline cursor-pointer"
                  style={{ color: 'var(--accent-2)' }}
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Responsive Bento Game Grid */}
            {filteredGames.length === 0 ? (
              <div
                className="py-16 rounded-3xl border text-center"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Sparkles className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
                <div className="font-display font-bold text-lg">No games match these filters</div>
                <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>
                  Try clearing one of the filters or spinning the Arcade Roulette!
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setDurationFilter('all');
                    setControlFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Show All {games.length} Games
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredGames.map((g) => (
                  <GameCard
                    key={g.id}
                    game={g}
                    onPlay={(gm) => launchGame(gm)}
                    onOpenPlaylistForGame={setPlaylistTargetGame}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer
        className="mt-14 border-t py-8 px-4 sm:px-6"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
      >
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}>
              <Gamepad2 className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-sm" style={{ color: 'var(--text-primary)' }}>NOVAPLAY</span>
            <span>• 100% Free Browser Arcade • Zero Compulsory Login</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span className="inline-flex items-center gap-1"><Zap className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> 12 Ad-Free Originals</span>
            <span>•</span>
            <span>40+ Free HTML5 Web Games</span>
            <span>•</span>
            <span>Split-Screen, PiP, Synth Radio &amp; Portable Saves</span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs shadow-sm transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              title="Scroll back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" /> Back to Top
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Floating Widgets */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onPlayGame={(g) => launchGame(g)}
        onOpenSurprise={() => setSurpriseOpen(true)}
      />
      <AuthProfileModal
        open={authOpen}
        initialTab={authInitialTab}
        onClose={() => setAuthOpen(false)}
      />
      <SurpriseModal
        open={surpriseOpen}
        onClose={() => setSurpriseOpen(false)}
        onPlay={(g, viaRoulette) => launchGame(g, viaRoulette)}
      />
      <RadioWidget open={radioOpen} onClose={() => setRadioOpen(false)} />
      <PlaylistModal game={playlistTargetGame} onClose={() => setPlaylistTargetGame(null)} />
      <InviteFriendModal
        open={inviteModalOpen}
        initialGame={inviteInitialGame}
        onClose={() => setInviteModalOpen(false)}
        onEnterRoom={(game, session) => {
          setInviteSession(session);
          launchGame(game);
          pushToast({
            title: `2-Player Room ${session.roomCode} Ready!`,
            subtitle: `${game.title} launched in 2-Player mode.`,
            icon: '🤝',
            tone: 'lime',
          });
        }}
      />
      <FloatingMiniPlayer
        game={pipGame}
        onExpand={(g) => launchGame(g)}
        onClose={() => setPipGame(null)}
      />
      <ToastHost />
    </div>
  );
};

export function App() {
  return (
    <ArcadeProvider>
      <AppShell />
    </ArcadeProvider>
  );
}

export default App;
