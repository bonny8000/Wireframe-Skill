import React from 'react';

/**
 * WireText — a stack of gray bars standing in for a paragraph of body copy,
 * used instead of real lorem-ipsum text in low/mid-fi wireframes.
 */
export function WireText({ lines = 3, lastLineWidth = 60, size = 'body' }) {
  const height = size === 'heading' ? 12 : 8;
  const gap = size === 'heading' ? 8 : 7;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{
          height,
          width: i === lines - 1 ? `${lastLineWidth}%` : '100%',
          borderRadius: 4,
          background: size === 'heading' ? 'var(--wire-block-strong)' : 'var(--wire-line)',
        }} />
      ))}
    </div>
  );
}
