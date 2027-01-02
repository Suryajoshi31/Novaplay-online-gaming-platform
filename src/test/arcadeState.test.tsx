import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, act, renderHook } from '@testing-library/react';
import { ArcadeProvider, useArcade } from '../context/ArcadeContext';
import { ORIGINAL_GAMES } from '../data/originals';

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ArcadeProvider>{children}</ArcadeProvider>
);

describe('ArcadeContext — Initial State, Guest Rules, Auth & Gameplay Progression', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('boots cleanly in initial state with default daylight light theme and zero pre-seeded data', () => {
    const { result } = renderHook(() => useArcade(), { wrapper });

    expect(result.current.prefs.theme).toBe('daylight');
    expect(document.documentElement.getAttribute('data-theme')).toBe('daylight');
    expect(result.current.currentUser.isGuest).toBe(true);
    expect(result.current.currentUser.xp).toBe(0);
    expect(result.current.currentUser.streakDays).toBe(0);
    expect(result.current.currentUser.achievements).toEqual([]);
    expect(result.current.currentUser.playlists).toEqual([]);
    expect(result.current.comments).toEqual([]);
  });

  it('does NOT grant XP, levels, achievements, or reactions in Guest mode', () => {
    const { result } = renderHook(() => useArcade(), { wrapper });
    const game = ORIGINAL_GAMES[0];

    act(() => {
      result.current.recordGameLaunch(game);
      result.current.reportScore(game.id, 600);
      result.current.reactToGame(game.id, '🔥');
    });

    // Guest still plays & saves local high score / recent list, but ZERO XP/levels/reactions
    expect(result.current.currentUser.isGuest).toBe(true);
    expect(result.current.currentUser.xp).toBe(0);
    expect(result.current.currentUser.streakDays).toBe(0);
    expect(result.current.currentUser.achievements).toEqual([]);
    expect(result.current.currentUser.reactions).toEqual({});
    expect(result.current.currentUser.highScores[game.id]).toBe(600);
    expect(result.current.currentUser.recentlyPlayed[0].gameId).toBe(game.id);
  });

  it('starts a new logged-in account at Level 0 (0 XP) and earns levels & reactions strictly from gameplay', () => {
    const { result } = renderHook(() => useArcade(), { wrapper });
    const game = ORIGINAL_GAMES[0];

    act(() => {
      const res = result.current.createAccount('SuryaPro', '🚀', '1234');
      expect(res.ok).toBe(true);
    });

    // Fresh account starts at 0 XP / 0 streak / 0 achievements
    expect(result.current.currentUser.isGuest).toBe(false);
    expect(result.current.currentUser.username).toBe('SuryaPro');
    expect(result.current.currentUser.xp).toBe(0);
    expect(result.current.currentUser.streakDays).toBe(0);
    expect(result.current.currentUser.achievements).toEqual([]);

    // Now play and react as logged-in user
    act(() => {
      result.current.recordGameLaunch(game);
      result.current.reportScore(game.id, 650);
      result.current.reactToGame(game.id, '🔥');
    });

    expect(result.current.currentUser.xp).toBeGreaterThanOrEqual(100); // Earned Level 1+
    expect(result.current.currentUser.streakDays).toBe(1);
    expect(result.current.currentUser.achievements).toContain('first-launch');
    expect(result.current.currentUser.achievements).toContain('high-roller');
    expect(result.current.currentUser.reactions[game.id]['🔥']).toBe(1);
  });

  it('supports JSON save export & restore round-trip and password validation on sign-in', () => {
    const { result } = renderHook(() => useArcade(), { wrapper });

    act(() => {
      result.current.createAccount('BackupUser', '⚡', 'secret');
    });
    act(() => {
      result.current.toggleFavorite('orig-2048-volt');
      result.current.createPlaylist('Favorites Mix', '🔥');
    });

    const exported = result.current.exportSaveData();
    expect(exported).toContain('BackupUser');
    expect(exported).toContain('orig-2048-volt');

    act(() => {
      result.current.signOutToGuest();
    });
    expect(result.current.currentUser.isGuest).toBe(true);

    act(() => {
      const badLogin = result.current.signInAccount('BackupUser', 'wrong');
      expect(badLogin.ok).toBe(false);
      const goodLogin = result.current.signInAccount('BackupUser', 'secret');
      expect(goodLogin.ok).toBe(true);
    });
    expect(result.current.currentUser.username).toBe('BackupUser');

    act(() => {
      const imp = result.current.importSaveData(exported);
      expect(imp.ok).toBe(true);
    });
    expect(result.current.currentUser.favorites).toContain('orig-2048-volt');
  });
});

// Keep render referenced cleanly
void render;
