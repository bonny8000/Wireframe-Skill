import React from 'react';
import { SuggestionChip } from './SuggestionChip.jsx';

export function ChatPanel({ title = 'AI Assistant', contextLabel, suggestions = [], children, placeholder = '輸入問題…', onSuggestion }) {
  return <section style={{ minHeight: 480, display: 'flex', flexDirection: 'column', borderRadius: 'var(--radius-lg)', background: 'var(--surface-overlay)', border: '1px solid var(--border-default)', overflow: 'hidden', boxShadow: 'var(--shadow-elevated)' }}>
    <header style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--border-default)', fontWeight: 700 }}>{title}</header>
    {contextLabel && <div style={{ margin: 'var(--space-4) var(--space-4) 0', padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--accent-primary-soft)', color: 'var(--accent-primary-ink)', fontSize: 'var(--text-caption)' }}>From your selection → {contextLabel}</div>}
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 'var(--space-4)', display: 'grid', alignContent: 'start', gap: 10 }}>{children}</div>
    {suggestions.length > 0 && <div style={{ padding: '0 var(--space-4) var(--space-3)', display: 'flex', gap: 7, flexWrap: 'wrap' }}>{suggestions.map((item, i) => <SuggestionChip key={i} onClick={() => onSuggestion?.(item)}>{item}</SuggestionChip>)}</div>}
    <div style={{ margin: '0 var(--space-4) var(--space-4)', minHeight: 42, padding: '0 12px', display: 'flex', alignItems: 'center', borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-strong)', color: 'var(--text-tertiary)', fontSize: 'var(--text-body-sm)' }}>{placeholder}</div>
  </section>;
}
