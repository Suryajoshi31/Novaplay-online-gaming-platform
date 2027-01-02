import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Flame,
  LogIn,
  LogOut,
  ShieldCheck,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { ACHIEVEMENTS } from '../data/achievements';

interface AuthProfileModalProps {
  open: boolean;
  initialTab?: 'overview' | 'auth' | 'achievements' | 'backup';
  onClose: () => void;
}

const AVATARS = ['🕹️', '⚡', '🚀', '🦊', '👾', '🐉', '🔥', '🎧', '🧠', '🏆', '🐱', '🤖'];

export const AuthProfileModal: React.FC<AuthProfileModalProps> = ({ open, initialTab = 'overview', onClose }) => {
  const {
    currentUser,
    accounts,
    upgradeGuestToAccount,
    createAccount,
    signInAccount,
    switchAccount,
    signOutToGuest,
    exportSaveData,
    importSaveData,
  } = useArcade();

  const [tab, setTab] = useState<'overview' | 'auth' | 'achievements' | 'backup'>(initialTab);
  const [authMode, setAuthMode] = useState<'upgrade' | 'signup' | 'signin'>(
    currentUser.isGuest ? 'signin' : 'signin'
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(currentUser.avatar || '🚀');
  const [error, setError] = useState('');
  const [importText, setImportText] = useState('');

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError('');
      if (initialTab === 'auth' && currentUser.isGuest) {
        setAuthMode(accounts.some((a) => !a.isGuest) ? 'signin' : 'upgrade');
      }
    }
  }, [open, initialTab, currentUser.isGuest, accounts]);

  if (!open) return null;

  const level = Math.floor(currentUser.xp / 100);
  const xpInLevel = currentUser.xp % 100;
  const totalSeconds = currentUser.recentlyPlayed.reduce((s, r) => s + r.secondsPlayed, 0);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let res: { ok: boolean; error?: string };
    if (authMode === 'upgrade') {
      res = upgradeGuestToAccount(username, avatar, password || undefined);
    } else if (authMode === 'signup') {
      res = createAccount(username, avatar, password || undefined);
    } else {
      res = signInAccount(username, password || undefined);
    }
    if (!res.ok) {
      setError(res.error || 'Something went wrong.');
    } else {
      setUsername('');
      setPassword('');
      setTab('overview');
    }
  };

  const handleDownloadBackup = () => {
    const data = exportSaveData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `novaplay-save-${currentUser.username.replace(/\W+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border-[1.5px] overflow-hidden max-h-[88vh] flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-ink)', boxShadow: 'var(--shadow-hard)' }}
      >
        {/* Header */}
        <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              {currentUser.avatar}
            </div>
            <div>
              <div className="font-display font-bold text-lg flex items-center gap-2">
                {currentUser.username}
                {currentUser.isGuest ? (
                  <span
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded-full font-bold"
                    style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent-3)' }}
                  >
                    GUEST MODE • NO LOGIN NEEDED
                  </span>
                ) : (
                  <span
                    className="text-[10px] font-mono-code px-2 py-0.5 rounded-full font-bold"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    PLAYER ACCOUNT
                  </span>
                )}
              </div>
              {currentUser.isGuest ? (
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Play freely with zero login • Login to track Levels &amp; Reactions
                </div>
              ) : (
                <div className="text-xs font-mono-code flex items-center gap-3" style={{ color: 'var(--text-muted)' }}>
                  <span>LVL {level} ({currentUser.xp} XP)</span>
                  {currentUser.streakDays > 0 && (
                    <span className="flex items-center gap-1 text-amber-500 font-semibold">
                      <Flame className="w-3.5 h-3.5" /> {currentUser.streakDays} Day Streak
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex flex-wrap gap-1.5 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
          {([
            ['overview', currentUser.isGuest ? 'Guest Info' : 'Profile Stats'],
            ['auth', currentUser.isGuest ? 'Login / Create Account' : 'Switch Account'],
            ...(!currentUser.isGuest
              ? ([['achievements', `Achievements (${currentUser.achievements.length}/${ACHIEVEMENTS.length})`]] as const)
              : []),
            ['backup', 'Backup / Restore'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition"
              style={
                tab === id
                  ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                  : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
              }
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {tab === 'overview' && (
            <>
              <div className="p-4 rounded-2xl border flex items-start gap-3" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                <div className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {currentUser.isGuest ? (
                    <>
                      <strong style={{ color: 'var(--text-primary)' }}>Login is 100% optional.</strong> You can play every game immediately as a Guest with zero levels or tracking. Log in anytime if you want gameplay Levels, XP progression, Achievements, Leaderboards, and Reactions.
                    </>
                  ) : (
                    <>
                      <strong style={{ color: 'var(--text-primary)' }}>Logged-in Player Account.</strong> Your Level, XP, Achievements, Leaderboard scores, and Game Reactions grow strictly from your real gameplay.
                    </>
                  )}
                </div>
              </div>

              {/* XP Bar (Logged-in users only) */}
              {!currentUser.isGuest && (
                <div>
                  <div className="flex justify-between text-xs font-mono-code mb-1.5">
                    <span>Level {level} Progress</span>
                    <span>{xpInLevel} / 100 XP to Level {level + 1}</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${xpInLevel}%`, backgroundColor: 'var(--accent)' }} />
                  </div>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Games Played', val: currentUser.recentlyPlayed.length },
                  { label: 'Favorites', val: currentUser.favorites.length },
                  { label: 'High Scores', val: Object.keys(currentUser.highScores).length },
                  { label: 'Minutes Played', val: Math.max(1, Math.round(totalSeconds / 60)) },
                ].map((st) => (
                  <div
                    key={st.label}
                    className="p-3.5 rounded-2xl border text-center"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="font-display font-bold text-2xl" style={{ color: 'var(--accent)' }}>
                      {st.val}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {st.label}
                    </div>
                  </div>
                ))}
              </div>

              {currentUser.isGuest ? (
                <button
                  onClick={() => {
                    setAuthMode('upgrade');
                    setTab('auth');
                  }}
                  className="w-full py-3 rounded-2xl font-bold text-sm cursor-pointer transition hover:brightness-110"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  Optional: Claim a Custom Username &amp; Keep All Guest Progress
                </button>
              ) : (
                <button
                  onClick={signOutToGuest}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                >
                  <LogOut className="w-3.5 h-3.5" /> Return to Guest Mode
                </button>
              )}
            </>
          )}

          {tab === 'auth' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {currentUser.isGuest && (
                  <button
                    onClick={() => setAuthMode('upgrade')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                    style={
                      authMode === 'upgrade'
                        ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                        : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                    }
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Upgrade Guest
                  </button>
                )}
                <button
                  onClick={() => setAuthMode('signup')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={
                    authMode === 'signup'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                  }
                >
                  <UserPlus className="w-3.5 h-3.5" /> New Profile
                </button>
                <button
                  onClick={() => setAuthMode('signin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={
                    authMode === 'signin'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }
                  }
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign In
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Player Username</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. CyberAce"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Password / PIN (Optional)</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank for instant 1-click switch"
                    className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {authMode !== 'signin' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Pick Avatar</label>
                    <div className="flex flex-wrap gap-2">
                      {AVATARS.map((em) => (
                        <button
                          type="button"
                          key={em}
                          onClick={() => setAvatar(em)}
                          className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border cursor-pointer transition ${
                            avatar === em ? 'scale-110' : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: avatar === em ? 'var(--accent)' : 'var(--border-subtle)',
                          }}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {error && <div className="text-xs text-rose-400 font-semibold">{error}</div>}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-sm cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  {authMode === 'upgrade'
                    ? 'Upgrade My Guest Session'
                    : authMode === 'signup'
                      ? 'Create Optional Profile'
                      : 'Sign In to Profile'}
                </button>
              </form>

              {accounts.length > 1 && (
                <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Quick Switch Profiles on This Browser
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {accounts.map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => switchAccount(acc.id)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: acc.id === currentUser.id ? 'var(--accent)' : 'var(--bg-elevated)',
                          color: acc.id === currentUser.id ? 'var(--accent-ink)' : 'var(--text-primary)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <span>{acc.avatar}</span>
                        <span>{acc.username}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'achievements' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((a) => {
                const unlocked = currentUser.achievements.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className={`p-3.5 rounded-2xl border flex items-start gap-3 ${unlocked ? '' : 'opacity-50'}`}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: unlocked ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    <span className="text-2xl">{a.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold flex items-center gap-1.5">
                        <span>{a.title}</span>
                        {unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-[#c6ff3d]" />}
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                        {a.description}
                      </p>
                      <div className="text-[10px] font-mono-code mt-1 flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                        <Award className="w-3 h-3" /> +{a.xp} XP
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'backup' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Because NOVAPLAY requires no server login, you own your data 100%. Export your entire profile (XP, high scores, favorites, playlists, achievements) as a portable JSON file anytime and restore it on any computer!
              </p>
              <button
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Download className="w-4 h-4" /> Download Save Backup (.json)
              </button>

              <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <label className="block text-xs font-semibold">Restore from Backup JSON</label>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste exported JSON save data here..."
                  className="w-full p-3 rounded-xl border text-xs font-mono-code outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
                {error && <div className="text-xs text-rose-400">{error}</div>}
                <button
                  onClick={() => {
                    const r = importSaveData(importText);
                    if (!r.ok) setError(r.error || 'Import failed');
                    else {
                      setImportText('');
                      setError('');
                      setTab('overview');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
                >
                  <Upload className="w-4 h-4" /> Restore Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
