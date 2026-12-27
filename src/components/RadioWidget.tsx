import React from 'react';
import { Headphones, Volume2, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { RadioMode } from '../types/game';

interface RadioWidgetProps {
  open: boolean;
  onClose: () => void;
}

const STATIONS: { id: RadioMode; label: string; desc: string }[] = [
  { id: 'off', label: 'Off', desc: 'Silence ambient music' },
  { id: 'synthwave', label: 'Synthwave 128', desc: 'Upbeat retro arcade arps' },
  { id: 'lofi', label: 'Chill Lo-Fi', desc: 'Warm mellow puzzle chords' },
  { id: 'focus', label: 'Deep Focus', desc: 'Minimal ambient drones' },
];

export const RadioWidget: React.FC<RadioWidgetProps> = ({ open, onClose }) => {
  const { radioMode, setRadioMode, prefs, setRadioVolume, setSfxVolume } = useArcade();
  if (!open) return null;

  return (
    <div
      className="fixed top-20 right-4 sm:right-6 z-50 w-80 rounded-3xl border shadow-2xl p-4 backdrop-blur-xl"
      style={{ backgroundColor: 'var(--bg-glass)', borderColor: 'var(--border-strong)' }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 font-display font-bold text-sm">
          <Headphones className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Built-in Arcade Radio
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {STATIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setRadioMode(s.id)}
            className="p-2.5 rounded-xl border text-left transition cursor-pointer"
            style={{
              backgroundColor: radioMode === s.id ? 'var(--accent)' : 'var(--bg-elevated)',
              color: radioMode === s.id ? 'var(--accent-ink)' : 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="text-xs font-bold">{s.label}</div>
            <div className="text-[10px] opacity-75">{s.desc}</div>
          </button>
        ))}
      </div>

      <div className="space-y-3 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <label className="block">
          <div className="flex justify-between mb-1">
            <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5" /> Radio Volume</span>
            <span className="font-mono-code">{Math.round(prefs.radioVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={prefs.radioVolume}
            onChange={(e) => setRadioVolume(Number(e.target.value))}
            className="w-full accent-[#c6ff3d]"
          />
        </label>

        <label className="block">
          <div className="flex justify-between mb-1">
            <span>Game SFX Volume</span>
            <span className="font-mono-code">{Math.round(prefs.sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={prefs.sfxVolume}
            onChange={(e) => setSfxVolume(Number(e.target.value))}
            className="w-full accent-[#2ce8f5]"
          />
        </label>
      </div>
    </div>
  );
};
