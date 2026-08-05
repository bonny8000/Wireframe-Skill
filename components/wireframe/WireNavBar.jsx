import React from 'react';
import { WireText } from './WireText.jsx';

/**
 * WireNavBar — a top app bar for mobile/desktop wireframes: back chevron,
 * title placeholder, optional trailing action dot.
 */
export function WireNavBar({ title, showBack = true, trailing = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border-default)' }}>
      {showBack && (
        <span style={{
          width: 8, height: 8, borderLeft: '2px solid var(--text-tertiary)', borderBottom: '2px solid var(--text-tertiary)',
          transform: 'rotate(45deg)', flexShrink: 0,
        }} />
      )}
      <div style={{ flex: 1 }}>
        {title ? (
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 'var(--text-body)', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>
        ) : (
          <WireText size="heading" lines={1} lastLineWidth={40} />
        )}
      </div>
      {trailing && <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--wire-block)' }} />}
    </div>
  );
}
