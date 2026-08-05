import React from 'react';

export function AnnotationOverlay({ label, x = '50%', y = '50%', tone = 'note', children }) {
  const colors = { note: ['var(--annotation-note-soft)','var(--annotation-note)'], content: ['var(--annotation-content-soft)','var(--annotation-content)'], interaction: ['var(--annotation-interaction-soft)','var(--annotation-interaction)'] };
  const [bg, border] = colors[tone] || colors.note;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', zIndex: 4 }}><div style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: bg, border: `1px solid ${border}`, color: 'var(--text-primary)', boxShadow: 'var(--shadow-card)', fontSize: 'var(--text-caption)', maxWidth: 220 }}>{label || children}</div></div>;
}
