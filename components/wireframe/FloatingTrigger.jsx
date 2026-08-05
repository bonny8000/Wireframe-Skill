import React from 'react';

export function FloatingTrigger({ label = '選取文字以了解更多', icon = '✦', expanded = true, onClick }) {
  return <button type="button" aria-label={label} onClick={onClick} className="flowcraft-motion" style={{ height: 40, maxWidth: expanded ? 220 : 40, padding: expanded ? '0 13px' : 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-strong)', background: 'var(--surface-overlay)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-elevated)', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-caption)', fontWeight: 600, cursor: onClick ? 'pointer' : 'default', transition: 'max-width 180ms ease,padding 180ms ease' }}><span aria-hidden="true" style={{ color: 'var(--accent-primary)' }}>{icon}</span>{expanded && <span>{label}</span>}</button>;
}
