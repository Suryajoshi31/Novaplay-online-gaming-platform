import { OriginalGameKey } from '../types/game';

interface ArtSpec {
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  badge: string;
  svgInner: string;
}

const ART_SPECS: Record<OriginalGameKey, ArtSpec> = {
  'neon-snake': {
    bg1: '#071c16',
    bg2: '#0c2e23',
    accent: '#c6ff3d',
    accent2: '#2ce8f5',
    badge: 'TURBO ARCADE',
    svgInner: `
      <path d="M90 250 H190 V160 H310 V220 H390" stroke="#c6ff3d" stroke-width="28" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="390" cy="220" r="16" fill="#09130f"/>
      <circle cx="396" cy="214" r="4" fill="#c6ff3d"/>
      <circle cx="396" cy="226" r="4" fill="#c6ff3d"/>
      <circle cx="430" cy="130" r="18" fill="#ff5d3a"/>
      <circle cx="430" cy="130" r="30" fill="#ff5d3a" opacity="0.24"/>
    `,
  },
  '2048-volt': {
    bg1: '#1a1207',
    bg2: '#2b1b0a',
    accent: '#ffb020',
    accent2: '#ff5d3a',
    badge: 'LOGIC PUZZLE',
    svgInner: `
      <rect x="130" y="75" width="115" height="115" rx="18" fill="#ffb020"/>
      <text x="187" y="148" text-anchor="middle" fill="#140d05" font-size="44" font-weight="800" font-family="sans-serif">2048</text>
      <rect x="262" y="75" width="115" height="115" rx="18" fill="#ff5d3a"/>
      <text x="319" y="148" text-anchor="middle" fill="#fff" font-size="44" font-weight="800" font-family="sans-serif">512</text>
      <rect x="130" y="205" width="115" height="115" rx="18" fill="#2e2438" stroke="#ffb020" stroke-width="3"/>
      <text x="187" y="278" text-anchor="middle" fill="#ffb020" font-size="44" font-weight="800" font-family="sans-serif">128</text>
      <rect x="262" y="205" width="115" height="115" rx="18" fill="#c6ff3d"/>
      <text x="319" y="278" text-anchor="middle" fill="#0c1014" font-size="44" font-weight="800" font-family="sans-serif">64</text>
    `,
  },
  'space-swarm': {
    bg1: '#070b1f',
    bg2: '#151238',
    accent: '#2ce8f5',
    accent2: '#ff3b8b',
    badge: 'WAVE SHOOTER',
    svgInner: `
      <polygon points="256,245 218,320 256,300 294,320" fill="#2ce8f5"/>
      <rect x="252" y="160" width="8" height="65" rx="4" fill="#c6ff3d"/>
      <polygon points="150,110 185,110 200,145 135,145" fill="#ff3b8b"/>
      <polygon points="240,85 275,85 290,120 225,120" fill="#ffb020"/>
      <polygon points="330,115 365,115 380,150 315,150" fill="#ff3b8b"/>
      <circle cx="110" cy="70" r="3" fill="#fff" opacity="0.7"/>
      <circle cx="420" cy="90" r="4" fill="#2ce8f5" opacity="0.8"/>
      <circle cx="385" cy="240" r="3" fill="#fff" opacity="0.5"/>
    `,
  },
  'brick-pulse': {
    bg1: '#140c1f',
    bg2: '#231338',
    accent: '#ff5d3a',
    accent2: '#c6ff3d',
    badge: 'NEON BREAKOUT',
    svgInner: `
      <rect x="70" y="75" width="82" height="28" rx="8" fill="#ff5d3a"/>
      <rect x="164" y="75" width="82" height="28" rx="8" fill="#ffb020"/>
      <rect x="258" y="75" width="82" height="28" rx="8" fill="#c6ff3d"/>
      <rect x="352" y="75" width="82" height="28" rx="8" fill="#2ce8f5"/>
      <rect x="116" y="116" width="82" height="28" rx="8" fill="#ff3b8b"/>
      <rect x="304" y="116" width="82" height="28" rx="8" fill="#a855f7"/>
      <circle cx="256" cy="205" r="14" fill="#fff"/>
      <rect x="180" y="305" width="152" height="20" rx="10" fill="#2ce8f5"/>
    `,
  },
  'block-stacker': {
    bg1: '#0a1224',
    bg2: '#13223e',
    accent: '#38bdf8',
    accent2: '#c6ff3d',
    badge: 'TETROMINO DX',
    svgInner: `
      <rect x="150" y="250" width="44" height="44" rx="8" fill="#38bdf8"/>
      <rect x="198" y="250" width="44" height="44" rx="8" fill="#38bdf8"/>
      <rect x="246" y="250" width="44" height="44" rx="8" fill="#38bdf8"/>
      <rect x="294" y="250" width="44" height="44" rx="8" fill="#ff5d3a"/>
      <rect x="294" y="202" width="44" height="44" rx="8" fill="#ff5d3a"/>
      <rect x="198" y="115" width="44" height="44" rx="8" fill="#c6ff3d"/>
      <rect x="246" y="115" width="44" height="44" rx="8" fill="#c6ff3d"/>
      <rect x="246" y="163" width="44" height="44" rx="8" fill="#c6ff3d"/>
      <rect x="294" y="163" width="44" height="44" rx="8" fill="#c6ff3d" opacity="0.35"/>
    `,
  },
  'flappy-orbit': {
    bg1: '#081b29',
    bg2: '#0f3447',
    accent: '#2ce8f5',
    accent2: '#ffb020',
    badge: 'REFLEX RUN',
    svgInner: `
      <rect x="290" y="0" width="66" height="140" rx="10" fill="#17b890"/>
      <rect x="290" y="250" width="66" height="150" rx="10" fill="#17b890"/>
      <circle cx="170" cy="195" r="30" fill="#ffb020"/>
      <circle cx="182" cy="187" r="7" fill="#fff"/>
      <circle cx="184" cy="187" r="3.5" fill="#111"/>
      <polygon points="198,195 218,202 198,209" fill="#ff5d3a"/>
      <path d="M80 210 Q120 195 140 195" stroke="#2ce8f5" stroke-width="6" stroke-dasharray="10 8" fill="none"/>
    `,
  },
  'cyber-runner': {
    bg1: '#180a1d',
    bg2: '#2d1236',
    accent: '#ff3b8b',
    accent2: '#c6ff3d',
    badge: 'ENDLESS SPRINT',
    svgInner: `
      <line x1="0" y1="300" x2="512" y2="300" stroke="#ff3b8b" stroke-width="6"/>
      <rect x="115" y="190" width="48" height="68" rx="12" fill="#c6ff3d"/>
      <circle cx="139" cy="168" r="18" fill="#c6ff3d"/>
      <polygon points="340,300 375,215 410,300" fill="#ff5d3a"/>
      <rect x="240" y="140" width="54" height="22" rx="11" fill="#2ce8f5"/>
    `,
  },
  'aim-pulse': {
    bg1: '#120b0d',
    bg2: '#281217',
    accent: '#ff5d3a',
    accent2: '#c6ff3d',
    badge: 'PRECISION LAB',
    svgInner: `
      <circle cx="256" cy="192" r="95" stroke="#ff5d3a" stroke-width="8" fill="none" opacity="0.4"/>
      <circle cx="256" cy="192" r="62" stroke="#ff5d3a" stroke-width="8" fill="none" opacity="0.75"/>
      <circle cx="256" cy="192" r="28" fill="#c6ff3d"/>
      <line x1="256" y1="70" x2="256" y2="314" stroke="#fff" stroke-width="3" opacity="0.5"/>
      <line x1="134" y1="192" x2="378" y2="192" stroke="#fff" stroke-width="3" opacity="0.5"/>
    `,
  },
  minesweeper: {
    bg1: '#0e141c',
    bg2: '#1b2636',
    accent: '#2ce8f5',
    accent2: '#ff5d3a',
    badge: 'TACTICAL GRID',
    svgInner: `
      <rect x="130" y="80" width="76" height="76" rx="12" fill="#223146"/>
      <text x="168" y="132" text-anchor="middle" fill="#2ce8f5" font-size="40" font-weight="800" font-family="sans-serif">1</text>
      <rect x="218" y="80" width="76" height="76" rx="12" fill="#223146"/>
      <text x="256" y="132" text-anchor="middle" fill="#c6ff3d" font-size="40" font-weight="800" font-family="sans-serif">2</text>
      <rect x="306" y="80" width="76" height="76" rx="12" fill="#ff5d3a"/>
      <circle cx="344" cy="118" r="18" fill="#12161e"/>
      <rect x="130" y="168" width="76" height="76" rx="12" fill="#2d3f59"/>
      <rect x="218" y="168" width="76" height="76" rx="12" fill="#223146"/>
      <text x="256" y="220" text-anchor="middle" fill="#ffb020" font-size="40" font-weight="800" font-family="sans-serif">3</text>
      <rect x="306" y="168" width="76" height="76" rx="12" fill="#2d3f59"/>
    `,
  },
  'pong-duel': {
    bg1: '#07131a',
    bg2: '#0f2533',
    accent: '#c6ff3d',
    accent2: '#ff3b8b',
    badge: '1P / 2P LOCAL',
    svgInner: `
      <line x1="256" y1="40" x2="256" y2="344" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 14" opacity="0.25"/>
      <rect x="78" y="120" width="22" height="125" rx="11" fill="#c6ff3d"/>
      <rect x="412" y="155" width="22" height="125" rx="11" fill="#ff3b8b"/>
      <circle cx="275" cy="175" r="16" fill="#fff"/>
      <circle cx="242" cy="190" r="11" fill="#2ce8f5" opacity="0.45"/>
    `,
  },
  'connect-4': {
    bg1: '#0c1229',
    bg2: '#1a244f',
    accent: '#ffb020',
    accent2: '#ff4d4d',
    badge: '1P / 2P BOARD',
    svgInner: `
      <rect x="106" y="74" width="300" height="236" rx="22" fill="#21357a" stroke="#60a5fa" stroke-width="4"/>
      <circle cx="166" cy="134" r="24" fill="#0d1329"/>
      <circle cx="226" cy="134" r="24" fill="#ffb020"/>
      <circle cx="286" cy="134" r="24" fill="#0d1329"/>
      <circle cx="346" cy="134" r="24" fill="#0d1329"/>
      <circle cx="166" cy="194" r="24" fill="#ff4d4d"/>
      <circle cx="226" cy="194" r="24" fill="#ff4d4d"/>
      <circle cx="286" cy="194" r="24" fill="#ffb020"/>
      <circle cx="346" cy="194" r="24" fill="#0d1329"/>
      <circle cx="166" cy="254" r="24" fill="#ffb020"/>
      <circle cx="226" cy="254" r="24" fill="#ff4d4d"/>
      <circle cx="286" cy="254" r="24" fill="#ffb020"/>
      <circle cx="346" cy="254" r="24" fill="#ffb020"/>
    `,
  },
  'typing-blitz': {
    bg1: '#0a1612',
    bg2: '#122920',
    accent: '#c6ff3d',
    accent2: '#38bdf8',
    badge: 'WPM SKILL',
    svgInner: `
      <rect x="86" y="102" width="340" height="68" rx="16" fill="#172421" stroke="#c6ff3d" stroke-width="3"/>
      <text x="256" y="149" text-anchor="middle" fill="#c6ff3d" font-size="34" font-weight="800" font-family="monospace">HYPER_SPEED</text>
      <rect x="115" y="210" width="56" height="56" rx="12" fill="#233630"/>
      <text x="143" y="248" text-anchor="middle" fill="#fff" font-size="26" font-weight="700" font-family="monospace">A</text>
      <rect x="183" y="210" width="56" height="56" rx="12" fill="#233630"/>
      <text x="211" y="248" text-anchor="middle" fill="#fff" font-size="26" font-weight="700" font-family="monospace">S</text>
      <rect x="251" y="210" width="56" height="56" rx="12" fill="#38bdf8"/>
      <text x="279" y="248" text-anchor="middle" fill="#091318" font-size="26" font-weight="800" font-family="monospace">D</text>
      <rect x="319" y="210" width="56" height="56" rx="12" fill="#233630"/>
      <text x="347" y="248" text-anchor="middle" fill="#fff" font-size="26" font-weight="700" font-family="monospace">F</text>
    `,
  },
  'tic-tac-toe': {
    bg1: '#141024',
    bg2: '#231942',
    accent: '#ff4d2a',
    accent2: '#2ce8f5',
    badge: '1P / 2P DUEL',
    svgInner: `
      <line x1="210" y1="82" x2="210" y2="302" stroke="rgba(255,255,255,0.22)" stroke-width="6" stroke-linecap="round"/>
      <line x1="302" y1="82" x2="302" y2="302" stroke="rgba(255,255,255,0.22)" stroke-width="6" stroke-linecap="round"/>
      <line x1="136" y1="156" x2="376" y2="156" stroke="rgba(255,255,255,0.22)" stroke-width="6" stroke-linecap="round"/>
      <line x1="136" y1="228" x2="376" y2="228" stroke="rgba(255,255,255,0.22)" stroke-width="6" stroke-linecap="round"/>
      <path d="M154 100 L190 136 M190 100 L154 136" stroke="#ff4d2a" stroke-width="10" stroke-linecap="round"/>
      <path d="M238 174 L274 210 M274 174 L238 210" stroke="#ff4d2a" stroke-width="10" stroke-linecap="round"/>
      <path d="M322 246 L358 282 M358 246 L322 282" stroke="#ff4d2a" stroke-width="10" stroke-linecap="round"/>
      <circle cx="340" cy="118" r="22" stroke="#2ce8f5" stroke-width="10" fill="none"/>
      <circle cx="172" cy="264" r="22" stroke="#2ce8f5" stroke-width="10" fill="none"/>
    `,
  },
};

export function getOriginalThumb(key: OriginalGameKey): string {
  const s = ART_SPECS[key];
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 384" width="512" height="384">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${s.bg1}"/>
        <stop offset="100%" stop-color="${s.bg2}"/>
      </linearGradient>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="512" height="384" fill="url(#bg)"/>
    <rect width="512" height="384" fill="url(#grid)"/>
    <circle cx="440" cy="40" r="120" fill="${s.accent}" opacity="0.12"/>
    <circle cx="60" cy="340" r="110" fill="${s.accent2}" opacity="0.12"/>
    ${s.svgInner}
    <rect x="20" y="20" width="150" height="30" rx="15" fill="rgba(0,0,0,0.52)" stroke="${s.accent}" stroke-width="1.5"/>
    <text x="95" y="40" text-anchor="middle" fill="${s.accent}" font-size="12" font-weight="700" letter-spacing="1.2" font-family="sans-serif">${s.badge}</text>
  </svg>`.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
