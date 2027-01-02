import { describe, it, expect } from 'vitest';
import freeGamesRaw from '../data/freeGamesCatalog.json';
import { ORIGINAL_GAMES } from '../data/originals';
import { ACHIEVEMENTS } from '../data/achievements';
import { NATIVE_GAME_COMPONENTS } from '../games/GameRegistry';
import { GameItem } from '../types/game';

describe('Catalog & Data Integrity', () => {
  const webGames = freeGamesRaw as GameItem[];

  it('includes all 13 built-in ad-free originals with registered playable components', () => {
    expect(ORIGINAL_GAMES.length).toBe(13);
    for (const game of ORIGINAL_GAMES) {
      expect(game.isOriginal).toBe(true);
      expect(game.adFree).toBe(true);
      expect(game.originalKey).toBeTruthy();
      expect(NATIVE_GAME_COMPONENTS[game.originalKey!]).toBeTypeOf('function');
      expect(game.thumb.startsWith('data:image/svg+xml')).toBe(true);
      expect(game.title.length).toBeGreaterThan(2);
      expect(game.instructions.length).toBeGreaterThan(5);
    }
  });

  it('includes at least 3 built-in 2-player games for Friend Invites', () => {
    const twoPlayerOriginals = ORIGINAL_GAMES.filter((g) => g.controls.includes('2-player'));
    expect(twoPlayerOriginals.length).toBeGreaterThanOrEqual(3);
    const ids = twoPlayerOriginals.map((g) => g.id);
    expect(ids).toContain('orig-pong-duel');
    expect(ids).toContain('orig-connect-4');
    expect(ids).toContain('orig-tic-tac-toe');
  });

  it('validates all downloaded free HTML5 web games have unique IDs and valid HTTPS URLs', () => {
    expect(webGames.length).toBeGreaterThanOrEqual(30);
    const seenIds = new Set<string>();
    for (const g of webGames) {
      expect(seenIds.has(g.id)).toBe(false);
      seenIds.add(g.id);
      expect(g.title.trim().length).toBeGreaterThan(0);
      expect(g.embedUrl).toMatch(/^https:\/\//);
      expect(g.thumb).toMatch(/^https:\/\//);
      expect(g.category.trim().length).toBeGreaterThan(0);
    }
  });

  it('has unique game IDs across combined catalog and valid achievement definitions', () => {
    const allIds = [...ORIGINAL_GAMES, ...webGames].map((g) => g.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    const achIds = ACHIEVEMENTS.map((a) => a.id);
    expect(new Set(achIds).size).toBe(achIds.length);
    expect(ACHIEVEMENTS.every((a) => a.xp > 0 && a.title.length > 0)).toBe(true);
  });
});
