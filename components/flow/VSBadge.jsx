import React from 'react';
export function VSBadge({ label = 'VS' }) { return <span style={{ width: 46, height: 46, display: 'grid', placeItems: 'center', borderRadius: '50%', background: 'var(--accent-category)', color: 'var(--text-on-accent)', fontFamily: 'var(--font-diagram)', fontWeight: 800, boxShadow: 'var(--shadow-card)', flexShrink: 0 }}>{label}</span>; }
