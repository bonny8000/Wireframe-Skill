import React from 'react';

export function WireModal({ title, description, children, primaryAction, secondaryAction, width = 440 }) {
  return <section role="dialog" aria-modal="true" aria-label={title} style={{ width, maxWidth: 'calc(100% - 32px)', padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)', background: 'var(--surface-overlay)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-elevated)' }}>
    <h3 style={{ margin: 0, fontFamily: 'var(--font-ui)', fontSize: 'var(--text-h3)' }}>{title}</h3>
    {description && <p style={{ margin: '8px 0 0', color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)', lineHeight: 'var(--leading-normal)' }}>{description}</p>}
    {children && <div style={{ marginTop: 'var(--space-4)' }}>{children}</div>}
    {(primaryAction || secondaryAction) && <footer style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 'var(--space-5)' }}>{secondaryAction}{primaryAction}</footer>}
  </section>;
}
