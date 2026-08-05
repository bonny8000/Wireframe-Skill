import React from 'react';

export function SuggestionChip({ children, selected = false, onClick }) {
  return <button type="button" onClick={onClick} style={{ border: `1px solid ${selected ? 'var(--accent-primary)' : 'var(--border-strong)'}`, borderRadius: 'var(--radius-pill)', background: selected ? 'var(--accent-primary-soft)' : 'var(--surface-card)', color: selected ? 'var(--accent-primary-ink)' : 'var(--text-primary)', padding: '7px 10px', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-caption)', cursor: onClick ? 'pointer' : 'default', textAlign: 'left' }}>{children}</button>;
}
