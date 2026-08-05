import React from 'react';

export function SidePanel({ title = 'Panel', children, position = 'right', width = 360, onClose, dark = false }) {
  return <aside data-theme={dark ? 'dark' : undefined} style={{ width, height: '100%', marginLeft: position === 'right' ? 'auto' : 0, marginRight: position === 'left' ? 'auto' : 0, display: 'flex', flexDirection: 'column', background: 'var(--surface-overlay)', color: 'var(--text-primary)', borderLeft: position === 'right' ? '1px solid var(--border-default)' : undefined, borderRight: position === 'left' ? '1px solid var(--border-default)' : undefined, boxShadow: 'var(--shadow-elevated)' }}>
    <header style={{ height: 56, padding: '0 var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-default)' }}><strong>{title}</strong>{onClose && <button aria-label="Close panel" onClick={onClose} style={{ border: 0, background: 'transparent', color: 'inherit', fontSize: 22, cursor: 'pointer' }}>×</button>}</header>
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 'var(--space-4)' }}>{children}</div>
  </aside>;
}
