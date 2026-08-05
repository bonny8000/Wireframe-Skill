import React from 'react';

export function CodePanel({ title = 'Data', language = 'JSON', code, children, tone = 'neutral' }) {
  const border = tone === 'success' ? 'var(--accent-success)' : tone === 'danger' ? 'var(--accent-danger)' : 'var(--border-default)';
  return <section style={{ minWidth: 280, maxWidth: 440, overflow: 'hidden', borderRadius: 'var(--radius-md)', border: `1px solid ${border}`, background: 'var(--surface-card)', boxShadow: 'var(--shadow-card)' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', borderBottom: '1px solid var(--border-default)', fontSize: 'var(--text-caption)' }}><strong>{title}</strong><span style={{ color: 'var(--text-tertiary)' }}>{language}</span></header>
    <pre style={{ margin: 0, padding: 'var(--space-4)', overflow: 'auto', background: 'var(--surface-sunken)', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-caption)', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>{code || children}</pre>
  </section>;
}
