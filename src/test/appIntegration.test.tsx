import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

describe('NOVAPLAY UI & End-to-End Feature Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('renders clean NOVAPLAY branding (no FREE/Zero-Login subtitle), Login button, no Guest LVL, and Back to Top button', () => {
    render(<App />);

    // Brand wordmark
    const brands = screen.getAllByText('NOVAPLAY');
    expect(brands.length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Zero-Login Instant Arcade')).not.toBeInTheDocument();

    // Dedicated Login button on navbar & no LVL in guest mode
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
    expect(screen.queryByText(/LVL \d+/)).not.toBeInTheDocument();

    // Back to Top button at footer
    expect(screen.getByRole('button', { name: /back to top/i })).toBeInTheDocument();
  });

  it('supports switching catalog layout density (Gallery / Compact / List) and opening Quick-Peek Dossier drawer', () => {
    render(<App />);

    const listBtn = screen.getByTitle('Detailed List');
    fireEvent.click(listBtn);

    const inspectBtns = screen.getAllByTitle('Inspect game details');
    expect(inspectBtns.length).toBeGreaterThan(0);

    fireEvent.click(inspectBtns[0]);
    expect(screen.getByText('Game Dossier')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /launch game/i })).toBeInTheDocument();
  });

  it('opens Invite Friends modal, generates NP-XXXX room code & link, and joins 2-Player room cleanly', () => {
    render(<App />);

    const inviteBtn = screen.getByRole('button', { name: /invite friend \(2p\)/i });
    fireEvent.click(inviteBtn);

    expect(screen.getByText(/Invite Friends — 2-Player Match/i)).toBeInTheDocument();
    expect(screen.getByText(/NP-[A-Z0-9]{4}/)).toBeInTheDocument();

    // Launch 2P room as host
    const launchRoomBtn = screen.getByRole('button', { name: /launch 2-player room/i });
    fireEvent.click(launchRoomBtn);

    expect(screen.getAllByText(/2-Player Room/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: /copy invite link/i })).toBeInTheDocument();
  });

  it('switches studio color palettes, toggles Audio Deck, and logs in to display gameplay Level 0', () => {
    render(<App />);

    // Switch to Graphite Studio dark theme and Matcha Paper light theme
    fireEvent.click(screen.getByTitle('Graphite Studio'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('obsidian');

    fireEvent.click(screen.getByTitle('Matcha Paper'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('synthwave');

    fireEvent.click(screen.getByTitle('Studio Cream'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('daylight');

    // Open Radio Audio Deck popover
    fireEvent.click(screen.getByTitle('Built-in Arcade Radio'));
    expect(screen.getByText('Audio Deck')).toBeInTheDocument();

    // Open Login modal from navbar Login button and upgrade guest to account
    fireEvent.click(screen.getByRole('button', { name: /login/i }));
    const nameInput = screen.getByPlaceholderText('e.g. CyberAce');
    fireEvent.change(nameInput, { target: { value: 'SuryaDev' } });
    fireEvent.click(screen.getByRole('button', { name: /upgrade my guest session/i }));

    // Navbar & Profile modal now show username and initial LVL 0 (earned from real gameplay)
    expect(screen.getAllByText('SuryaDev').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/LVL 0/).length).toBeGreaterThanOrEqual(1);
  });

  it('auto-joins a 2-Player match when opened with ?invite=NP-TEST&game=orig-tic-tac-toe&host=Alex', () => {
    window.history.replaceState({}, '', '/?invite=NP-TEST&game=orig-tic-tac-toe&host=Alex');
    render(<App />);

    expect(screen.getByText('NP-TEST')).toBeInTheDocument();
    expect(screen.getByText(/Alex vs Friend/i)).toBeInTheDocument();
    expect(screen.getByText(/Back to Arcade/i)).toBeInTheDocument();
  });

  it('launches a game stage with 0 initial reactions and login-gated reactions for Guest', () => {
    render(<App />);

    const playNowBtn = screen.getByRole('button', { name: /play now/i });
    fireEvent.click(playNowBtn);

    expect(screen.getByText(/Player Reactions/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login to react/i })).toBeInTheDocument();

    // Every initial reaction button shows count 0
    const reactionBtns = screen.getAllByTitle('Login to add your reaction');
    expect(reactionBtns.length).toBe(5);
    for (const btn of reactionBtns) {
      expect(btn.textContent).toContain('0');
    }

    // Viewport aspect ratio controls exist
    expect(screen.getByRole('button', { name: '16:9' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '4:3' })).toBeInTheDocument();
  });
});
