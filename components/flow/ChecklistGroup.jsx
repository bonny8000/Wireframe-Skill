import React from 'react';

export function ChecklistGroup({ title, items = [], mode = 'include' }) {
  const include = mode === 'include';
  const color = include ? 'var(--accent-success)' : 'var(--accent-danger)';
  return <section style={{ minWidth: 240, padding: 'var(--space-4)', border: `1px solid ${color}`, borderRadius: 'var(--radius-md)', background: include ? 'var(--accent-success-soft)' : 'var(--accent-danger-soft)' }}>
    {title && <div style={{ fontWeight: 700, marginBottom: 'var(--space-3)' }}>{title}</div>}
    <div style={{ display: 'grid', gap: 8 }}>{items.map((item, i) => <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 'var(--text-body-sm)' }}><span aria-hidden="true" style={{ color, fontWeight: 800 }}>{include ? '✓' : '×'}</span><span>{item}</span></div>)}</div>
  </section>;
}
