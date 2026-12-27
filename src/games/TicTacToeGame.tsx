import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

type Mark = '' | 'X' | 'O';
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWin(b: Mark[]): { winner: Mark | 'draw'; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) {
      return { winner: b[a], line };
    }
  }
  if (b.every((cell) => cell !== '')) return { winner: 'draw', line: null };
  return { winner: '', line: null };
}

function pickAiMove(b: Mark[]): number {
  const empty = b.map((v, i) => (v === '' ? i : -1)).filter((i) => i !== -1);
  if (empty.length === 0) return -1;
  // Win if possible
  for (const i of empty) {
    const copy = [...b];
    copy[i] = 'O';
    if (checkWin(copy).winner === 'O') return i;
  }
  // Block X
  for (const i of empty) {
    const copy = [...b];
    copy[i] = 'X';
    if (checkWin(copy).winner === 'X') return i;
  }
  if (b[4] === '') return 4;
  const corners = [0, 2, 6, 8].filter((i) => b[i] === '');
  if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

export const TicTacToeGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, inviteSession }) => {
  const [mode, setMode] = useState<'ai' | '2p'>(inviteSession ? '2p' : 'ai');
  const [board, setBoard] = useState<Mark[]>(Array(9).fill(''));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [result, setResult] = useState<{ winner: Mark | 'draw'; line: number[] | null }>({ winner: '', line: null });
  const [scores, setScores] = useState({ x: 0, o: 0, draws: 0 });
  const [peerConnected, setPeerConnected] = useState(false);

  const chanRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (inviteSession) setMode('2p');
  }, [inviteSession]);

  // Real-time cross-tab room sync via BroadcastChannel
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
        setBoard(msg.board);
        setTurn(msg.turn);
        setResult(msg.result);
        setScores(msg.scores);
      } else if (msg.type === 'reset') {
        setBoard(Array(9).fill(''));
        setTurn('X');
        setResult({ winner: '', line: null });
      }
    };

    ch.postMessage({ type: 'hello' });
    return () => {
      ch.close();
      chanRef.current = null;
    };
  }, [inviteSession]);

  const reset = (broadcast = true) => {
    setBoard(Array(9).fill(''));
    setTurn('X');
    setResult({ winner: '', line: null });
    soundEngine.playSfx('click', muted);
    if (broadcast) chanRef.current?.postMessage({ type: 'reset' });
  };

  const playCell = (idx: number) => {
    if (board[idx] !== '' || result.winner !== '') return;
    if (mode === 'ai' && turn === 'O') return;
    // If two tabs are connected in a room, enforce X=host / O=guest turns
    if (inviteSession && peerConnected) {
      if (inviteSession.role === 'host' && turn !== 'X') return;
      if (inviteSession.role === 'guest' && turn !== 'O') return;
    }

    const next = [...board];
    next[idx] = turn;
    const res = checkWin(next);
    const nextTurn: 'X' | 'O' = turn === 'X' ? 'O' : 'X';
    let nextScores = scores;

    if (res.winner === 'X') {
      nextScores = { ...scores, x: scores.x + 1 };
      soundEngine.playSfx('win', muted);
      onScore?.(nextScores.x * 100);
      onGameOver?.(nextScores.x * 100, { won: true });
    } else if (res.winner === 'O') {
      nextScores = { ...scores, o: scores.o + 1 };
      soundEngine.playSfx(mode === '2p' ? 'win' : 'gameover', muted);
    } else if (res.winner === 'draw') {
      nextScores = { ...scores, draws: scores.draws + 1 };
      soundEngine.playSfx('click', muted);
    } else {
      soundEngine.playSfx('click', muted);
    }

    setBoard(next);
    setResult(res);
    setScores(nextScores);
    setTurn(nextTurn);

    chanRef.current?.postMessage({
      type: 'move',
      board: next,
      turn: nextTurn,
      result: res,
      scores: nextScores,
    });

    if (mode === 'ai' && res.winner === '') {
      window.setTimeout(() => {
        const aiIdx = pickAiMove(next);
        if (aiIdx === -1) return;
        const afterAi = [...next];
        afterAi[aiIdx] = 'O';
        const aiRes = checkWin(afterAi);
        setBoard(afterAi);
        setResult(aiRes);
        if (aiRes.winner === 'O') {
          setScores((s) => ({ ...s, o: s.o + 1 }));
          soundEngine.playSfx('gameover', muted);
        } else if (aiRes.winner === 'draw') {
          setScores((s) => ({ ...s, draws: s.draws + 1 }));
        } else {
          soundEngine.playSfx('click', muted);
        }
        setTurn('X');
      }, 300);
    }
  };

  const p1Label = inviteSession ? `${inviteSession.hostName} (X)` : 'Player 1 (X)';
  const p2Label =
    mode === 'ai'
      ? 'Cyber AI (O)'
      : inviteSession
        ? `${inviteSession.guestName || 'Friend'} (O)`
        : 'Player 2 (O)';

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#100d1c] p-4 select-none">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[380px] mb-3 gap-2 text-xs font-mono-code">
        <div className="flex gap-2">
          <span className="px-2.5 py-1 rounded bg-[#ff4d2a]/20 text-[#ff6b4a] font-bold">
            {p1Label}: {scores.x}
          </span>
          <span className="px-2.5 py-1 rounded bg-[#2ce8f5]/20 text-[#2ce8f5] font-bold">
            {p2Label}: {scores.o}
          </span>
        </div>
        <div className="flex gap-1.5">
          {!inviteSession && (
            <>
              <button
                onClick={() => { setMode('ai'); reset(false); }}
                className={`px-2.5 py-1 rounded cursor-pointer ${mode === 'ai' ? 'bg-[#ff4d2a] text-white font-bold' : 'bg-white/10 text-white/75'}`}
              >
                vs AI
              </button>
              <button
                onClick={() => { setMode('2p'); reset(false); }}
                className={`px-2.5 py-1 rounded cursor-pointer ${mode === '2p' ? 'bg-[#ff4d2a] text-white font-bold' : 'bg-white/10 text-white/75'}`}
              >
                2P
              </button>
            </>
          )}
          <button onClick={() => reset(true)} className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer">
            Reset
          </button>
        </div>
      </div>

      {inviteSession && (
        <div className="mb-3 px-3 py-1 rounded-full bg-white/8 text-[11px] font-mono-code text-[#c6ff3d]">
          {peerConnected
            ? `Live Sync Connected • You are ${inviteSession.role === 'host' ? 'X' : 'O'}`
            : `Room ${inviteSession.roomCode} • Play locally or open invite link in another tab`}
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 bg-[#1a1430] p-4 rounded-3xl border border-white/10 shadow-2xl">
        {board.map((cell, idx) => {
          const isWin = result.line?.includes(idx);
          return (
            <button
              key={idx}
              onClick={() => playCell(idx)}
              className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl text-5xl font-display font-black flex items-center justify-center transition-all cursor-pointer ${
                isWin
                  ? 'bg-[#c6ff3d]/25 ring-2 ring-[#c6ff3d] scale-105'
                  : 'bg-[#110d20] hover:bg-[#221b3d]'
              } ${cell === 'X' ? 'text-[#ff4d2a]' : 'text-[#2ce8f5]'}`}
            >
              {cell}
            </button>
          );
        })}
      </div>

      <div className="mt-4 text-sm font-display font-bold text-white">
        {result.winner === ''
          ? `${turn === 'X' ? p1Label : p2Label}'s Turn`
          : result.winner === 'draw'
            ? "It's a Draw!"
            : `${result.winner === 'X' ? p1Label : p2Label} Wins!`}
      </div>
    </div>
  );
};
