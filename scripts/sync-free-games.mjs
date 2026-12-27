import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../src/data/freeGamesCatalog.json');

const CATEGORIES = [
  { id: 1, label: 'Action' },
  { id: 2, label: 'Racing' },
  { id: 3, label: 'Arcade' },
  { id: 4, label: 'Puzzle' },
  { id: 5, label: 'Shooting' },
  { id: 6, label: 'Sports' },
  { id: 7, label: 'Adventure' },
  { id: 16, label: 'Multiplayer' },
];

function inferDuration(cat, tags) {
  const t = (tags || '').toLowerCase();
  if (t.includes('endless') || t.includes('hypercasual') || cat === 'Arcade') return '1-min';
  if (cat === 'Adventure' || cat === 'Puzzle' || t.includes('strategy')) return 'deep';
  return '5-min';
}

function inferControls(instructions, tags) {
  const s = `${instructions || ''} ${tags || ''}`.toLowerCase();
  const controls = [];
  if (s.includes('mouse') || s.includes('click') || s.includes('drag') || s.includes('tap')) controls.push('mouse');
  if (s.includes('key') || s.includes('arrow') || s.includes('wasd') || s.includes('space')) controls.push('keyboard');
  if (s.includes('touch') || s.includes('mobile') || s.includes('swipe') || s.includes('tap')) controls.push('touch');
  if (s.includes('2 player') || s.includes('2player') || s.includes('multiplayer')) controls.push('2-player');
  if (controls.length === 0) controls.push('mouse', 'keyboard');
  return [...new Set(controls)];
}

async function fetchCategory(catId, count = 10) {
  const url = `https://gamemonetize.com/feed.php?format=0&category=${catId}&num=${count}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for category ${catId}`);
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

async function main() {
  const seen = new Set();
  const games = [];

  for (const cat of CATEGORIES) {
    try {
      const items = await fetchCategory(cat.id, 10);
      for (const raw of items) {
        if (!raw?.id || !raw?.url || !raw?.thumb || seen.has(raw.id)) continue;
        seen.add(raw.id);
        const tagList = String(raw.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 6);

        const cleanCategory = raw.category && raw.category !== 'Other' ? raw.category : cat.label;
        const seedNum = Number(raw.id) || games.length * 137;
        const rating = Number((4.1 + ((seedNum % 85) / 100)).toFixed(1));
        const plays = 12000 + ((seedNum * 97) % 480000);

        games.push({
          id: `gm-${raw.id}`,
          title: String(raw.title || 'Arcade Game').trim(),
          description: String(raw.description || '').trim(),
          instructions: String(raw.instructions || 'Use Mouse or Keyboard to play.').trim(),
          category: cleanCategory,
          tags: tagList,
          thumb: raw.thumb,
          embedUrl: raw.url,
          width: Number(raw.width) || 960,
          height: Number(raw.height) || 540,
          source: 'web',
          isOriginal: false,
          adFree: false,
          duration: inferDuration(cleanCategory, raw.tags),
          controls: inferControls(raw.instructions, raw.tags),
          rating,
          plays,
          featured: false,
        });
      }
      console.log(`Fetched ${cat.label}: total ${games.length}`);
    } catch (err) {
      console.warn(`Failed category ${cat.label}:`, err.message);
    }
  }

  // Fallback general fetch if categories returned sparse results
  if (games.length < 30) {
    try {
      const res = await fetch('https://gamemonetize.com/feed.php?format=0&num=60');
      const items = await res.json();
      for (const raw of items) {
        if (!raw?.id || !raw?.url || !raw?.thumb || seen.has(raw.id)) continue;
        seen.add(raw.id);
        const tagList = String(raw.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 6);
        const seedNum = Number(raw.id) || games.length * 137;
        games.push({
          id: `gm-${raw.id}`,
          title: String(raw.title || 'Arcade Game').trim(),
          description: String(raw.description || '').trim(),
          instructions: String(raw.instructions || 'Use Mouse or Keyboard to play.').trim(),
          category: raw.category || 'Arcade',
          tags: tagList,
          thumb: raw.thumb,
          embedUrl: raw.url,
          width: Number(raw.width) || 960,
          height: Number(raw.height) || 540,
          source: 'web',
          isOriginal: false,
          adFree: false,
          duration: inferDuration(raw.category || 'Arcade', raw.tags),
          controls: inferControls(raw.instructions, raw.tags),
          rating: Number((4.1 + ((seedNum % 85) / 100)).toFixed(1)),
          plays: 12000 + ((seedNum * 97) % 480000),
          featured: false,
        });
      }
    } catch (err) {
      console.warn('Fallback fetch failed:', err.message);
    }
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(games.slice(0, 60), null, 2), 'utf8');
  console.log(`Saved ${Math.min(games.length, 60)} free games to ${outPath}`);
}

main();
