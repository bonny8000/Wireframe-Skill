import React from 'react';

const TONES = { neutral: 'var(--surface-sunken)', primary: 'var(--accent-primary-soft)', success: 'var(--accent-success-soft)', danger: 'var(--accent-danger-soft)' };

export function FlowGroup({ title, subtitle, tone = 'neutral', children, direction = 'horizontal', style }) {
  return (
    <section style={{ padding: 'var(--flow-group-padding)', borderRadius: 'var(--radius-lg)', background: TONES[tone] || TONES.neutral, border: '1px solid var(--border-default)', ...style }}>
      {(title || subtitle) && <header style={{ marginBottom: 'var(--space-4)' }}>
        {title && <div style={{ fontWeight: 700, fontSize: 'var(--text-body-lg)' }}>{title}</div>}
        {subtitle && <div style={{ marginTop: 4, color: 'var(--text-secondary)', fontSize: 'var(--text-caption)' }}>{subtitle}</div>}
      </header>}
      <div data-flow-row style={{ display: 'flex', flexDirection: direction === 'vertical' ? 'column' : 'row', alignItems: direction === 'vertical' ? 'stretch' : 'center', gap: 'var(--density-group-gap)' }}>{children}</div>
    </section>
  );
}
