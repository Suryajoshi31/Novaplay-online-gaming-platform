import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Clock,
  Filter,
  Globe,
  Grid2x2,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { ArcadeProvider, useArcade } from './context/ArcadeContext';
import { ControlType, DurationTier, GameItem, InviteSession } from './types/game';
import { Navbar, NavTab } from './components/Navbar';
import { BentoHero } from './components/BentoHero';
import { CardDensity, GameCard } from './components/GameCard';
import { CuratedShelf } from './components/CuratedShelf';
import { GamePlayer } from './components/GamePlayer';
import { CommandPalette } from './components/CommandPalette';
import { AuthProfileModal } from './components/AuthProfileModal';
import { SurpriseModal } from './components/SurpriseModal';
import { RadioWidget } from './components/RadioWidget';
import { PlaylistModal } from './components/PlaylistModal';
import { FloatingMiniPlayer } from './components/FloatingMiniPlayer';
import { CollectionsView } from './components/CollectionsView';
import { InviteFriendModal } from './components/InviteFriendModal';
import { QuickPeekDrawer } from './components/QuickPeekDrawer';
import { ToastHost } from './components/ToastHost';

const AppShell: React.FC = () => {
  const { games, currentUser, recordGameLaunch, refreshLiveCatalog, webGamesLoading, pushToast } = useArcade();

  const [activeTab, setActiveTab] = useState<NavTab>('discover');
  const [activeGame, setActiveGame] = useState<GameItem | null>(null);
  const [pipGame, setPipGame] = useState<GameItem | null>(null);
  const [inviteSession, setInviteSession] = useState<InviteSession | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteInitialGame, setInviteInitialGame] = useState<GameItem | null>(null);
  const [quickPeekGame, setQuickPeekGame] = useState<GameItem | null>(null);

  // Filters & Layout View Mode
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [durationFilter, setDurationFilter] = useState<DurationTier | 'all'>('all');
  const [controlFilter, setControlFilter] = useState<ControlType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'rating' | 'plays' | 'title'>('featured');
  const [density, setDensity] = useState<CardDensity>('gallery');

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
        setQuickPeekGame(null);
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
        if (a.isOriginal !== b.isOriginal) return a.isOriginal ? -1 : 1;
        return b.rating - a.rating;
      });
  }, [games, activeTab, selectedCategory, durationFilter, controlFilter, searchQuery, sortBy]);

  const recentGames = useMemo(() => {
    return currentUser.recentlyPlayed
      .slice(0, 6)
      .map((r) => games.find((g) => g.id === r.gameId))
      .filter(Boolean) as GameItem[];
  }, [currentUser.recentlyPlayed, games]);

  const featuredOriginals = useMemo(() => {
    const ids = ['orig-space-swarm', 'orig-2048-volt', 'orig-neon-snake'];
    const picked = ids.map((id) => games.find((g) => g.id === id)).filter(Boolean) as GameItem[];
    return picked.length >= 3 ? picked : games.slice(0, 3);
  }, [games]);

  const originalShelfGames = useMemo(() => games.filter((g) => g.isOriginal), [games]);

  const gridClass =
    density === 'list'
      ? 'flex flex-col gap-2.5'
      : density === 'compact'
        ? 'grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 xl:grid-cols-6 gap-3'
        : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4';

  const hasActiveFilters =
    selectedCategory !== 'All' || durationFilter !== 'all' || controlFilter !== 'all' || Boolean(searchQuery);

  return (
    <div
      className="min-h-screen flex flex-col studio-canvas transition-colors"
      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
    >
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

      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-7 sm:py-9">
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
            {/* Editorial Cartridge Hero on Discover */}
            {activeTab === 'discover' && (
              <BentoHero
                featuredGames={featuredOriginals}
                onPlay={(g) => launchGame(g)}
                onQuickMood={handleQuickMood}
                onOpenSurprise={() => setSurpriseOpen(true)}
                onOpenInvite={() => {
                  setInviteInitialGame(null);
                  setInviteModalOpen(true);
                }}
              />
            )}

            {/* Specialized Section Headers */}
            {activeTab === 'originals' && (
              <div
                className="mb-8 p-6 rounded-2xl border-[1.5px] flex flex-wrap items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-ink)',
                  boxShadow: 'var(--shadow-hard-sm)',
                }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent)' }}>
                    <ShieldCheck className="w-4 h-4" /> Zero Ads • Local HTML5 Engine
                  </div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl">NOVAPLAY Built-In Originals</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    13 handcrafted games with instant load, live leaderboards, Daily Targets, and PNG gameplay snapshots.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'web' && (
              <div
                className="mb-8 p-6 rounded-2xl border-[1.5px] flex flex-wrap items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-ink)',
                  boxShadow: 'var(--shadow-hard-sm)',
                }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-2)' }}>
                    <Globe className="w-4 h-4" /> Free HTML5 Web Catalog
                  </div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl">Free Online Web Arcade</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    40+ curated browser HTML5 games across Racing, Action, Puzzle, Shooting, and Arcade.
                  </p>
                </div>
                <button
                  onClick={() => refreshLiveCatalog()}
                  disabled={webGamesLoading}
                  className="btn-tactile inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <RefreshCw className={`w-4 h-4 ${webGamesLoading ? 'animate-spin' : ''}`} />
                  {webGamesLoading ? 'Syncing...' : 'Sync Fresh Games'}
                </button>
              </div>
            )}

            {activeTab === 'two-player' && (
              <div
                className="mb-8 p-6 rounded-2xl border-[1.5px] flex flex-wrap items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-ink)',
                  boxShadow: 'var(--shadow-hard-sm)',
                }}
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--accent-2)' }}>
                    <Users className="w-4 h-4" /> Head-to-Head &amp; Couch Co-Op
                  </div>
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl">2-Player Arena &amp; Friend Invites</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    Generate a room code or shareable link to battle a friend — or play side-by-side on one keyboard.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setInviteInitialGame(null);
                    setInviteModalOpen(true);
                  }}
                  className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <UserPlus className="w-4 h-4" /> Invite Friend / Join Room
                </button>
              </div>
            )}

            {/* Editorial Horizontal Shelves on Discover (when no active search/filter) */}
            {activeTab === 'discover' && !hasActiveFilters && (
              <>
                {recentGames.length > 0 && (
                  <CuratedShelf
                    eyebrow="Resume Session"
                    title="Jump Back In"
                    games={recentGames}
                    onPlay={(g) => launchGame(g)}
                    onQuickPeek={setQuickPeekGame}
                    onOpenPlaylist={setPlaylistTargetGame}
                    actionLabel="Open Vault →"
                    onAction={() => setActiveTab('collections')}
                  />
                )}

                <CuratedShelf
                  eyebrow="Zero Ads • Instant Play"
                  title="Handcrafted Originals"
                  games={originalShelfGames}
                  onPlay={(g) => launchGame(g)}
                  onQuickPeek={setQuickPeekGame}
                  onOpenPlaylist={setPlaylistTargetGame}
                  actionLabel="View All Originals →"
                  onAction={() => setActiveTab('originals')}
                />
              </>
            )}

            {/* Catalog Toolbar + View/Density Switcher */}
            <section id="catalog-grid" className="mb-5 space-y-3 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                {/* Inline Search */}
                <div
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl border-[1.5px] w-full sm:w-80"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                >
                  <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter catalog by title, genre, tag..."
                    className="w-full bg-transparent outline-none text-xs font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </div>

                {/* Filters + View Switcher */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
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

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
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

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}>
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

                  {/* Layout Density Switcher (Gallery / Compact / List) */}
                  <div
                    className="inline-flex items-center p-0.5 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
                    title="Change catalog layout"
                  >
                    {([
                      ['gallery', <LayoutGrid key="g" className="w-3.5 h-3.5" />, 'Gallery View'],
                      ['compact', <Grid2x2 key="c" className="w-3.5 h-3.5" />, 'Compact Grid'],
                      ['list', <List key="l" className="w-3.5 h-3.5" />, 'Detailed List'],
                    ] as const).map(([id, icon, label]) => (
                      <button
                        key={id}
                        onClick={() => setDensity(id)}
                        title={label}
                        className="p-1.5 rounded-md transition cursor-pointer"
                        style={
                          density === id
                            ? { backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }
                            : { color: 'var(--text-muted)' }
                        }
                      >
                        {icon}
                      </button>
                    ))}
                  </div>

                  {activeTab === 'discover' && (
                    <button
                      onClick={() => refreshLiveCatalog()}
                      disabled={webGamesLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border font-semibold hover:border-[var(--border-ink)] cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                      title="Sync fresh free HTML5 games"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${webGamesLoading ? 'animate-spin' : ''}`} />
                      <span className="hidden xl:inline">Sync</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Crisp Genre Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border transition cursor-pointer"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--text-primary)',
                              color: 'var(--bg-surface)',
                              borderColor: 'var(--border-ink)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-secondary)',
                              borderColor: 'var(--border-subtle)',
                            }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section Title & Count */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display font-extrabold text-xl">
                  {selectedCategory === 'All' ? 'Full Game Index' : `${selectedCategory} Index`}
                </h2>
                <span
                  className="px-2 py-0.5 rounded-md text-xs font-mono-code font-bold border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--accent)',
                  }}
                >
                  {filteredGames.length}
                </span>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setDurationFilter('all');
                    setControlFilter('all');
                    setSearchQuery('');
                  }}
                  className="text-xs font-bold underline underline-offset-4 cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {/* Catalog Grid / List */}
            {filteredGames.length === 0 ? (
              <div
                className="py-16 rounded-2xl border-[1.5px] text-center"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
              >
                <Sparkles className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--accent)' }} />
                <div className="font-display font-bold text-lg">No games match these filters</div>
                <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-muted)' }}>
                  Try clearing a filter or launching the Roulette Spinner.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setDurationFilter('all');
                    setControlFilter('all');
                    setSearchQuery('');
                  }}
                  className="btn-tactile px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Show All {games.length} Games
                </button>
              </div>
            ) : (
              <div className={gridClass}>
                {filteredGames.map((g) => (
                  <GameCard
                    key={g.id}
                    game={g}
                    density={density}
                    onPlay={(gm) => launchGame(gm)}
                    onQuickPeek={setQuickPeekGame}
                    onOpenPlaylistForGame={setPlaylistTargetGame}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Editorial Footer with Back to Top */}
      <footer
        className="relative z-10 mt-16 border-t-[1.5px] py-8 px-4 sm:px-6"
        style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
      >
        <div
          className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="flex items-center gap-2.5">
            <svg width="24" height="24" viewBox="0 0 36 36" fill="none">
              <rect x="2" y="2" width="32" height="32" rx="8" fill="var(--accent)" stroke="var(--border-ink)" strokeWidth="2" />
              <path d="M13 11L25 18L13 25V11Z" fill="var(--accent-ink)" />
            </svg>
            <span className="font-display font-extrabold text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>
              NOVAPLAY
            </span>
            <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-muted)' }}>
              • 13 Ad-Free Originals • 41 Web Titles • 2P Room Invites
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Press <kbd className="px-1.5 py-0.5 rounded border" style={{ borderColor: 'var(--border-strong)' }}>⌘K</kbd> anytime
            </span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              title="Scroll back to top"
            >
              <ArrowUp className="w-3.5 h-3.5" /> Back to Top
            </button>
          </div>
        </div>
      </footer>

      {/* Modals, Drawers & Floating Widgets */}
      <QuickPeekDrawer
        game={quickPeekGame}
        onClose={() => setQuickPeekGame(null)}
        onPlay={(g) => launchGame(g)}
        onInvite={(g) => {
          setInviteInitialGame(g);
          setInviteModalOpen(true);
        }}
        onPlaylist={(g) => setPlaylistTargetGame(g)}
      />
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
