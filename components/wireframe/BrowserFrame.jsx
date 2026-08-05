import React from 'react';

export function BrowserFrame({ url = 'https://example.com', children, width = 960, height = 620, title = 'Browser preview' }) {
  return <section aria-label={title} style={{ width, maxWidth: '100%', height, borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--surface-card)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-elevated)', display: 'flex', flexDirection: 'column' }}>
    <header style={{ height: 48, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-default)' }}>
      <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-danger)' }}/><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-highlight)' }}/><span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-success)' }}/>
      <div style={{ marginLeft: 10, flex: 1, padding: '7px 12px', borderRadius: 'var(--radius-pill)', background: 'var(--surface-card)', color: 'var(--text-tertiary)', fontSize: 'var(--text-caption)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</div>
    </header>
    <div style={{ flex: 1, position: 'relative', overflow: 'auto' }}>{children}</div>
  </section>;
}
