import React from 'react';

/**
 * WireInput — a wireframe text field: an outlined rect with an optional
 * placeholder label and a short gray value bar.
 */
export function WireInput({ placeholder, filled = false }) {
  return (
    <div style={{
      width: '100%', height: 40, borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-strong)', background: 'var(--surface-card)',
      display: 'flex', alignItems: 'center', padding: '0 14px', boxSizing: 'border-box', overflow: 'hidden',
    }}>
      {placeholder && (
        <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-body-sm)', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{placeholder}</span>
      )}
      {!placeholder && (
        <div style={{ height: 8, width: filled ? '55%' : '35%', borderRadius: 4, background: 'var(--wire-line)' }} />
      )}
    </div>
  );
}
