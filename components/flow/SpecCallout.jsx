import React from 'react';

const KINDS = {
  content: { label: 'Content', bg: 'var(--annotation-content)' },
  interaction: { label: 'Interaction', bg: 'var(--annotation-interaction)' },
  note: { label: 'UX Note', bg: 'var(--annotation-note)' },
};

/**
 * SpecCallout — a redline annotation card for marking up a real screen:
 * a colored label pill (what kind of note this is) plus a description.
 * Uses the utilitarian UI sans (not the brand serif) for both English and
 * Chinese text, matching how real redline annotations read on a screenshot.
 * Pair with CalloutLeader to point at the exact spot on the screen.
 * Collapse to a slim color bar when space is tight.
 */
export function SpecCallout({ kind = 'content', label, children, collapsed = false, width = 260 }) {
  const k = KINDS[kind] || KINDS.content;
  const tint = k.bg;

  if (collapsed) {
    return <div style={{ width: 14, height: 64, borderRadius: 'var(--radius-sm)', background: 'var(--surface-card)', border: `1.5px solid ${tint}`, boxShadow: 'var(--shadow-card)' }} />;
  }

  return (
    <div style={{
      width, padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)',
      background: 'var(--surface-card)', boxShadow: 'var(--shadow-card)',
      fontFamily: 'var(--font-ui)',
    }}>
      <span style={{
        display: 'inline-block', padding: '6px 14px', borderRadius: 'var(--radius-sm)',
        background: tint, color: '#fff', fontSize: 'var(--text-body-sm)', fontWeight: 700, fontFamily: 'var(--font-ui)',
      }}>{label || k.label}</span>
      <div style={{ marginTop: 'var(--space-3)', fontSize: 'var(--text-body-sm)', color: 'var(--text-primary)', lineHeight: 'var(--leading-normal)' }}>{children}</div>
    </div>
  );
}
