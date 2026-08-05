import React from 'react';

/**
 * WireBlock — a generic gray placeholder for an image, thumbnail, or panel
 * in a mid-fi wireframe. Deliberately colorless: wireframes stay neutral so
 * any color in a mockup reads as a real touchpoint, not decoration.
 */
export function WireBlock({ shape = 'rounded', strong = false, aspect = 'wide', style }) {
  const ratio = { square: '1 / 1', wide: '16 / 9', tall: '3 / 4', full: undefined }[aspect];
  return (
    <div style={{
      width: '100%',
      aspectRatio: ratio,
      height: ratio ? undefined : '100%',
      borderRadius: shape === 'circle' ? '50%' : shape === 'rounded' ? 'var(--radius-md)' : 0,
      background: strong ? 'var(--wire-block-strong)' : 'var(--wire-block)',
      boxShadow: 'var(--shadow-inset-wire)',
      ...style,
    }} />
  );
}
