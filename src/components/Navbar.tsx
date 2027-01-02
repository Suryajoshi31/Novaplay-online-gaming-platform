import React from 'react';
import {
  Dices,
  Flame,
  Headphones,
  LogIn,
  Search,
  UserCircle2,
} from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { ThemeId } from '../types/game';

export type NavTab = 'discover' | 'originals' | 'web' | 'two-player' | 'collections';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenCommand: () => void;
  onOpenSurprise: () => void;
  onOpenAuth: () => void;
  onOpenLogin: () => void;
  onToggleRadioPopover: () => void;
  onGoHome: () => void;
}

const THEMES: { id: ThemeId; label: string; bg: string; accent: string }[] = [
  { id: 'daylight', label: 'Studio Cream', bg: '#efece4', accent: '#e8491d' },
  { id: 'obsidian', label: 'Graphite Studio', bg: '#1b1d21', accent: '#ff541f' },
  { id: 'synthwave', label: 'Matcha Paper', bg: '#e7ede5', accent: '#1d6f4a' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCommand,
  onOpenSurprise,
  onOpenAuth,
  onOpenLogin,
  onToggleRadioPopover,
  onGoHome,
}) => {
  const { currentUser, prefs, setTheme, radioMode } = useArcade();
  const level = Math.floor(currentUser.xp / 100);

  const navItems: { id: NavTab; label: string }[] = [
    { id: 'discover', label: 'Discover' },
    { id: 'originals', label: 'Originals' },
    { id: 'web', label: 'Web Arcade' },
    { id: 'two-player', label: '2-Player' },
    { id: 'collections', label: 'Vault' },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'var(--bg-glass)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
        {/* Bespoke Brand Wordmark — NOVAPLAY only */}
        <button
          onClick={() => {
            onSelectTab('discover');
            onGoHome();
          }}
          className="flex items-center gap-2.5 group cursor-pointer shrink-0"
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            className="shrink-0 transition-transform duration-200 group-hover:-rotate-3"
          >
            <rect
              x="2"
              y="2"
              width="32"
              height="32"
              rx="8"
              fill="var(--accent)"
              stroke="var(--border-ink)"
              strokeWidth="2"
            />
            <path d="M13 11L25 18L13 25V11Z" fill="var(--accent-ink)" />
            <circle cx="27" cy="9" r="2.2" fill="var(--accent-ink)" />
          </svg>
          <span
            className="font-display font-extrabold text-[21px] tracking-tight leading-none"
            style={{ color: 'var(--text-primary)' }}
          >
            NOVAPLAY
          </span>
        </button>

        {/* Recessed Hardware Segmented Nav */}
        <nav
          className="hidden lg:flex items-center p-1 rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onGoHome();
                }}
                className="px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
                        border: '1px solid var(--border-subtle)',
                      }
                    : { color: 'var(--text-secondary)', border: '1px solid transparent' }
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Search Keycap */}
          <button
            onClick={onOpenCommand}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition hover:border-[var(--border-ink)] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
            title="Quick Jump & Commands (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Search</span>
            <kbd
              className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono-code font-semibold border"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              ⌘K
            </kbd>
          </button>

          {/* Roulette Spin */}
          <button
            onClick={onOpenSurprise}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition hover:border-[var(--border-ink)] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
            title="Random Game Roulette"
          >
            <Dices className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span className="hidden sm:inline">Spin</span>
          </button>

          {/* Radio with Live Equalizer Bars */}
          <button
            onClick={onToggleRadioPopover}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: radioMode !== 'off' ? 'var(--text-primary)' : 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: radioMode !== 'off' ? 'var(--bg-surface)' : 'var(--text-secondary)',
            }}
            title="Built-in Arcade Radio"
          >
            {radioMode !== 'off' ? (
              <span className="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center">
                <span className="w-[2.5px] rounded-full eq-bar-1" style={{ backgroundColor: 'var(--accent)' }} />
                <span className="w-[2.5px] rounded-full eq-bar-2" style={{ backgroundColor: 'var(--accent)' }} />
                <span className="w-[2.5px] rounded-full eq-bar-3" style={{ backgroundColor: 'var(--accent)' }} />
              </span>
            ) : (
              <Headphones className="w-4 h-4" />
            )}
            {radioMode !== 'off' && (
              <span className="hidden xl:inline font-mono-code text-[10px] uppercase">{radioMode}</span>
            )}
          </button>

          {/* Swatch Palette Selector */}
          <div
            className="hidden sm:flex items-center gap-1 p-1 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-recessed)',
              borderColor: 'var(--border-subtle)',
            }}
            title="Switch Studio Color Palette"
          >
            {THEMES.map((t) => {
              const active = prefs.theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  title={t.label}
                  className="w-5 h-5 rounded-md flex items-center justify-center transition cursor-pointer"
                  style={{
                    backgroundColor: t.bg,
                    border: active ? '2px solid var(--border-ink)' : '1px solid var(--border-strong)',
                    transform: active ? 'scale(1.08)' : 'scale(0.94)',
                  }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.accent }} />
                </button>
              );
            })}
          </div>

          {/* Guest + Dedicated Tactile Login Button / Logged-in Profile */}
          {currentUser.isGuest ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenAuth}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition hover:border-[var(--border-ink)] cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
                title="Guest Session"
              >
                <span>Guest</span>
              </button>
              <button
                onClick={onOpenLogin}
                className="btn-tactile flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn-tactile flex items-center gap-2 pl-2 pr-3 py-1 rounded-lg cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)' }}
              title="Player Profile & Gameplay Levels"
            >
              <span
                className="w-6 h-6 rounded-md flex items-center justify-center text-sm"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                {currentUser.avatar}
              </span>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-bold max-w-[92px] truncate" style={{ color: 'var(--text-primary)' }}>
                  {currentUser.username}
                </div>
                <div className="text-[10px] font-mono-code flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <span>LVL {level}</span>
                  {currentUser.streakDays > 0 && (
                    <span className="inline-flex items-center gap-0.5 font-semibold" style={{ color: 'var(--accent-warm)' }}>
                      <Flame className="w-3 h-3" /> {currentUser.streakDays}d
                    </span>
                  )}
                </div>
              </div>
              <UserCircle2 className="w-4 h-4 sm:hidden" style={{ color: 'var(--text-secondary)' }} />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex lg:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto no-scrollbar">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onGoHome();
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border cursor-pointer"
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
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
