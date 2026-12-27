import React, { useCallback, useEffect, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

type Board = number[][];

function emptyBoard(): Board {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(board: Board): Board {
  const next = board.map((r) => [...r]);
  const empty: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return next;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nonZero[i]);
    }
  }
  while (out.length < 4) out.push(0);
  const moved = out.some((v, idx) => v !== row[idx]);
  return { row: out, gained, moved };
}

function rotateCW(b: Board): Board {
  return b[0].map((_, c) => b.map((row) => row[c]).reverse());
}

function hasMoves(b: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (b[r][c] === 0) return true;
      if (r < 3 && b[r][c] === b[r + 1][c]) return true;
      if (c < 3 && b[r][c] === b[r][c + 1]) return true;
    }
  }
  return false;
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-white/[0.04] text-transparent',
  2: 'bg-[#1e2636] text-[#f4f7fb]',
  4: 'bg-[#28344a] text-[#f4f7fb]',
  8: 'bg-[#ff7a3d] text-white',
  16: 'bg-[#ff5d3a] text-white',
  32: 'bg-[#ff3b8b] text-white',
  64: 'bg-[#d946ef] text-white',
  128: 'bg-[#ffb020] text-black',
  256: 'bg-[#facc15] text-black',
  512: 'bg-[#c6ff3d] text-black',
  1024: 'bg-[#2ce8f5] text-black',
  2048: 'bg-gradient-to-br from-[#c6ff3d] to-[#2ce8f5] text-black shadow-[0_0_24px_rgba(198,255,61,0.65)]',
};

export const Game2048: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver }) => {
  const [board, setBoard] = useState<Board>(() => addRandomTile(addRandomTile(emptyBoard())));
  const [prevState, setPrevState] = useState<{ board: Board; score: number } | null>(null);
  const [score, setScore] = useState(0);
  const [won2048, setWon2048] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const reset = useCallback(() => {
    setBoard(addRandomTile(addRandomTile(emptyBoard())));
    setPrevState(null);
    setScore(0);
    setWon2048(false);
    setGameOver(false);
    soundEngine.playSfx('click', muted);
  }, [muted]);

  const move = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (gameOver) return;
      const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
      let work = board.map((r) => [...r]);
      for (let i = 0; i < rotations; i++) work = rotateCW(work);

      let totalGained = 0;
      let anyMoved = false;
      const slid = work.map((row) => {
        const res = slideRowLeft(row);
        totalGained += res.gained;
        if (res.moved) anyMoved = true;
        return res.row;
      });

      if (!anyMoved) return;

      let restored = slid;
      for (let i = 0; i < (4 - rotations) % 4; i++) restored = rotateCW(restored);
      const nextBoard = addRandomTile(restored);
      const nextScore = score + totalGained;

      setPrevState({ board, score });
      setBoard(nextBoard);
      setScore(nextScore);
      if (totalGained > 0) {
        onScore?.(nextScore);
        soundEngine.playSfx(totalGained >= 64 ? 'combo' : 'score', muted);
      } else {
        soundEngine.playSfx('click', muted);
      }

      if (!won2048 && nextBoard.some((r) => r.some((v) => v >= 2048))) {
        setWon2048(true);
        soundEngine.playSfx('win', muted);
      }

      if (!hasMoves(nextBoard)) {
        setGameOver(true);
        soundEngine.playSfx('gameover', muted);
        onGameOver?.(nextScore);
      }
    },
    [board, gameOver, muted, onGameOver, onScore, score, won2048]
  );

  const undo = useCallback(() => {
    if (!prevState) return;
    setBoard(prevState.board);
    setScore(prevState.score);
    setGameOver(false);
    setPrevState(null);
    soundEngine.playSfx('click', muted);
  }, [muted, prevState]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (k === 'arrowleft' || k === 'a') move('left');
      else if (k === 'arrowright' || k === 'd') move('right');
      else if (k === 'arrowup' || k === 'w') move('up');
      else if (k === 'arrowdown' || k === 's') move('down');
      else if (k === 'z') undo();
      else if (k === 'r') reset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, reset, undo]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0b0f17] p-4 select-none">
      <div className="flex items-center justify-between w-full max-w-[400px] mb-3">
        <div>
          <div className="text-xs font-mono-code text-white/50">SCORE</div>
          <div className="text-2xl font-display font-bold text-[#ffb020]">{score.toLocaleString()}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={undo}
            disabled={!prevState}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 disabled:opacity-35 text-xs font-semibold text-white cursor-pointer transition"
          >
            Undo (Z)
          </button>
          <button
            onClick={reset}
            className="px-3.5 py-1.5 rounded-lg bg-[#ffb020] text-black text-xs font-bold hover:brightness-110 cursor-pointer transition"
          >
            New Game
          </button>
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-[#121824] p-3 rounded-2xl border border-white/10 grid grid-cols-4 gap-2.5 shadow-2xl">
        {board.flat().map((val, idx) => (
          <div
            key={idx}
            className={`rounded-xl flex items-center justify-center font-display font-extrabold transition-all duration-150 ${
              val >= 1024 ? 'text-2xl' : val >= 128 ? 'text-3xl' : 'text-4xl'
            } ${TILE_COLORS[val] || 'bg-[#c6ff3d] text-black'}`}
          >
            {val || ''}
          </div>
        ))}

        {gameOver && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">No Moves Left!</div>
            <div className="text-sm text-white/70 mb-4">Final Score: {score.toLocaleString()}</div>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-xl bg-[#ffb020] text-black font-bold text-sm cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button onClick={() => move('left')} className="px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer">◀ Left</button>
        <button onClick={() => move('up')} className="px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer">▲ Up</button>
        <button onClick={() => move('down')} className="px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer">▼ Down</button>
        <button onClick={() => move('right')} className="px-3.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-white cursor-pointer">▶ Right</button>
      </div>
    </div>
  );
};
