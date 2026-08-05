import React from 'react';

export function StartEndNode({ label, type = 'start', sublabel }) {
  const isEnd = type === 'end';
  return <div style={{ width: 104, height: 104, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 12, boxSizing: 'border-box', background: isEnd ? 'var(--accent-success-soft)' : 'var(--surface-card)', border: `2px solid ${isEnd ? 'var(--accent-success)' : 'var(--border-strong)'}`, fontFamily: 'var(--font-diagram)' }}>
    <div><div style={{ fontWeight: 700, fontSize: 'var(--text-body-sm)' }}>{label}</div>{sublabel && <div style={{ marginTop: 4, fontSize: 'var(--text-micro)', color: 'var(--text-secondary)' }}>{sublabel}</div>}</div>
  </div>;
}
