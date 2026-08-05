import React from 'react';

const TONES = {
  neutral: { dot: 'var(--text-tertiary)', bg: 'var(--surface-sunken)', fg: 'var(--text-secondary)' },
  primary: { dot: 'var(--accent-primary)', bg: 'var(--accent-primary-soft)', fg: 'var(--accent-primary-ink)' },
  success: { dot: 'var(--accent-success)', bg: 'var(--accent-success-soft)', fg: 'var(--accent-success-ink)' },
  danger: { dot: 'var(--accent-danger)', bg: 'var(--accent-danger-soft)', fg: 'var(--accent-danger-ink)' },
  category: { dot: 'var(--accent-category)', bg: 'var(--accent-category-soft)', fg: 'var(--accent-category-ink)' },
  highlight: { dot: 'var(--accent-highlight-ink)', bg: 'var(--accent-highlight)', fg: 'var(--accent-highlight-ink)' },
};

/**
 * AnnotationTag — a small pill used to label a category, cluster, or
 * touchpoint alongside a flow node without adding a whole new node.
 */
export function AnnotationTag({ label, tone = 'neutral', dotOnly = false }) {
  const t = TONES[tone] || TONES.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: dotOnly ? 0 : '4px 10px', borderRadius: 'var(--radius-pill)',
      background: dotOnly ? 'transparent' : t.bg, color: t.fg,
      fontFamily: 'var(--font-body)', fontSize: 'var(--text-caption)', fontWeight: 600,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: t.dot, flexShrink: 0 }} />
      {!dotOnly && label}
    </span>
  );
}
