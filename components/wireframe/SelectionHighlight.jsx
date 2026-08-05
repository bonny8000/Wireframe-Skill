import React from 'react';

export function SelectionHighlight({ children, active = true, tone = 'primary' }) {
  const bg = tone === 'highlight' ? 'var(--accent-highlight)' : 'var(--accent-primary-soft)';
  const outline = tone === 'highlight' ? 'var(--accent-highlight-ink)' : 'var(--accent-primary)';
  return <mark style={{ background: active ? bg : 'transparent', color: 'inherit', borderRadius: 3, boxShadow: active ? `0 0 0 1px ${outline}` : 'none', padding: '1px 2px' }}>{children}</mark>;
}
