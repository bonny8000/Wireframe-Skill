import React from 'react';

/** WireAvatar — a circular gray placeholder for a profile photo/icon. */
export function WireAvatar({ size = 40 }) {
  return <div style={{ width: size, height: size, borderRadius: '50%', background: 'var(--wire-block-strong)', flexShrink: 0 }} />;
}
