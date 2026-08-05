import React from 'react';

export function PhaseHeader({ index, label, sublabel, active = false }) {
  return <header style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', paddingBottom: 'var(--space-3)', borderBottom: `2px solid ${active ? 'var(--accent-primary)' : 'var(--border-default)'}` }}>
    {index !== undefined && <span style={{ width: 28, height: 28, borderRadius: '50%', display: 'grid', placeItems: 'center', background: active ? 'var(--accent-primary)' : 'var(--surface-sunken)', color: active ? 'var(--text-on-accent)' : 'var(--text-secondary)', fontWeight: 700, fontSize: 'var(--text-body-sm)' }}>{index}</span>}
    <div><div style={{ fontWeight: 700 }}>{label}</div>{sublabel && <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-caption)', marginTop: 2 }}>{sublabel}</div>}</div>
  </header>;
}
