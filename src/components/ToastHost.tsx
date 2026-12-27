import React from 'react';
import { useArcade } from '../context/ArcadeContext';

export const ToastHost: React.FC = () => {
  const { toasts } = useArcade();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all"
          style={{
            backgroundColor: 'var(--bg-glass)',
            borderColor:
              t.tone === 'amber'
                ? '#ffb020'
                : t.tone === 'coral'
                  ? '#ff5d3a'
                  : t.tone === 'cyan'
                    ? '#2ce8f5'
                    : 'var(--accent)',
          }}
        >
          <span className="text-xl leading-none mt-0.5">{t.icon || '✨'}</span>
          <div className="leading-snug">
            <div className="text-xs font-display font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.title}
            </div>
            {t.subtitle && (
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {t.subtitle}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
