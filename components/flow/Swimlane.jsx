import React from 'react';

const TONES = { user: 'var(--surface-sunken)', system: 'var(--accent-primary-soft)', evidence: 'var(--accent-success-soft)', error: 'var(--accent-danger-soft)' };

export function Swimlane({ label, description, tone = 'user', index, variant = 'formal', children, minHeight, style }) {
  if (variant === 'formal') return (
    <section className="flowcraft-formal-lane" data-lane={tone} style={{ minHeight: minHeight || (tone === 'user' ? 185 : 207), padding: '14px 24px 28px', boxSizing: 'border-box', ...style }}>
      <header className="flowcraft-lane-heading">
        {index !== undefined && <span className="flowcraft-lane-index">{index}</span>}
        <span>{label}</span>
        {description && <small style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-caption)', fontWeight: 400, letterSpacing: 0 }}>{description}</small>}
      </header>
      <div data-flow-row style={{ display: 'flex', alignItems: 'center', gap: 'var(--flow-gap-x)', padding: '28px 24px 0', overflowX: 'auto' }}>{children}</div>
    </section>
  );
  return (
    <section data-lane={tone} style={{ display: 'grid', gridTemplateColumns: '144px minmax(0,1fr)', minHeight: minHeight || 'var(--density-lane-height)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--surface-card)', ...style }}>
      <header style={{ padding: 'var(--space-4)', background: TONES[tone] || TONES.user, borderRight: '1px solid var(--border-default)' }}>
        <div style={{ fontWeight: 700, fontSize: 'var(--text-body)' }}>{label}</div>
        {description && <div style={{ marginTop: 5, color: 'var(--text-secondary)', fontSize: 'var(--text-caption)', lineHeight: 'var(--leading-normal)' }}>{description}</div>}
      </header>
      <div data-flow-row style={{ display: 'flex', alignItems: 'center', gap: 'var(--flow-gap-x)', padding: 'var(--space-5)', overflowX: 'auto' }}>{children}</div>
    </section>
  );
}
