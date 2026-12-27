import React from 'react';
import {
  Dices,
  Flame,
  Gamepad2,
  Headphones,
  LogIn,
  Palette,
  Search,
  Sparkles,
  UserCircle2,
  Users,
  Bookmark,
  Globe,
  Zap,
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

const THEMES: { id: ThemeId; label: string; dot: string }[] = [
  { id: 'daylight', label: 'Daylight Paper', dot: '#ff4d2a' },
  { id: 'obsidian', label: 'Obsidian Lime', dot: '#c6ff3d' },
  { id: 'synthwave', label: 'Synthwave Amber', dot: '#ffb020' },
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

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === prefs.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.id);
  };

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'discover', label: 'Discover', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'originals', label: 'Originals', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'web', label: 'Web Arcade', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'two-player', label: '2-Player', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'collections', label: 'Vault', icon: <Bookmark className="w-3.5 h-3.5" /> },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-xl transition-colors"
      style={{
        backgroundColor: 'var(--bg-glass)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => {
            onSelectTab('discover');
            onGoHome();
          }}
          className="flex items-center gap-2.5 group cursor-pointer shrink-0"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-black transition-transform group-hover:rotate-6 shadow-md"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Gamepad2 className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            NOVAPLAY
          </span>
        </button>

        {/* Center Navigation Pills */}
        <nav
          className="hidden lg:flex items-center gap-1 p-1 rounded-full border"
          style={{
            backgroundColor: 'var(--bg-surface)',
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
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer"
                style={
                  active
                    ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                    : { color: 'var(--text-secondary)' }
                }
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Command Actions */}
        <div className="flex items-center gap-2">
          {/* Quick Command Search */}
          <button
            onClick={onOpenCommand}
            className="flex items-center gap-2 px-3 py-2 rounded-xl border text-xs transition hover:brightness-110 cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
            title="Search games & commands (Ctrl+K)"
          >
            <Search className="w-4 h-4" />
            <span className="hidden md:inline">Jump to game...</span>
            <kbd
              className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono-code"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}
            >
              Ctrl K
            </kbd>
          </button>

          {/* Surprise Me Spinner */}
          <button
            onClick={onOpenSurprise}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition hover:scale-[1.03] cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
            title="Spin a random free game"
          >
            <Dices className="w-4 h-4" style={{ color: 'var(--accent-2)' }} />
            <span className="hidden sm:inline">Spin</span>
          </button>

          {/* Built-in Arcade Radio */}
          <button
            onClick={onToggleRadioPopover}
            className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: radioMode !== 'off' ? 'var(--accent)' : 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: radioMode !== 'off' ? 'var(--accent-ink)' : 'var(--text-secondary)',
            }}
            title="Built-in Synthwave / Lo-Fi Arcade Radio"
          >
            <Headphones className="w-4 h-4" />
            {radioMode !== 'off' && <span className="hidden xl:inline uppercase font-mono-code text-[10px]">{radioMode}</span>}
          </button>

          {/* Theme Switcher */}
          <button
            onClick={cycleTheme}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs transition cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
            title={`Theme: ${THEMES.find((t) => t.id === prefs.theme)?.label} (click to switch)`}
          >
            <Palette className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </button>

          {/* Guest / Account + Login Button */}
          {currentUser.isGuest ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={onOpenAuth}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition hover:brightness-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
                title="Playing as Guest — No login required!"
              >
                <span className="text-sm">{currentUser.avatar}</span>
                <span>Guest</span>
              </button>
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
                title="Optional Login to unlock gameplay Levels, XP & Reactions"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border transition hover:brightness-95 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-strong)',
              }}
              title="Player Profile & Gameplay Levels"
            >
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-base" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                {currentUser.avatar}
              </span>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                  <span className="max-w-[96px] truncate">{currentUser.username}</span>
                </div>
                <div className="text-[10px] font-mono-code flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                  <span>LVL {level}</span>
                  {currentUser.streakDays > 0 && (
                    <span className="flex items-center gap-0.5 text-amber-500 font-semibold">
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
      <div className="flex lg:hidden items-center gap-1.5 px-4 pb-2.5 overflow-x-auto">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                onGoHome();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer"
              style={
                active
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)' }
              }
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
