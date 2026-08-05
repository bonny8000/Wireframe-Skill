import React from 'react';

const TONES = { neutral: ['var(--surface-card)','var(--border-default)'], primary: ['var(--accent-primary-soft)','var(--accent-primary)'], success: ['var(--accent-success-soft)','var(--accent-success)'], danger: ['var(--accent-danger-soft)','var(--accent-danger)'] };

export function StepCard({ index, title, subtitle, steps = [], tone = 'neutral', status, width = 260 }) {
  const [bg, border] = TONES[tone] || TONES.neutral;
  return <article style={{ width, flexShrink: 0, borderRadius: 'var(--radius-md)', border: `1px solid ${border}`, background: bg, boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
    <header style={{ display: 'flex', gap: 'var(--space-3)', padding: 'var(--density-node-padding)', background: 'var(--surface-card)', borderBottom: '1px solid var(--border-default)' }}>
      {index !== undefined && <span style={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center', background: border, color: 'var(--text-on-accent)', fontSize: 'var(--text-caption)', fontWeight: 700, flexShrink: 0 }}>{index}</span>}
      <div><div style={{ fontWeight: 700, lineHeight: 'var(--leading-tight)' }}>{title}</div>{subtitle && <div style={{ marginTop: 4, color: 'var(--text-secondary)', fontSize: 'var(--text-caption)' }}>{subtitle}</div>}</div>
    </header>
    {steps.length > 0 && <ol style={{ margin: 0, padding: 'var(--space-4) var(--space-5) var(--space-4) 34px', color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)', lineHeight: 'var(--leading-normal)' }}>{steps.map((step, i) => <li key={i} style={{ marginBottom: i === steps.length - 1 ? 0 : 6 }}>{step}</li>)}</ol>}
    {status && <footer style={{ padding: '8px var(--space-4)', borderTop: '1px solid var(--border-default)', fontSize: 'var(--text-caption)', color: 'var(--text-secondary)' }}>{status}</footer>}
  </article>;
}
