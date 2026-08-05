import React from 'react';

/**
 * WireButton — a wireframe button. Leave `label` empty for a pure mid-fi
 * placeholder bar, or set it (with `tone="primary"`) to call out the one
 * button that is the flow's actual touchpoint.
 */
export function WireButton({ label, tone = 'neutral', full = true, onClick }) {
  const tones = {
    neutral: { bg: 'var(--wire-block-strong)', fg: 'var(--text-secondary)' },
    primary: { bg: 'var(--accent-primary)', fg: 'var(--text-on-accent)' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <div onClick={onClick} style={{
      width: full ? '100%' : 'fit-content',
      padding: label ? '0 20px' : 0,
      height: 40,
      borderRadius: 'var(--radius-sm)',
      background: t.bg,
      color: t.fg,
      cursor: onClick ? 'pointer' : undefined,
      boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-sm)', fontWeight: 600,
    }}>{label}</div>
  );
}
