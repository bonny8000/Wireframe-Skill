import React from 'react';

const TONES = {
  neutral: { bg: 'var(--surface-sunken)', fg: 'var(--text-primary)', border: 'var(--border-strong)' },
  primary: { bg: 'var(--accent-primary-soft)', fg: 'var(--accent-primary-ink)', border: 'var(--accent-primary)' },
  category: { bg: 'var(--accent-category-soft)', fg: 'var(--accent-category-ink)', border: 'var(--accent-category)' },
};

/**
 * DecisionNode — a pill-shaped branch point in a flow, e.g. a yes/no question
 * that two FlowConnectors lead out from.
 */
export function DecisionNode({ label, tone = 'primary', width = 220 }) {
  const t = TONES[tone] || TONES.primary;
  return (
    <div style={{
      width, flexShrink: 0, padding: 'var(--space-3) var(--space-5)', borderRadius: 'var(--radius-pill)',
      background: t.bg, color: t.fg, border: `1px solid ${t.border}`,
      fontFamily: 'var(--font-body)', fontSize: 'var(--text-body)', fontWeight: 600,
      textAlign: 'center', boxShadow: 'var(--shadow-card)', boxSizing: 'border-box',
      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    }}>{label}</div>
  );
}
