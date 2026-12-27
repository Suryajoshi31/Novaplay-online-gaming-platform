import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const ROWS = 6;
const COLS = 7;

type CellVal = 0 | 1 | 2;
type Grid = CellVal[][];

function makeGrid(): Grid {
  return Array.from({ length: ROWS }, () => Array<CellVal>(COLS).fill(0));
}

function dropRow(grid: Grid, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (grid[r][col] === 0) return r;
  }
  return -1;
}

function findWinCells(grid: Grid, player: CellVal): [number, number][] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        const line: [number, number][] = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === player) {
            line.push([nr, nc]);
          }
        }
        if (line.length === 4) return line;
      }
    }
  }
  return null;
}

function chooseAiCol(grid: Grid): number {
  const valid = Array.from({ length: COLS }, (_, c) => c).filter((c) => dropRow(grid, c) !== -1);
  if (valid.length === 0) return -1;
  // 1. Win now
  for (const c of valid) {
    const r = dropRow(grid, c);
    const copy = grid.map((row) => [...row]);
    copy[r][c] = 2;
    if (findWinCells(copy, 2)) return c;
  }
  // 2. Block player win
  for (const c of valid) {
    const r = dropRow(grid, c);
    const copy = grid.map((row) => [...row]);
    copy[r][c] = 1;
    if (findWinCells(copy, 1)) return c;
  }
  // 3. Center preference + light randomness
  const weighted = [3, 2, 4, 1, 5, 0, 6].filter((c) => valid.includes(c));
  return weighted[Math.random() < 0.72 ? 0 : Math.min(weighted.length - 1, Math.floor(Math.random() * 3))];
}

export const Connect4Game: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, inviteSession }) => {
  const [grid, setGrid] = useState<Grid>(() => makeGrid());
  const [mode, setMode] = useState<'ai' | '2p'>(inviteSession ? '2p' : 'ai');
  const [turn, setTurn] = useState<1 | 2>(1);
  const [winLine, setWinLine] = useState<[number, number][] | null>(null);
  const [winner, setWinner] = useState<0 | 1 | 2 | 'draw'>(0);
  const [wins, setWins] = useState({ p1: 0, p2: 0 });
  const [hoverCol, setHoverCol] = useState<number | null>(null);
  const [peerConnected, setPeerConnected] = useState(false);

  const chanRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (inviteSession) setMode('2p');
  }, [inviteSession]);

  useEffect(() => {
    if (!inviteSession || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(`novaplay_room_${inviteSession.roomCode}`);
    chanRef.current = ch;
    ch.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'hello') {
        setPeerConnected(true);
        ch.postMessage({ type: 'hello-ack' });
      } else if (msg.type === 'hello-ack') {
        setPeerConnected(true);
      } else if (msg.type === 'move') {
        setGrid(msg.grid);
        setTurn(msg.turn);
        setWinLine(msg.winLine);
        setWinner(msg.winner);
        setWins(msg.wins);
      } else if (msg.type === 'reset') {
        setGrid(makeGrid());
        setTurn(1);
        setWinLine(null);
        setWinner(0);
      }
    };
    ch.postMessage({ type: 'hello' });
    return () => {
      ch.close();
      chanRef.current = null;
    };
  }, [inviteSession]);

  const reset = (broadcast = true) => {
    setGrid(makeGrid());
    setTurn(1);
    setWinLine(null);
    setWinner(0);
    soundEngine.playSfx('click', muted);
    if (broadcast) chanRef.current?.postMessage({ type: 'reset' });
  };

  const playCol = (col: number) => {
    if (winner !== 0) return;
    if (mode === 'ai' && turn === 2) return;
    if (inviteSession && peerConnected) {
      if (inviteSession.role === 'host' && turn !== 1) return;
      if (inviteSession.role === 'guest' && turn !== 2) return;
    }
    const r = dropRow(grid, col);
    if (r === -1) return;

    const next = grid.map((row) => [...row]);
    next[r][col] = turn;
    setGrid(next);
    soundEngine.playSfx('click', muted);

    const w = findWinCells(next, turn);
    if (w) {
      setWinLine(w);
      setWinner(turn);
      const nextWins = { ...wins, [turn === 1 ? 'p1' : 'p2']: wins[turn === 1 ? 'p1' : 'p2'] + 1 };
      setWins(nextWins);
      soundEngine.playSfx('win', muted);
      chanRef.current?.postMessage({ type: 'move', grid: next, turn, winLine: w, winner: turn, wins: nextWins });
      if (turn === 1) {
        const pts = nextWins.p1 * 120;
        onScore?.(pts);
        onGameOver?.(pts, { won: true });
      }
      return;
    }

    if (next[0].every((cell) => cell !== 0)) {
      setWinner('draw');
      chanRef.current?.postMessage({ type: 'move', grid: next, turn, winLine: null, winner: 'draw', wins });
      return;
    }

    if (mode === '2p') {
      const nextTurn: 1 | 2 = turn === 1 ? 2 : 1;
      setTurn(nextTurn);
      chanRef.current?.postMessage({ type: 'move', grid: next, turn: nextTurn, winLine: null, winner: 0, wins });
    } else {
      setTurn(2);
      window.setTimeout(() => {
        const aiCol = chooseAiCol(next);
        if (aiCol === -1) return;
        const aiR = dropRow(next, aiCol);
        const afterAi = next.map((row) => [...row]);
        afterAi[aiR][aiCol] = 2;
        setGrid(afterAi);
        soundEngine.playSfx('click', muted);
        const aiWin = findWinCells(afterAi, 2);
        if (aiWin) {
          setWinLine(aiWin);
          setWinner(2);
          setWins((prev) => ({ ...prev, p2: prev.p2 + 1 }));
          soundEngine.playSfx('gameover', muted);
          onGameOver?.(wins.p1 * 120, { won: false });
        } else if (afterAi[0].every((c) => c !== 0)) {
          setWinner('draw');
        } else {
          setTurn(1);
        }
      }, 340);
    }
  };

  const isWinCell = (r: number, c: number) => winLine?.some(([wr, wc]) => wr === r && wc === c);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0b1024] p-4 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[460px] mb-3 gap-2 text-xs font-mono-code">
        <div className="flex gap-2">
          <span className="px-2.5 py-1 rounded bg-[#ffb020]/20 text-[#ffb020] font-bold">
            🟡 {inviteSession ? inviteSession.hostName : 'P1'}: {wins.p1}
          </span>
          <span className="px-2.5 py-1 rounded bg-[#ff4d4d]/20 text-[#ff4d4d] font-bold">
            🔴 {mode === 'ai' ? 'AI' : inviteSession ? inviteSession.guestName || 'Friend' : 'P2'}: {wins.p2}
          </span>
        </div>
        <div className="flex gap-1.5">
          {!inviteSession && (
            <>
              <button
                onClick={() => { setMode('ai'); reset(false); }}
                className={`px-2.5 py-1 rounded cursor-pointer ${mode === 'ai' ? 'bg-[#ffb020] text-black font-bold' : 'bg-white/10 text-white'}`}
              >
                vs AI
              </button>
              <button
                onClick={() => { setMode('2p'); reset(false); }}
                className={`px-2.5 py-1 rounded cursor-pointer ${mode === '2p' ? 'bg-[#ffb020] text-black font-bold' : 'bg-white/10 text-white'}`}
              >
                Local 2P
              </button>
            </>
          )}
          <button onClick={() => reset(true)} className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            Reset
          </button>
        </div>
      </div>

      {inviteSession && (
        <div className="mb-2 px-3 py-1 rounded-full bg-white/8 text-[11px] font-mono-code text-[#c6ff3d]">
          {peerConnected
            ? `Live Sync Connected • You are ${inviteSession.role === 'host' ? '🟡 Yellow' : '🔴 Red'}`
            : `Room ${inviteSession.roomCode} • Share link or play side-by-side`}
        </div>
      )}

      <div className="bg-[#1b2d6b] p-3 rounded-2xl border-2 border-[#3b82f6]/50 shadow-2xl">
        <div className="grid grid-cols-7 gap-2">
          {grid.map((row, r) =>
            row.map((val, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => playCol(c)}
                onMouseEnter={() => setHoverCol(c)}
                onMouseLeave={() => setHoverCol(null)}
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                  hoverCol === c && winner === 0 ? 'ring-2 ring-white/25' : ''
                } ${
                  val === 0
                    ? 'bg-[#0b1024] shadow-inner'
                    : val === 1
                      ? 'bg-[#ffb020] shadow-[0_0_16px_rgba(255,176,32,0.55)]'
                      : 'bg-[#ff4d4d] shadow-[0_0_16px_rgba(255,77,77,0.55)]'
                } ${isWinCell(r, c) ? 'ring-4 ring-white scale-105' : ''}`}
              />
            ))
          )}
        </div>
      </div>

      <div className="mt-3 text-sm font-display font-semibold text-white">
        {winner === 0
          ? turn === 1
            ? '🟡 Player 1 Turn — Click any column'
            : mode === 'ai'
              ? '🔴 Cyber AI thinking...'
              : '🔴 Player 2 Turn — Click any column'
          : winner === 'draw'
            ? "It's a Draw!"
            : winner === 1
              ? '🟡 Player 1 Connected Four!'
              : mode === 'ai'
                ? '🔴 Cyber AI Wins!'
                : '🔴 Player 2 Connected Four!'}
      </div>
    </div>
  );
};
