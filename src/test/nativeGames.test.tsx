import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { ORIGINAL_GAMES } from '../data/originals';
import { NATIVE_GAME_COMPONENTS } from '../games/GameRegistry';

describe('All 13 Native HTML5 Games — Mount, Play & Unmount Smoke Tests', () => {
  for (const game of ORIGINAL_GAMES) {
    it(`mounts and unmounts ${game.title} (${game.originalKey}) without runtime errors`, () => {
      const Comp = NATIVE_GAME_COMPONENTS[game.originalKey!];
      const onScore = vi.fn();
      const onGameOver = vi.fn();

      const { container, unmount } = render(
        <Comp muted={true} onScore={onScore} onGameOver={onGameOver} />
      );
      expect(container.firstChild).toBeTruthy();
      unmount();
    });
  }

  it('plays an interactive turn in Tic-Tac-Toe Neon 2-Player invite room', () => {
    const TicTacToe = NATIVE_GAME_COMPONENTS['tic-tac-toe'];
    const { getAllByRole, getByText } = render(
      <TicTacToe
        muted={true}
        inviteSession={{
          roomCode: 'NP-9999',
          gameId: 'orig-tic-tac-toe',
          hostName: 'HostA',
          guestName: 'FriendB',
          role: 'host',
        }}
      />
    );

    expect(getByText(/HostA \(X\)'s Turn/i)).toBeInTheDocument();
    // Click first grid button (square 0)
    const buttons = getAllByRole('button').filter((b) => b.textContent === '');
    expect(buttons.length).toBe(9);
    fireEvent.click(buttons[0]);
    expect(buttons[0].textContent).toBe('X');
    expect(getByText(/FriendB \(O\)'s Turn/i)).toBeInTheDocument();
  });

  it('plays an interactive move in 2048 Volt via control button', () => {
    const Game2048 = NATIVE_GAME_COMPONENTS['2048-volt'];
    const { getByText } = render(<Game2048 muted={true} />);
    const leftBtn = getByText(/◀ Left/i);
    fireEvent.click(leftBtn);
    expect(getByText(/New Game/i)).toBeInTheDocument();
  });
});
