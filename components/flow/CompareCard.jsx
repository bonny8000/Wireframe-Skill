import React from 'react';

/**
 * CompareCard — a titled card with a checklist, for showing two approaches
 * side by side (pass vs fail items call out why one path wins).
 */
export function CompareCard({ title, badgeLabel, badgeTone = 'neutral', items = [], width = 320 }) {
  const badgeColors = {
    neutral: { bg: 'var(--surface-sunken)', fg: 'var(--text-secondary)' },
    primary: { bg: 'var(--accent-primary-soft)', fg: 'var(--accent-primary-ink)' },
    success: { bg: 'var(--accent-success-soft)', fg: 'var(--accent-success-ink)' },
  }[badgeTone] || { bg: 'var(--surface-sunken)', fg: 'var(--text-secondary)' };

  return (
    <div style={{
      width, padding: 'var(--space-5)', borderRadius: 'var(--radius-lg)',
      background: 'var(--surface-card)', border: '1px solid var(--border-default)',
      boxShadow: 'var(--shadow-card)', fontFamily: 'var(--font-body)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
        <span style={{ fontSize: 'var(--text-h3)', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</span>
        {badgeLabel && (
          <span style={{
            padding: '2px 10px', borderRadius: 'var(--radius-pill)',
            background: badgeColors.bg, color: badgeColors.fg,
            fontSize: 'var(--text-caption)', fontWeight: 600,
          }}>{badgeLabel}</span>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {items.map((it, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{
              flexShrink: 0, width: 18, height: 18, borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, marginTop: 1,
              background: it.positive ? 'var(--accent-success-soft)' : 'var(--accent-danger-soft)',
              color: it.positive ? 'var(--accent-success-ink)' : 'var(--accent-danger-ink)',
            }}>{it.positive ? '✓' : '✕'}</span>
            <span style={{ fontSize: 'var(--text-body-sm)', color: 'var(--text-primary)' }}>{it.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
