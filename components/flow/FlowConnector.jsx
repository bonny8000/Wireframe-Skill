import React from 'react';

const TONE_COLORS = {
  neutral: 'var(--border-strong)',
  primary: 'var(--accent-primary)',
  success: 'var(--accent-success)',
  danger: 'var(--accent-danger)',
  category: 'var(--accent-category)',
};

/**
 * FlowConnector — an arrow segment linking two FlowNodes, horizontal or
 * vertical, with an optional label riding above the line.
 */
export function FlowConnector({ orientation = 'horizontal', tone = 'neutral', dashed = false, recovery = false, label, length = 56 }) {
  const color = TONE_COLORS[tone] || TONE_COLORS.neutral;
  const isH = orientation === 'horizontal';
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      width: isH ? length : 1, height: isH ? 1 : length,
      flexShrink: 0, position: 'relative',
    }}>
      {label && (
        <span style={{
          position: 'absolute', top: isH ? -22 : undefined, left: isH ? '50%' : 'calc(100% + 8px)',
          transform: isH ? 'translateX(-50%)' : 'none', whiteSpace: 'nowrap',
          fontFamily: 'var(--font-body)', fontSize: 'var(--text-caption)', fontWeight: tone === 'success' || tone === 'danger' ? 700 : 400, color,
        }}>{label}</span>
      )}
      <svg width={isH ? length : 10} height={isH ? 10 : length} style={{ overflow: 'visible' }}>
        <line
          x1={isH ? 0 : 5} y1={isH ? 5 : 0}
          x2={isH ? length - 8 : 5} y2={isH ? 5 : length - 8}
          stroke={color} strokeWidth="1.5" strokeDasharray={dashed || recovery ? '6 5' : undefined}
        />
        <polygon
          points={isH ? `${length - 8},1 ${length},5 ${length - 8},9` : `1,${length - 8} 5,${length} 9,${length - 8}`}
          fill={color}
        />
      </svg>
    </div>
  );
}
