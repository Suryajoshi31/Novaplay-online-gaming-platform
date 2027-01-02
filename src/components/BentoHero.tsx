import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Dices,
  Flame,
  Heart,
  Play,
  Star,
  UserPlus,
  Users,
  Zap,
  Brain,
} from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface BentoHeroProps {
  featuredGames: GameItem[];
  onPlay: (game: GameItem) => void;
  onQuickMood: (preset: '1-min' | '2-player' | 'brain' | 'action') => void;
  onOpenSurprise: () => void;
  onOpenInvite: () => void;
}

export const BentoHero: React.FC<BentoHeroProps> = ({
  featuredGames,
  onPlay,
  onQuickMood,
  onOpenSurprise,
  onOpenInvite,
}) => {
  const { currentUser, toggleFavorite, dailyChallenge } = useArcade();
  const [activeIdx, setActiveIdx] = useState(0);

  const spotlight = featuredGames[activeIdx] || featuredGames[0];
  if (!spotlight) return null;

  const isFav = currentUser.favorites.includes(spotlight.id);
  const dcRatio = Math.min(1, dailyChallenge.state.bestToday / Math.max(1, dailyChallenge.targetScore));
  const filledTicks = Math.round(dcRatio * 10);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-10">
      {/* Left 8 Cols: Editorial Hardware Showcase + 3-Cartridge Switcher */}
      <div
        className="lg:col-span-8 rounded-2xl overflow-hidden flex flex-col border-[1.5px]"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-ink)',
          boxShadow: 'var(--shadow-hard)',
        }}
      >
        {/* Visual Screen Frame */}
        <div className="relative flex-1 min-h-[290px] sm:min-h-[320px] flex flex-col justify-between p-6 sm:p-8 overflow-hidden bg-[#141311]">
          <img
            src={spotlight.thumb}
            alt={spotlight.title}
            className="absolute inset-0 w-full h-full object-cover opacity-50 transition-all duration-500 scale-[1.01]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, rgba(16,15,13,0.94) 0%, rgba(16,15,13,0.72) 55%, rgba(16,15,13,0.28) 100%)',
            }}
          />

          {/* Top Editorial Metadata Strip */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-mono-code uppercase tracking-wider text-white/80">
              <span className="px-2.5 py-1 rounded-md bg-white/12 backdrop-blur-sm border border-white/15 font-semibold text-white">
                {spotlight.category}
              </span>
              <span className="px-2 py-1 rounded-md bg-black/45 text-amber-300 inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-300" /> {spotlight.rating}
              </span>
              {spotlight.isOriginal && (
                <span className="hidden sm:inline px-2 py-1 rounded-md bg-[#e8491d] text-white font-bold">
                  AD-FREE ORIGINAL
                </span>
              )}
            </div>

            <button
              onClick={() => toggleFavorite(spotlight.id)}
              className="w-9 h-9 rounded-lg bg-black/45 hover:bg-black/75 border border-white/20 flex items-center justify-center text-white transition cursor-pointer"
              title={isFav ? 'Remove bookmark' : 'Bookmark game'}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-[#ff541f] text-[#ff541f]' : ''}`} />
            </button>
          </div>

          {/* Headline & Physical Keycap CTAs */}
          <div className="relative z-10 mt-8 max-w-xl">
            <h1 className="font-display font-extrabold text-3xl sm:text-[42px] text-white leading-[1.04] mb-2.5">
              {spotlight.title}
            </h1>
            <p className="text-sm text-white/75 leading-relaxed line-clamp-2 mb-6">
              {spotlight.tagline || spotlight.description}
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onPlay(spotlight)}
                className="btn-tactile inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)', borderColor: '#000' }}
              >
                <Play className="w-4 h-4 fill-current" /> Play Now
              </button>
              <button
                onClick={onOpenInvite}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-white/12 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition cursor-pointer"
              >
                <UserPlus className="w-4 h-4" /> Invite Friend (2P)
              </button>
              <button
                onClick={onOpenSurprise}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-black/40 hover:bg-black/60 text-white/90 border border-white/15 transition cursor-pointer"
              >
                <Dices className="w-4 h-4" /> Random
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Cartridge Selector Strip (Handcrafted hardware feel) */}
        <div
          className="grid grid-cols-3 divide-x border-t-[1.5px]"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-ink)',
          }}
        >
          {featuredGames.slice(0, 3).map((g, i) => {
            const active = i === activeIdx;
            return (
              <button
                key={g.id}
                onClick={() => setActiveIdx(i)}
                className="flex items-center gap-2.5 px-3.5 py-3 text-left transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span
                  className="font-mono-code text-[11px] font-bold px-1.5 py-0.5 rounded shrink-0"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-recessed)',
                    color: active ? 'var(--accent-ink)' : 'var(--text-muted)',
                  }}
                >
                  0{i + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                    {g.title}
                  </div>
                  <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {g.category}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 4 Cols: Tactile Arcade Desk Panel */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        {/* Daily Target Instrument */}
        <div
          className="rounded-2xl p-5 border-[1.5px] flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <div className="text-[11px] font-mono-code uppercase tracking-wider font-semibold flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
                <span>Daily Target</span>
                {dailyChallenge.state.completed && (
                  <span className="inline-flex items-center gap-0.5" style={{ color: 'var(--accent-3)' }}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Cleared
                  </span>
                )}
              </div>
              <h2 className="font-display font-bold text-lg leading-snug mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {dailyChallenge.label}
              </h2>
            </div>

            {!currentUser.isGuest && (
              <span
                className="px-2 py-1 rounded-md text-[11px] font-mono-code font-bold inline-flex items-center gap-1 shrink-0"
                style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-warm)' }}
              >
                <Flame className="w-3 h-3" /> +250 XP
              </span>
            )}
          </div>

          {/* 10 Physical Segmented LED Progress Ticks */}
          <div className="mb-4">
            <div className="flex justify-between text-[11px] font-mono-code mb-2" style={{ color: 'var(--text-secondary)' }}>
              <span>TODAY {dailyChallenge.state.bestToday}</span>
              <span>GOAL {dailyChallenge.targetScore}</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, idx) => {
                const lit = idx < filledTicks;
                return (
                  <div
                    key={idx}
                    className="h-2.5 rounded-[3px] border transition-colors"
                    style={{
                      backgroundColor: lit
                        ? dailyChallenge.state.completed
                          ? 'var(--accent-3)'
                          : 'var(--accent)'
                        : 'var(--bg-recessed)',
                      borderColor: lit ? 'var(--border-ink)' : 'var(--border-subtle)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <button
            onClick={() => onPlay(dailyChallenge.game)}
            className="btn-tactile w-full py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
          >
            Attempt Challenge <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Switchboard — 4 Tactile Mode Pads */}
        <div
          className="rounded-2xl p-5 border-[1.5px] flex-1 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="font-display font-bold text-base">Quick Switchboard</div>
            <span className="font-mono-code text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
              4 Modes
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: '1-min' as const, title: '1-Min Break', sub: 'Quick reflex', icon: <Clock className="w-4 h-4" />, tint: 'var(--accent)' },
              { id: '2-player' as const, title: '2P Couch', sub: 'With a friend', icon: <Users className="w-4 h-4" />, tint: 'var(--accent-2)' },
              { id: 'brain' as const, title: 'Puzzle Mind', sub: 'Pure logic', icon: <Brain className="w-4 h-4" />, tint: 'var(--accent-3)' },
              { id: 'action' as const, title: 'Fast Action', sub: 'High tempo', icon: <Zap className="w-4 h-4" />, tint: 'var(--accent-warm)' },
            ].map((pad) => (
              <button
                key={pad.id}
                onClick={() => onQuickMood(pad.id)}
                className="group flex flex-col items-start gap-1.5 p-3 rounded-xl border-[1.5px] text-left transition hover:-translate-y-0.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span style={{ color: pad.tint }}>{pad.icon}</span>
                <div>
                  <div className="text-xs font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                    {pad.title}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {pad.sub}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
