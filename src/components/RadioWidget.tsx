import React from 'react';
import { Headphones, Volume2, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { RadioMode } from '../types/game';

interface RadioWidgetProps {
  open: boolean;
  onClose: () => void;
}

const STATIONS: { id: RadioMode; label: string; bpm: string; desc: string }[] = [
  { id: 'off', label: 'Standby', bpm: '0 BPM', desc: 'Mute background deck' },
  { id: 'synthwave', label: 'Synthwave', bpm: '136 BPM', desc: 'Driving analog arps' },
  { id: 'lofi', label: 'Studio Lo-Fi', bpm: '72 BPM', desc: 'Warm puzzle chords' },
  { id: 'focus', label: 'Deep Focus', bpm: '44 BPM', desc: 'Minimal ambient pad' },
];

export const RadioWidget: React.FC<RadioWidgetProps> = ({ open, onClose }) => {
  const { radioMode, setRadioMode, prefs, setRadioVolume, setSfxVolume } = useArcade();
  if (!open) return null;

  return (
    <div
      className="fixed top-[78px] right-4 sm:right-6 z-50 w-80 rounded-2xl border-[1.5px] p-4 backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-ink)',
        boxShadow: 'var(--shadow-hard)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 font-display font-bold text-sm">
          <Headphones className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Audio Deck</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/5 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Hardware Visualizer Window */}
      <div
        className="h-11 rounded-xl border mb-3 px-3 flex items-center justify-between"
        style={{ backgroundColor: 'var(--bg-recessed)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="text-[11px] font-mono-code font-bold uppercase" style={{ color: 'var(--text-secondary)' }}>
          {radioMode === 'off' ? 'DECK IDLE' : `ON AIR • ${radioMode}`}
        </div>
        <div className="flex items-end gap-1 h-5">
          {[1, 2, 3, 2, 1, 3, 2].map((b, idx) => (
            <span
              key={idx}
              className={`w-1 rounded-full ${radioMode !== 'off' ? `eq-bar-${b}` : 'h-1.5 opacity-30'}`}
              style={{ backgroundColor: radioMode !== 'off' ? 'var(--accent)' : 'var(--text-muted)' }}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {STATIONS.map((s) => {
          const active = radioMode === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setRadioMode(s.id)}
              className="p-2.5 rounded-xl border-[1.5px] text-left transition cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'var(--bg-elevated)',
                color: active ? 'var(--accent-ink)' : 'var(--text-primary)',
                borderColor: active ? 'var(--border-ink)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{s.label}</span>
                <span className="font-mono-code text-[9px] opacity-75">{s.bpm}</span>
              </div>
              <div className="text-[10px] opacity-80 mt-0.5">{s.desc}</div>
            </button>
          );
        })}
      </div>

      <div className="space-y-3 pt-2.5 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <label className="block">
          <div className="flex justify-between mb-1">
            <span className="flex items-center gap-1 font-medium"><Volume2 className="w-3.5 h-3.5" /> Radio Gain</span>
            <span className="font-mono-code">{Math.round(prefs.radioVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={prefs.radioVolume}
            onChange={(e) => setRadioVolume(Number(e.target.value))}
            className="w-full"
            style={{ accentColor: 'var(--accent)' }}
          />
        </label>

        <label className="block">
          <div className="flex justify-between mb-1">
            <span className="font-medium">Game SFX Gain</span>
            <span className="font-mono-code">{Math.round(prefs.sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={prefs.sfxVolume}
            onChange={(e) => setSfxVolume(Number(e.target.value))}
            className="w-full"
            style={{ accentColor: 'var(--accent-2)' }}
          />
        </label>
      </div>
    </div>
  );
};
