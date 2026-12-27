import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import freeGamesRaw from '../data/freeGamesCatalog.json';
import { ORIGINAL_GAMES } from '../data/originals';
import { ACHIEVEMENTS } from '../data/achievements';
import {
  DailyChallengeState,
  GameComment,
  GameItem,
  Playlist,
  RadioMode,
  ThemeId,
  ToastNotice,
  UserAccount,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const STORAGE_ACCOUNTS_KEY = 'novaplay_accounts_v2';
const STORAGE_ACTIVE_ID_KEY = 'novaplay_active_account_v2';
const STORAGE_COMMENTS_KEY = 'novaplay_comments_v2';
const STORAGE_PREFS_KEY = 'novaplay_prefs_v2';

interface PrefsState {
  theme: ThemeId;
  crtOverlay: boolean;
  muted: boolean;
  showFps: boolean;
  sfxVolume: number;
  radioVolume: number;
}

const DEFAULT_PREFS: PrefsState = {
  theme: 'daylight',
  crtOverlay: false,
  muted: false,
  showFps: false,
  sfxVolume: 0.45,
  radioVolume: 0.25,
};

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getDailyChallengeGame(): { game: GameItem; targetScore: number; label: string; dateKey: string } {
  const key = todayKey();
  let sum = 0;
  for (let i = 0; i < key.length; i++) sum += key.charCodeAt(i) * (i + 1);
  const eligible = ORIGINAL_GAMES.filter((g) => (g.dailyTarget || 0) > 0);
  const picked = eligible[sum % eligible.length] || ORIGINAL_GAMES[0];
  return {
    game: picked,
    targetScore: picked.dailyTarget || 300,
    label: picked.dailyLabel || `Score ${picked.dailyTarget || 300}+ in ${picked.title}`,
    dateKey: key,
  };
}

function makeGuestAccount(): UserAccount {
  const num = Math.floor(1000 + Math.random() * 9000);
  const key = todayKey();
  const daily = getDailyChallengeGame();
  return {
    id: `guest-${Date.now()}`,
    username: `Guest #${num}`,
    avatar: '🕹️',
    isGuest: true,
    createdAt: new Date().toISOString(),
    xp: 0,
    streakDays: 0,
    lastActiveDate: key,
    favorites: [],
    recentlyPlayed: [],
    highScores: {},
    achievements: [],
    playlists: [],
    ratings: {},
    reactions: {},
    dailyChallenge: {
      dateKey: daily.dateKey,
      gameId: daily.game.id,
      targetScore: daily.targetScore,
      bestToday: 0,
      completed: false,
    },
  };
}

function hashSimple(pass: string): string {
  let h = 2166136261;
  for (let i = 0; i < pass.length; i++) {
    h ^= pass.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `np_${(h >>> 0).toString(16)}`;
}

const SEED_COMMENTS: GameComment[] = [];

interface ArcadeContextValue {
  games: GameItem[];
  webGamesLoading: boolean;
  refreshLiveCatalog: () => Promise<number>;
  accounts: UserAccount[];
  currentUser: UserAccount;
  prefs: PrefsState;
  radioMode: RadioMode;
  toasts: ToastNotice[];
  dailyChallenge: { game: GameItem; targetScore: number; label: string; dateKey: string; state: DailyChallengeState };
  // Actions
  setTheme: (theme: ThemeId) => void;
  toggleCrt: () => void;
  toggleMute: () => void;
  toggleFps: () => void;
  setSfxVolume: (v: number) => void;
  setRadioVolume: (v: number) => void;
  setRadioMode: (m: RadioMode) => void;
  pushToast: (t: Omit<ToastNotice, 'id'>) => void;
  recordGameLaunch: (game: GameItem, viaRoulette?: boolean) => void;
  recordPlaySeconds: (gameId: string, seconds: number) => void;
  reportScore: (gameId: string, score: number, won?: boolean) => void;
  unlockAchievement: (achievementId: string) => void;
  toggleFavorite: (gameId: string) => void;
  createPlaylist: (name: string, emoji: string) => void;
  deletePlaylist: (id: string) => void;
  toggleGameInPlaylist: (playlistId: string, gameId: string) => void;
  rateGame: (gameId: string, stars: number) => void;
  reactToGame: (gameId: string, emoji: string) => void;
  comments: GameComment[];
  addComment: (gameId: string, text: string, rating: number) => void;
  // Optional Auth
  upgradeGuestToAccount: (username: string, avatar: string, password?: string) => { ok: boolean; error?: string };
  createAccount: (username: string, avatar: string, password?: string) => { ok: boolean; error?: string };
  signInAccount: (username: string, password?: string) => { ok: boolean; error?: string };
  switchAccount: (accountId: string) => void;
  signOutToGuest: () => void;
  updateProfile: (username: string, avatar: string) => void;
  exportSaveData: () => string;
  importSaveData: (jsonStr: string) => { ok: boolean; error?: string };
}

const ArcadeContext = createContext<ArcadeContextValue | null>(null);

export const ArcadeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [webGames, setWebGames] = useState<GameItem[]>(() => (freeGamesRaw as GameItem[]) || []);
  const [webGamesLoading, setWebGamesLoading] = useState(false);

  const [prefs, setPrefs] = useState<PrefsState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFS_KEY);
      if (saved) return { ...DEFAULT_PREFS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_PREFS;
  });

  const [radioMode, setRadioModeState] = useState<RadioMode>('off');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [makeGuestAccount()];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
      if (saved) return saved;
    } catch {
      // ignore
    }
    return '';
  });

  const [comments, setComments] = useState<GameComment[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMMENTS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return SEED_COMMENTS;
  });

  const currentUser = useMemo(() => {
    return accounts.find((a) => a.id === activeId) || accounts[0];
  }, [accounts, activeId]);

  const games = useMemo<GameItem[]>(() => {
    return [...ORIGINAL_GAMES, ...webGames];
  }, [webGames]);

  // Apply theme & CRT to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    if (prefs.crtOverlay) {
      document.documentElement.classList.add('crt-scanlines');
    } else {
      document.documentElement.classList.remove('crt-scanlines');
    }
    soundEngine.setSfxVolume(prefs.sfxVolume);
    soundEngine.setRadioVolume(prefs.radioVolume);
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
      if (currentUser) localStorage.setItem(STORAGE_ACTIVE_ID_KEY, currentUser.id);
    } catch {
      // ignore
    }
  }, [accounts, currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
    } catch {
      // ignore
    }
  }, [comments]);

  // Keep daily challenge & streak fresh on date rollover
  useEffect(() => {
    const daily = getDailyChallengeGame();
    if (!currentUser) return;
    if (
      currentUser.lastActiveDate !== daily.dateKey ||
      !currentUser.dailyChallenge ||
      currentUser.dailyChallenge.dateKey !== daily.dateKey
    ) {
      updateCurrentUser((u) => {
        const yesterday = new Date(Date.now() - 86400000);
        const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        const nextStreak =
          u.isGuest
            ? 0
            : u.lastActiveDate === daily.dateKey
              ? u.streakDays
              : u.lastActiveDate === yKey && u.streakDays > 0
                ? u.streakDays + 1
                : u.streakDays;
        return {
          ...u,
          lastActiveDate: daily.dateKey,
          streakDays: nextStreak,
          dailyChallenge:
            u.dailyChallenge?.dateKey === daily.dateKey
              ? u.dailyChallenge
              : {
                  dateKey: daily.dateKey,
                  gameId: daily.game.id,
                  targetScore: daily.targetScore,
                  bestToday: 0,
                  completed: false,
                },
        };
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  const toastCounter = useRef(0);
  const pushToast = (t: Omit<ToastNotice, 'id'>) => {
    const id = `toast-${++toastCounter.current}-${Date.now()}`;
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  };

  const updateCurrentUser = (updater: (u: UserAccount) => UserAccount) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? updater(acc) : acc))
    );
  };

  const unlockAchievement = (achievementId: string) => {
    if (currentUser.isGuest) return;
    const def = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (!def) return;
    setAccounts((prev) => {
      const target = prev.find((a) => a.id === currentUser.id);
      if (!target || target.isGuest || target.achievements.includes(achievementId)) return prev;
      soundEngine.playSfx('levelup', prefs.muted);
      pushToast({
        title: `Achievement Unlocked: ${def.title}`,
        subtitle: `${def.description} (+${def.xp} XP)`,
        icon: def.icon,
        tone: 'lime',
      });
      return prev.map((a) =>
        a.id === currentUser.id
          ? { ...a, achievements: [...a.achievements, achievementId], xp: a.xp + def.xp }
          : a
      );
    });
  };

  const recordGameLaunch = (game: GameItem, viaRoulette = false) => {
    updateCurrentUser((u) => {
      const existing = u.recentlyPlayed.find((r) => r.gameId === game.id);
      const rest = u.recentlyPlayed.filter((r) => r.gameId !== game.id);
      const updatedRecent = [
        {
          gameId: game.id,
          lastPlayed: new Date().toISOString(),
          playCount: (existing?.playCount || 0) + 1,
          secondsPlayed: existing?.secondsPlayed || 0,
        },
        ...rest,
      ].slice(0, 30);

      return {
        ...u,
        xp: u.isGuest ? 0 : u.xp + 15,
        streakDays: u.isGuest ? 0 : Math.max(1, u.streakDays),
        recentlyPlayed: updatedRecent,
      };
    });

    if (!currentUser.isGuest) {
      unlockAchievement('first-launch');
      if (viaRoulette) unlockAchievement('roulette-spinner');
      if (game.controls.includes('2-player')) unlockAchievement('two-player-fan');

      const playedIds = new Set([...currentUser.recentlyPlayed.map((r) => r.gameId), game.id]);
      const playedCategories = new Set(
        games.filter((g) => playedIds.has(g.id)).map((g) => g.category)
      );
      if (playedCategories.size >= 3) {
        unlockAchievement('genre-explorer');
      }
    }
  };

  const recordPlaySeconds = (gameId: string, seconds: number) => {
    if (seconds <= 0) return;
    updateCurrentUser((u) => ({
      ...u,
      recentlyPlayed: u.recentlyPlayed.map((r) =>
        r.gameId === gameId ? { ...r, secondsPlayed: r.secondsPlayed + seconds } : r
      ),
    }));
  };

  const reportScore = (gameId: string, score: number, _won?: boolean) => {
    if (score <= 0) return;
    const prevBest = currentUser.highScores[gameId] || 0;
    const isNewBest = score > prevBest;
    const daily = getDailyChallengeGame();

    let completedDailyNow = false;

    updateCurrentUser((u) => {
      const nextHighScores = isNewBest ? { ...u.highScores, [gameId]: score } : u.highScores;
      const dc = u.dailyChallenge || {
        dateKey: daily.dateKey,
        gameId: daily.game.id,
        targetScore: daily.targetScore,
        bestToday: 0,
        completed: false,
      };

      let nextDc = dc;
      let bonusXp = Math.min(80, Math.max(5, Math.round(score / 25)));
      if (dc.gameId === gameId && dc.dateKey === daily.dateKey) {
        const bestToday = Math.max(dc.bestToday, score);
        const nowDone = bestToday >= dc.targetScore;
        if (nowDone && !dc.completed) {
          completedDailyNow = true;
          bonusXp += 250;
        }
        nextDc = { ...dc, bestToday, completed: dc.completed || nowDone };
      }

      return {
        ...u,
        xp: u.isGuest ? 0 : u.xp + bonusXp,
        streakDays: u.isGuest ? 0 : Math.max(1, u.streakDays),
        highScores: nextHighScores,
        dailyChallenge: nextDc,
      };
    });

    if (isNewBest && score >= 50) {
      pushToast({
        title: `New Personal Best: ${score.toLocaleString()}!`,
        subtitle: currentUser.isGuest
          ? 'Log in anytime to earn gameplay levels & XP!'
          : 'Saved to your profile & leaderboard.',
        icon: '🏅',
        tone: 'cyan',
      });
    }
    if (!currentUser.isGuest && score >= 500) unlockAchievement('high-roller');
    if (completedDailyNow) {
      if (!currentUser.isGuest) unlockAchievement('daily-champ');
      pushToast({
        title: 'Daily Challenge Complete!',
        subtitle: currentUser.isGuest
          ? 'Log in to claim XP & level progression!'
          : '+250 Bonus XP & Streak secured!',
        icon: '🔥',
        tone: 'amber',
      });
    }
  };

  const toggleFavorite = (gameId: string) => {
    soundEngine.playSfx('click', prefs.muted);
    const exists = currentUser.favorites.includes(gameId);
    const nextCount = exists ? currentUser.favorites.length - 1 : currentUser.favorites.length + 1;
    updateCurrentUser((u) => ({
      ...u,
      favorites: exists ? u.favorites.filter((id) => id !== gameId) : [gameId, ...u.favorites],
    }));
    if (nextCount >= 3) unlockAchievement('heart-collector');
  };

  const createPlaylist = (name: string, emoji: string) => {
    const clean = name.trim();
    if (!clean) return;
    const pl: Playlist = {
      id: `pl-${Date.now()}`,
      name: clean,
      emoji: emoji || '🎮',
      gameIds: [],
      createdAt: new Date().toISOString(),
    };
    updateCurrentUser((u) => ({ ...u, playlists: [...u.playlists, pl] }));
    unlockAchievement('curator');
    pushToast({ title: `Playlist "${clean}" created`, icon: pl.emoji, tone: 'lime' });
  };

  const deletePlaylist = (id: string) => {
    updateCurrentUser((u) => ({ ...u, playlists: u.playlists.filter((p) => p.id !== id) }));
  };

  const toggleGameInPlaylist = (playlistId: string, gameId: string) => {
    updateCurrentUser((u) => ({
      ...u,
      playlists: u.playlists.map((p) => {
        if (p.id !== playlistId) return p;
        const has = p.gameIds.includes(gameId);
        return {
          ...p,
          gameIds: has ? p.gameIds.filter((g) => g !== gameId) : [...p.gameIds, gameId],
        };
      }),
    }));
  };

  const rateGame = (gameId: string, stars: number) => {
    updateCurrentUser((u) => ({
      ...u,
      ratings: { ...u.ratings, [gameId]: stars },
    }));
    unlockAchievement('reviewer');
    pushToast({ title: `Rated ${stars}/5 stars`, icon: '⭐', tone: 'amber' });
  };

  const reactToGame = (gameId: string, emoji: string) => {
    if (currentUser.isGuest) {
      pushToast({
        title: 'Login required for reactions',
        subtitle: 'Sign in or create a free account to react and earn levels.',
        icon: '🔒',
        tone: 'amber',
      });
      return;
    }
    soundEngine.playSfx('click', prefs.muted);
    updateCurrentUser((u) => {
      const gameReacts = u.reactions[gameId] || {};
      return {
        ...u,
        reactions: {
          ...u.reactions,
          [gameId]: {
            ...gameReacts,
            [emoji]: (gameReacts[emoji] || 0) + 1,
          },
        },
      };
    });
  };

  const addComment = (gameId: string, text: string, rating: number) => {
    const clean = text.trim();
    if (!clean) return;
    const next: GameComment = {
      id: `c-${Date.now()}`,
      gameId,
      author: currentUser.username,
      avatar: currentUser.avatar,
      text: clean,
      rating,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [next, ...prev]);
    unlockAchievement('reviewer');
    pushToast({ title: 'Review posted!', icon: '💬', tone: 'cyan' });
  };

  // Optional Auth Actions
  const upgradeGuestToAccount = (username: string, avatar: string, password?: string) => {
    const clean = username.trim();
    if (clean.length < 2) return { ok: false, error: 'Username must be at least 2 characters.' };
    if (accounts.some((a) => a.id !== currentUser.id && a.username.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: 'That username already exists on this browser.' };
    }
    updateCurrentUser((u) => ({
      ...u,
      username: clean,
      avatar: avatar || u.avatar,
      isGuest: false,
      xp: 0,
      streakDays: 0,
      achievements: [],
      passwordHash: password ? hashSimple(password) : undefined,
    }));
    pushToast({
      title: `Welcome, ${clean}!`,
      subtitle: 'Play games to earn your first Level, XP, and unlock reactions.',
      icon: avatar || '🌟',
      tone: 'lime',
    });
    return { ok: true };
  };

  const createAccount = (username: string, avatar: string, password?: string) => {
    const clean = username.trim();
    if (clean.length < 2) return { ok: false, error: 'Username must be at least 2 characters.' };
    if (accounts.some((a) => a.username.toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: 'Username already exists. Try signing in instead.' };
    }
    const base = makeGuestAccount();
    const acc: UserAccount = {
      ...base,
      id: `user-${Date.now()}`,
      username: clean,
      avatar: avatar || '🚀',
      isGuest: false,
      passwordHash: password ? hashSimple(password) : undefined,
      achievements: [],
      xp: 0,
      streakDays: 0,
    };
    setAccounts((prev) => [...prev, acc]);
    setActiveId(acc.id);
    pushToast({
      title: `Account created: ${clean}`,
      subtitle: 'Start playing games to level up from Level 0!',
      icon: acc.avatar,
      tone: 'lime',
    });
    return { ok: true };
  };

  const signInAccount = (username: string, password?: string) => {
    const found = accounts.find((a) => a.username.toLowerCase() === username.trim().toLowerCase());
    if (!found) return { ok: false, error: 'Profile not found on this device. Create a free profile or continue as Guest!' };
    if (found.passwordHash && found.passwordHash !== hashSimple(password || '')) {
      return { ok: false, error: 'Incorrect password.' };
    }
    setActiveId(found.id);
    pushToast({ title: `Signed in as ${found.username}`, icon: found.avatar, tone: 'cyan' });
    return { ok: true };
  };

  const switchAccount = (accountId: string) => {
    const found = accounts.find((a) => a.id === accountId);
    if (!found) return;
    setActiveId(found.id);
    pushToast({ title: `Switched to ${found.username}`, icon: found.avatar, tone: 'cyan' });
  };

  const signOutToGuest = () => {
    const existingGuest = accounts.find((a) => a.isGuest);
    if (existingGuest) {
      setActiveId(existingGuest.id);
    } else {
      const g = makeGuestAccount();
      setAccounts((prev) => [...prev, g]);
      setActiveId(g.id);
    }
    pushToast({ title: 'Playing in Guest Mode', subtitle: 'No login needed — progress still saves locally!', icon: '🕹️', tone: 'lime' });
  };

  const updateProfile = (username: string, avatar: string) => {
    const clean = username.trim();
    if (clean.length < 2) return;
    updateCurrentUser((u) => ({ ...u, username: clean, avatar }));
    unlockAchievement('profile-hero');
  };

  const exportSaveData = () => {
    return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), account: currentUser }, null, 2);
  };

  const importSaveData = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr);
      const imported: UserAccount | undefined = parsed?.account || (parsed?.username ? parsed : undefined);
      if (!imported || !imported.username) {
        return { ok: false, error: 'Invalid NOVAPLAY backup JSON.' };
      }
      const nextId = `imported-${Date.now()}`;
      const cleanAcc: UserAccount = {
        ...makeGuestAccount(),
        ...imported,
        id: nextId,
      };
      setAccounts((prev) => [...prev, cleanAcc]);
      setActiveId(nextId);
      pushToast({ title: `Restored profile "${cleanAcc.username}"`, icon: cleanAcc.avatar, tone: 'lime' });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  };

  const refreshLiveCatalog = async (): Promise<number> => {
    setWebGamesLoading(true);
    try {
      const res = await fetch('/api/free-games-feed?format=0&num=40');
      if (!res.ok) throw new Error('Feed unavailable');
      const rawList = await res.json();
      if (!Array.isArray(rawList)) throw new Error('Invalid feed');
      const existingIds = new Set(webGames.map((g) => g.id));
      const added: GameItem[] = [];
      for (const raw of rawList) {
        const id = `gm-${raw.id}`;
        if (!raw.id || !raw.url || !raw.thumb || existingIds.has(id)) continue;
        existingIds.add(id);
        const tagList = String(raw.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 6);
        const seedNum = Number(raw.id) || added.length * 137;
        added.push({
          id,
          title: String(raw.title || 'Arcade Game').trim(),
          description: String(raw.description || '').trim(),
          instructions: String(raw.instructions || 'Use Mouse or Keyboard to play.').trim(),
          category: raw.category || 'Arcade',
          tags: tagList,
          thumb: raw.thumb,
          embedUrl: raw.url,
          width: Number(raw.width) || 960,
          height: Number(raw.height) || 540,
          source: 'web',
          isOriginal: false,
          adFree: false,
          duration: '5-min',
          controls: ['mouse', 'keyboard'],
          rating: Number((4.1 + ((seedNum % 85) / 100)).toFixed(1)),
          plays: 14000 + ((seedNum * 97) % 380000),
        });
      }
      if (added.length > 0) {
        setWebGames((prev) => [...added, ...prev]);
        pushToast({ title: `Synced ${added.length} new free games!`, icon: '✨', tone: 'lime' });
      } else {
        pushToast({ title: 'Catalog is already up to date!', icon: '✅', tone: 'cyan' });
      }
      return added.length;
    } catch {
      pushToast({
        title: 'Using built-in curated catalog',
        subtitle: 'All 50+ free games remain ready to play.',
        icon: '📡',
        tone: 'amber',
      });
      return 0;
    } finally {
      setWebGamesLoading(false);
    }
  };

  const setRadioMode = (mode: RadioMode) => {
    setRadioModeState(mode);
    soundEngine.setRadioMode(mode);
    if (mode !== 'off') unlockAchievement('synth-listener');
  };

  const dailyMeta = useMemo(() => {
    const info = getDailyChallengeGame();
    const state: DailyChallengeState =
      currentUser.dailyChallenge && currentUser.dailyChallenge.dateKey === info.dateKey
        ? currentUser.dailyChallenge
        : {
            dateKey: info.dateKey,
            gameId: info.game.id,
            targetScore: info.targetScore,
            bestToday: 0,
            completed: false,
          };
    return { ...info, state };
  }, [currentUser.dailyChallenge]);

  return (
    <ArcadeContext.Provider
      value={{
        games,
        webGamesLoading,
        refreshLiveCatalog,
        accounts,
        currentUser,
        prefs,
        radioMode,
        toasts,
        dailyChallenge: dailyMeta,
        setTheme: (theme) => setPrefs((p) => ({ ...p, theme })),
        toggleCrt: () => setPrefs((p) => ({ ...p, crtOverlay: !p.crtOverlay })),
        toggleMute: () => setPrefs((p) => ({ ...p, muted: !p.muted })),
        toggleFps: () => setPrefs((p) => ({ ...p, showFps: !p.showFps })),
        setSfxVolume: (sfxVolume) => setPrefs((p) => ({ ...p, sfxVolume })),
        setRadioVolume: (radioVolume) => setPrefs((p) => ({ ...p, radioVolume })),
        setRadioMode,
        pushToast,
        recordGameLaunch,
        recordPlaySeconds,
        reportScore,
        unlockAchievement,
        toggleFavorite,
        createPlaylist,
        deletePlaylist,
        toggleGameInPlaylist,
        rateGame,
        reactToGame,
        comments,
        addComment,
        upgradeGuestToAccount,
        createAccount,
        signInAccount,
        switchAccount,
        signOutToGuest,
        updateProfile,
        exportSaveData,
        importSaveData,
      }}
    >
      {children}
    </ArcadeContext.Provider>
  );
};

export function useArcade() {
  const ctx = useContext(ArcadeContext);
  if (!ctx) throw new Error('useArcade must be used within ArcadeProvider');
  return ctx;
}
