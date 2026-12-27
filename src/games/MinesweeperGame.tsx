import React, { useEffect, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

const PRESETS = {
  easy: { rows: 9, cols: 9, mines: 10, label: 'Easy 9×9' },
  medium: { rows: 12, cols: 14, mines: 26, label: 'Med 12×14' },
  hard: { rows: 14, cols: 18, mines: 45, label: 'Hard 14×18' },
};

type PresetKey = keyof typeof PRESETS;

function makeEmpty(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, adjacent: 0 }))
  );
}

function populateMines(grid: Cell[][], mines: number, safeR: number, safeC: number): Cell[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const next = grid.map((row) => row.map((cell) => ({ ...cell })));
  let placed = 0;
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);
    if (next[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
    next[r][c].mine = true;
    placed++;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && next[nr][nc].mine) count++;
        }
      }
      next[r][c].adjacent = count;
    }
  }
  return next;
}

const NUM_COLORS = ['', 'text-[#38bdf8]', 'text-[#c6ff3d]', 'text-[#ff5d3a]', 'text-[#a855f7]', 'text-[#ffb020]', 'text-[#2ce8f5]', 'text-white', 'text-white/60'];

export const MinesweeperGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver }) => {
  const [preset, setPreset] = useState<PresetKey>('easy');
  const [grid, setGrid] = useState<Cell[][]>(() => makeEmpty(9, 9));
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const cfg = PRESETS[preset];

  const reset = (nextPreset: PresetKey = preset) => {
    const c = PRESETS[nextPreset];
    setPreset(nextPreset);
    setGrid(makeEmpty(c.rows, c.cols));
    setStarted(false);
    setStatus('playing');
    setSeconds(0);
    soundEngine.playSfx('click', muted);
  };

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [started, status]);

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    if (flagMode) {
      toggleFlag(r, c);
      return;
    }
    let work = grid.map((row) => row.map((cell) => ({ ...cell })));
    if (!started) {
      work = populateMines(work, cfg.mines, r, c);
      setStarted(true);
    }
    const cell = work[r][c];
    if (cell.revealed || cell.flagged) return;

    if (cell.mine) {
      work.forEach((row) => row.forEach((cl) => { if (cl.mine) cl.revealed = true; }));
      setGrid(work);
      setStatus('lost');
      soundEngine.playSfx('gameover', muted);
      onGameOver?.(0, { won: false });
      return;
    }

    const queue: [number, number][] = [[r, c]];
    while (queue.length > 0) {
      const [cr, cc] = queue.shift()!;
      const cur = work[cr][cc];
      if (cur.revealed || cur.flagged) continue;
      cur.revealed = true;
      if (cur.adjacent === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < cfg.rows && nc >= 0 && nc < cfg.cols && !work[nr][nc].revealed) {
              queue.push([nr, nc]);
            }
          }
        }
      }
    }

    const safeLeft = work.flat().filter((cl) => !cl.mine && !cl.revealed).length;
    setGrid(work);
    if (safeLeft === 0) {
      setStatus('won');
      const base = preset === 'hard' ? 600 : preset === 'medium' ? 350 : 180;
      const finalScore = Math.max(100, base - seconds);
      soundEngine.playSfx('win', muted);
      onScore?.(finalScore);
      onGameOver?.(finalScore, { won: true });
    } else {
      soundEngine.playSfx('click', muted);
    }
  };

  const toggleFlag = (r: number, c: number, e?: React.MouseEvent) => {
    e?.preventDefault();
    if (status !== 'playing') return;
    setGrid((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) =>
          ri === r && ci === c && !cell.revealed ? { ...cell, flagged: !cell.flagged } : cell
        )
      )
    );
    soundEngine.playSfx('click', muted);
  };

  const flaggedCount = grid.flat().filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#0d121a] p-3 select-none overflow-auto">
      <div className="flex flex-wrap items-center justify-between w-full max-w-[680px] mb-3 gap-2 text-xs font-mono-code">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#ff5d3a] font-bold">💣 {cfg.mines - flaggedCount}</span>
          <span className="px-2.5 py-1 rounded bg-white/5 text-[#2ce8f5]">⏱ {seconds}s</span>
          <button
            onClick={() => setFlagMode((f) => !f)}
            className={`px-2.5 py-1 rounded cursor-pointer ${flagMode ? 'bg-[#ffb020] text-black font-bold' : 'bg-white/10 text-white'}`}
          >
            🚩 Flag Mode: {flagMode ? 'ON' : 'OFF'}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {(Object.keys(PRESETS) as PresetKey[]).map((k) => (
            <button
              key={k}
              onClick={() => reset(k)}
              className={`px-2.5 py-1 rounded cursor-pointer ${preset === k ? 'bg-[#2ce8f5] text-black font-bold' : 'bg-white/10 text-white/75'}`}
            >
              {PRESETS[k].label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="grid gap-1 bg-[#161f2e] p-2.5 rounded-xl border border-white/10 shadow-2xl"
        style={{ gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              onClick={() => reveal(r, c)}
              onContextMenu={(e) => toggleFlag(r, c, e)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md text-xs sm:text-sm font-bold flex items-center justify-center transition cursor-pointer ${
                cell.revealed
                  ? cell.mine
                    ? 'bg-[#ff5d3a] text-black'
                    : 'bg-[#0e1520] border border-white/5'
                  : 'bg-[#263449] hover:bg-[#31445f] border-b-2 border-black/40'
              } ${NUM_COLORS[cell.adjacent] || ''}`}
            >
              {cell.revealed ? (cell.mine ? '💣' : cell.adjacent || '') : cell.flagged ? '🚩' : ''}
            </button>
          ))
        )}
      </div>

      {status !== 'playing' && (
        <div className="mt-3 flex items-center gap-3">
          <span className={`font-display font-bold text-sm ${status === 'won' ? 'text-[#c6ff3d]' : 'text-[#ff5d3a]'}`}>
            {status === 'won' ? `SECTOR CLEARED IN ${seconds}s!` : 'MINE DETONATED!'}
          </span>
          <button onClick={() => reset(preset)} className="px-4 py-1.5 rounded-lg bg-[#2ce8f5] text-black font-bold text-xs cursor-pointer">
            New Grid
          </button>
        </div>
      )}
    </div>
  );
};
