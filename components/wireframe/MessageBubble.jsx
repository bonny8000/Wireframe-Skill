import React from 'react';

export function MessageBubble({ children, role = 'assistant', meta }) {
  const user = role === 'user';
  return <div style={{ display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start' }}><div style={{ maxWidth: '84%', padding: '10px 12px', borderRadius: user ? '14px 14px 4px 14px' : '14px 14px 14px 4px', background: user ? 'var(--accent-primary)' : 'var(--surface-sunken)', color: user ? 'var(--text-on-accent)' : 'var(--text-primary)', fontSize: 'var(--text-body-sm)', lineHeight: 'var(--leading-normal)' }}><div>{children}</div>{meta && <div style={{ marginTop: 5, opacity: .7, fontSize: 'var(--text-micro)' }}>{meta}</div>}</div></div>;
}
