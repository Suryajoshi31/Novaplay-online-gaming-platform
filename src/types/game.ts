export type ControlType = 'mouse' | 'keyboard' | 'touch' | '2-player';
export type DurationTier = '1-min' | '5-min' | 'deep';
export type ThemeId = 'obsidian' | 'daylight' | 'synthwave';
export type RadioMode = 'off' | 'synthwave' | 'lofi' | 'focus';

export type OriginalGameKey =
  | 'neon-snake'
  | '2048-volt'
  | 'space-swarm'
  | 'brick-pulse'
  | 'block-stacker'
  | 'flappy-orbit'
  | 'cyber-runner'
  | 'aim-pulse'
  | 'minesweeper'
  | 'pong-duel'
  | 'connect-4'
  | 'typing-blitz'
  | 'tic-tac-toe';

export interface InviteSession {
  roomCode: string;
  gameId: string;
  hostName: string;
  guestName?: string;
  role: 'host' | 'guest';
}

export interface GameItem {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  instructions: string;
  category: string;
  tags: string[];
  thumb: string;
  embedUrl?: string;
  originalKey?: OriginalGameKey;
  width: number;
  height: number;
  source: 'original' | 'web';
  isOriginal: boolean;
  adFree: boolean;
  duration: DurationTier;
  controls: ControlType[];
  rating: number;
  plays: number;
  featured?: boolean;
  accentColor?: string;
  dailyTarget?: number;
  dailyLabel?: string;
  controlHints?: { key: string; action: string }[];
}

export interface ScoreEntry {
  player: string;
  avatar: string;
  score: number;
  date: string;
  isUser?: boolean;
}

export interface GameComment {
  id: string;
  gameId: string;
  author: string;
  avatar: string;
  text: string;
  rating: number;
  createdAt: string;
}

export interface Playlist {
  id: string;
  name: string;
  emoji: string;
  gameIds: string[];
  createdAt: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xp: number;
}

export interface DailyChallengeState {
  dateKey: string;
  gameId: string;
  targetScore: number;
  bestToday: number;
  completed: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  avatar: string;
  isGuest: boolean;
  passwordHash?: string; // simple local obfuscation for optional local profiles
  createdAt: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  favorites: string[];
  recentlyPlayed: { gameId: string; lastPlayed: string; playCount: number; secondsPlayed: number }[];
  highScores: Record<string, number>;
  achievements: string[];
  playlists: Playlist[];
  ratings: Record<string, number>;
  reactions: Record<string, Record<string, number>>;
  dailyChallenge?: DailyChallengeState;
}

export interface ToastNotice {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  tone?: 'lime' | 'coral' | 'cyan' | 'amber';
}

export interface NativeGameProps {
  muted: boolean;
  onScore?: (score: number) => void;
  onGameOver?: (finalScore: number, meta?: { won?: boolean; mode?: string }) => void;
  canvasRef?: React.RefObject<HTMLCanvasElement | null>;
  inviteSession?: InviteSession | null;
}
