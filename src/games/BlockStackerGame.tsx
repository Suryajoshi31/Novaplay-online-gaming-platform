import React, { useEffect, useRef, useState } from 'react';
import { NativeGameProps } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const COLS = 10;
const ROWS = 20;
const CELL = 24;

const SHAPES = [
  { color: '#2ce8f5', matrix: [[1, 1, 1, 1]] }, // I
  { color: '#ffb020', matrix: [[1, 1], [1, 1]] }, // O
  { color: '#a855f7', matrix: [[0, 1, 0], [1, 1, 1]] }, // T
  { color: '#c6ff3d', matrix: [[0, 1, 1], [1, 1, 0]] }, // S
  { color: '#ff5d3a', matrix: [[1, 1, 0], [0, 1, 1]] }, // Z
  { color: '#3b82f6', matrix: [[1, 0, 0], [1, 1, 1]] }, // J
  { color: '#ff3b8b', matrix: [[0, 0, 1], [1, 1, 1]] }, // L
];

function rotate(m: number[][]): number[][] {
  return m[0].map((_, i) => m.map((r) => r[i]).reverse());
}

export const BlockStackerGame: React.FC<NativeGameProps> = ({ muted, onScore, onGameOver, canvasRef }) => {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const cRef = canvasRef || localRef;
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [hud, setHud] = useState({ score: 0, lines: 0, level: 1 });

  const stateRef = useRef({
    status: 'ready' as 'ready' | 'playing' | 'over',
    grid: Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null)),
    piece: { x: 3, y: 0, matrix: SHAPES[0].matrix, color: SHAPES[0].color, idx: 0 },
    nextIdx: 1,
    holdIdx: null as number | null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
  });

  const randomIdx = () => Math.floor(Math.random() * SHAPES.length);

  const collides = (grid: (string | null)[][], matrix: number[][], px: number, py: number) => {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const nx = px + c;
        const ny = py + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && grid[ny][nx]) return true;
      }
    }
    return false;
  };

  const spawn = (idx?: number) => {
    const st = stateRef.current;
    const chosen = idx !== undefined ? idx : st.nextIdx;
    if (idx === undefined) st.nextIdx = randomIdx();
    const sh = SHAPES[chosen];
    const p = { x: Math.floor((COLS - sh.matrix[0].length) / 2), y: 0, matrix: sh.matrix, color: sh.color, idx: chosen };
    st.piece = p;
    st.canHold = true;
    if (collides(st.grid, p.matrix, p.x, p.y)) {
      st.status = 'over';
      setStatus('over');
      soundEngine.playSfx('gameover', muted);
      onGameOver?.(st.score);
    }
  };

  const lockAndClear = () => {
    const st = stateRef.current;
    const { piece, grid } = st;
    piece.matrix.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v && piece.y + r >= 0) grid[piece.y + r][piece.x + c] = piece.color;
      })
    );

    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (grid[r].every((cell) => cell !== null)) {
        grid.splice(r, 1);
        grid.unshift(Array<string | null>(COLS).fill(null));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] * st.level;
      st.score += pts;
      st.lines += cleared;
      st.level = 1 + Math.floor(st.lines / 10);
      onScore?.(st.score);
      soundEngine.playSfx(cleared >= 4 ? 'win' : 'combo', muted);
    } else {
      st.score += 10;
      soundEngine.playSfx('click', muted);
    }
    setHud({ score: st.score, lines: st.lines, level: st.level });
    spawn();
  };

  const start = () => {
    const st = stateRef.current;
    st.grid = Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null));
    st.score = 0;
    st.lines = 0;
    st.level = 1;
    st.holdIdx = null;
    st.nextIdx = randomIdx();
    st.status = 'playing';
    spawn(randomIdx());
    setStatus('playing');
    setHud({ score: 0, lines: 0, level: 1 });
  };

  const moveX = (dx: number) => {
    const st = stateRef.current;
    if (st.status !== 'playing') return;
    if (!collides(st.grid, st.piece.matrix, st.piece.x + dx, st.piece.y)) {
      st.piece.x += dx;
    }
  };

  const rotatePiece = () => {
    const st = stateRef.current;
    if (st.status !== 'playing') return;
    const rot = rotate(st.piece.matrix);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(st.grid, rot, st.piece.x + kick, st.piece.y)) {
        st.piece.matrix = rot;
        st.piece.x += kick;
        soundEngine.playSfx('click', muted);
        return;
      }
    }
  };

  const hardDrop = () => {
    const st = stateRef.current;
    if (st.status !== 'playing') return;
    while (!collides(st.grid, st.piece.matrix, st.piece.x, st.piece.y + 1)) {
      st.piece.y += 1;
      st.score += 2;
    }
    lockAndClear();
  };

  const holdPiece = () => {
    const st = stateRef.current;
    if (st.status !== 'playing' || !st.canHold) return;
    const prev = st.holdIdx;
    st.holdIdx = st.piece.idx;
    if (prev !== null) {
      spawn(prev);
    } else {
      spawn();
    }
    st.canHold = false;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') moveX(-1);
      else if (k === 'arrowright' || k === 'd') moveX(1);
      else if (k === 'arrowup' || k === 'w' || k === 'x') rotatePiece();
      else if (k === 'arrowdown' || k === 's') {
        const st = stateRef.current;
        if (st.status === 'playing' && !collides(st.grid, st.piece.matrix, st.piece.x, st.piece.y + 1)) {
          st.piece.y += 1;
        }
      } else if (k === ' ') hardDrop();
      else if (k === 'c') holdPiece();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [muted]);

  useEffect(() => {
    let raf = 0;
    let lastDrop = performance.now();

    const loop = (now: number) => {
      const st = stateRef.current;
      const dropMs = Math.max(110, 620 - (st.level - 1) * 55);
      if (st.status === 'playing' && now - lastDrop > dropMs) {
        lastDrop = now;
        if (!collides(st.grid, st.piece.matrix, st.piece.x, st.piece.y + 1)) {
          st.piece.y += 1;
        } else {
          lockAndClear();
        }
      }

      const canvas = cRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#090e1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const ox = 110;
        const oy = 12;

        // Board background
        ctx.fillStyle = '#111829';
        ctx.fillRect(ox, oy, COLS * CELL, ROWS * CELL);
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        for (let r = 0; r <= ROWS; r++) {
          ctx.beginPath();
          ctx.moveTo(ox, oy + r * CELL);
          ctx.lineTo(ox + COLS * CELL, oy + r * CELL);
          ctx.stroke();
        }
        for (let c = 0; c <= COLS; c++) {
          ctx.beginPath();
          ctx.moveTo(ox + c * CELL, oy);
          ctx.lineTo(ox + c * CELL, oy + ROWS * CELL);
          ctx.stroke();
        }

        // Settled cells
        st.grid.forEach((row, r) =>
          row.forEach((col, c) => {
            if (!col) return;
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.roundRect(ox + c * CELL + 2, oy + r * CELL + 2, CELL - 4, CELL - 4, 4);
            ctx.fill();
          })
        );

        // Ghost & active piece
        if (st.status === 'playing') {
          let gy = st.piece.y;
          while (!collides(st.grid, st.piece.matrix, st.piece.x, gy + 1)) gy++;

          st.piece.matrix.forEach((row, r) =>
            row.forEach((v, c) => {
              if (!v) return;
              ctx.strokeStyle = st.piece.color;
              ctx.globalAlpha = 0.3;
              ctx.strokeRect(ox + (st.piece.x + c) * CELL + 3, oy + (gy + r) * CELL + 3, CELL - 6, CELL - 6);
              ctx.globalAlpha = 1;
              ctx.fillStyle = st.piece.color;
              ctx.beginPath();
              ctx.roundRect(ox + (st.piece.x + c) * CELL + 2, oy + (st.piece.y + r) * CELL + 2, CELL - 4, CELL - 4, 4);
              ctx.fill();
            })
          );
        }

        // Side panels: HOLD & NEXT
        const drawMini = (label: string, idx: number | null, x: number, y: number) => {
          ctx.fillStyle = 'rgba(255,255,255,0.05)';
          ctx.beginPath();
          ctx.roundRect(x, y, 88, 92, 10);
          ctx.fill();
          ctx.fillStyle = '#9aa4b6';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(label, x + 12, y + 20);
          if (idx !== null) {
            const sh = SHAPES[idx];
            ctx.fillStyle = sh.color;
            sh.matrix.forEach((row, r) =>
              row.forEach((v, c) => {
                if (v) ctx.fillRect(x + 14 + c * 15, y + 36 + r * 15, 13, 13);
              })
            );
          }
        };

        drawMini('HOLD (C)', st.holdIdx, 12, 16);
        drawMini('NEXT', st.nextIdx, ox + COLS * CELL + 14, 16);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [muted, cRef]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#090e1a] p-3 select-none">
      <div className="flex items-center justify-between w-full max-w-[464px] mb-2 text-xs font-mono-code">
        <span className="px-2.5 py-1 rounded bg-white/5 text-[#38bdf8] font-bold">SCORE: {hud.score}</span>
        <span className="px-2.5 py-1 rounded bg-white/5 text-[#c6ff3d]">LINES: {hud.lines}</span>
        <span className="px-2.5 py-1 rounded bg-white/5 text-[#ffb020]">LVL {hud.level}</span>
      </div>

      <div className="relative w-full max-w-[464px]">
        <canvas ref={cRef} width={464} height={504} className="w-full h-auto rounded-xl border border-white/10 block" />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/72 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-center p-4">
            <div className="text-2xl font-display font-bold text-white mb-1">
              {status === 'ready' ? 'BLOCK STACKER DX' : 'STACK OVERFLOW'}
            </div>
            <p className="text-sm text-white/70 mb-4 max-w-xs">
              {status === 'over' ? `Score: ${hud.score} • ${hud.lines} Lines` : 'Arrows to move/rotate, Space for Hard Drop, C to Hold.'}
            </p>
            <button onClick={start} className="px-6 py-2.5 rounded-xl bg-[#38bdf8] text-black font-bold text-sm cursor-pointer">
              {status === 'over' ? 'Play Again' : 'Start Stacking'}
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-2 sm:hidden">
        <button onClick={() => moveX(-1)} className="px-3 py-2 rounded-lg bg-white/10 text-white text-xs">◀</button>
        <button onClick={rotatePiece} className="px-3 py-2 rounded-lg bg-white/10 text-white text-xs">↻</button>
        <button onClick={() => moveX(1)} className="px-3 py-2 rounded-lg bg-white/10 text-white text-xs">▶</button>
        <button onClick={hardDrop} className="px-3 py-2 rounded-lg bg-[#38bdf8] text-black font-bold text-xs">DROP</button>
      </div>
    </div>
  );
};
