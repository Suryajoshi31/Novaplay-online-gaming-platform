import React from 'react';
import {
  CheckCircle2,
  Clock,
  Dices,
  Flame,
  Heart,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { GameItem } from '../types/game';
import { useArcade } from '../context/ArcadeContext';

interface BentoHeroProps {
  spotlight: GameItem;
  onPlay: (game: GameItem) => void;
  onQuickMood: (preset: '1-min' | '2-player' | 'brain' | 'action') => void;
  onOpenSurprise: () => void;
  onOpenInvite: () => void;
}

export const BentoHero: React.FC<BentoHeroProps> = ({
  spotlight,
  onPlay,
  onQuickMood,
  onOpenSurprise,
  onOpenInvite,
}) => {
  const { currentUser, toggleFavorite, dailyChallenge } = useArcade();
  const isFav = currentUser.favorites.includes(spotlight.id);
  const dcProgress = Math.min(
    100,
    Math.round((dailyChallenge.state.bestToday / Math.max(1, dailyChallenge.targetScore)) * 100)
  );

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
      {/* Main Spotlight Card (7 cols) */}
      <div
        className="lg:col-span-7 relative rounded-3xl overflow-hidden border group min-h-[340px] flex flex-col justify-between p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Background artwork with rich gradient scrim */}
        <img
          src={spotlight.thumb}
          alt={spotlight.title}
          className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(9,11,15,0.95) 0%, rgba(9,11,15,0.78) 52%, rgba(9,11,15,0.35) 100%)',
          }}
        />

        {/* Top Badges */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Sparkles className="w-3.5 h-3.5" /> Featured Spotlight
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-white backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c6ff3d]" /> 100% Free • No Login
            </span>
          </div>

          <button
            onClick={() => toggleFavorite(spotlight.id)}
            className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 border border-white/15 flex items-center justify-center text-white transition cursor-pointer"
            title={isFav ? 'Remove from favorites' : 'Bookmark game'}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-[#ff5d3a] text-[#ff5d3a]' : ''}`} />
          </button>
        </div>

        {/* Bottom Content */}
        <div className="relative z-10 mt-10 max-w-xl">
          <div className="flex items-center gap-3 text-xs font-mono-code text-white/70 mb-2">
            <span className="uppercase">{spotlight.category}</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-amber-300">
              <Star className="w-3.5 h-3.5 fill-amber-300" /> {spotlight.rating}
            </span>
            <span>•</span>
            <span>{Math.round(spotlight.plays / 1000)}K plays</span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight mb-2">
            {spotlight.title}
          </h1>
          <p className="text-sm text-white/75 line-clamp-2 mb-5">
            {spotlight.tagline || spotlight.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onPlay(spotlight)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm shadow-lg hover:scale-[1.03] active:scale-[0.98] transition cursor-pointer animate-pulse-ring"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Play className="w-4 h-4 fill-current" /> Play Instantly
            </button>
            <button
              onClick={onOpenSurprise}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold bg-white/10 hover:bg-white/18 text-white backdrop-blur-md border border-white/15 transition cursor-pointer"
            >
              <Dices className="w-4 h-4 text-[#2ce8f5]" /> Surprise Me
            </button>
            <button
              onClick={onOpenInvite}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold bg-white/10 hover:bg-white/18 text-white backdrop-blur-md border border-white/15 transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#ffb020]" /> Invite Friend (2P)
            </button>
          </div>
        </div>
      </div>

      {/* Right Bento Stack (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Daily Challenge Card */}
        <div
          className="rounded-3xl p-5 border flex flex-col justify-between relative overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider mb-1" style={{ color: 'var(--accent-2)' }}>
                <Trophy className="w-3.5 h-3.5" /> Daily Challenge
                {dailyChallenge.state.completed && (
                  <span className="inline-flex items-center gap-1 text-[#c6ff3d] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> CLEARED
                  </span>
                )}
              </div>
              <h2 className="font-display font-bold text-lg leading-snug" style={{ color: 'var(--text-primary)' }}>
                {dailyChallenge.label}
              </h2>
            </div>
            <div
              className="px-2.5 py-1 rounded-xl text-xs font-mono-code font-bold shrink-0 flex items-center gap-1"
              style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent)' }}
            >
              {currentUser.isGuest ? (
                <span>Daily Goal</span>
              ) : (
                <>
                  <Flame className="w-3.5 h-3.5 text-amber-500" /> +250 XP
                </>
              )}
            </div>
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-xs font-mono-code mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              <span>Today&apos;s Best: {dailyChallenge.state.bestToday}</span>
              <span>Target: {dailyChallenge.targetScore}</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${dcProgress}%`,
                  backgroundColor: dailyChallenge.state.completed ? '#c6ff3d' : 'var(--accent-2)',
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {currentUser.isGuest ? 'Play freely — login to earn XP & levels' : 'Beat target score to level up'}
            </span>
            <button
              onClick={() => onPlay(dailyChallenge.game)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Attempt Now
            </button>
          </div>
        </div>

        {/* Mood & Time Quick-Finder Bento */}
        <div
          className="rounded-3xl p-5 border flex-1 flex flex-col justify-between"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-xs font-mono-code uppercase tracking-wider" style={{ color: 'var(--accent-3)' }}>
                Smart Vibe Finder
              </div>
              <div className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                Pick by Time or Playstyle
              </div>
            </div>
            <span className="text-[11px] font-mono-code px-2 py-0.5 rounded-md" style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
              EXTRA
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => onQuickMood('1-min')}
              className="flex items-center gap-2.5 p-3 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <Clock className="w-5 h-5 shrink-0" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>1-Min Break</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Instant bursts</div>
              </div>
            </button>

            <button
              onClick={() => onQuickMood('2-player')}
              className="flex items-center gap-2.5 p-3 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <Users className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-2)' }} />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>2-Player Couch</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Same keyboard</div>
              </div>
            </button>

            <button
              onClick={() => onQuickMood('brain')}
              className="flex items-center gap-2.5 p-3 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <Sparkles className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-3)' }} />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>Brain Focus</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Logic &amp; puzzles</div>
              </div>
            </button>

            <button
              onClick={() => onQuickMood('action')}
              className="flex items-center gap-2.5 p-3 rounded-2xl border text-left transition hover:scale-[1.02] cursor-pointer"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <Zap className="w-5 h-5 shrink-0 text-amber-400" />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>Adrenaline</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Action &amp; racing</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
