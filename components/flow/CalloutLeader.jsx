import React from 'react';

const TONE_VAR = {
  content: 'var(--annotation-content)',
  interaction: 'var(--annotation-interaction)',
  note: 'var(--annotation-note)',
};

/**
 * CalloutLeader — the dot-and-line that points from a spot on a screenshot
 * to its SpecCallout. Not an arrow: annotation, not flow direction.
 */
export function CalloutLeader({ tone = 'content', length = 64, dashed = false }) {
  const color = TONE_VAR[tone] || TONE_VAR.content;
  return (
    <svg width={length} height={10} style={{ overflow: 'visible', flexShrink: 0 }}>
      <circle cx="5" cy="5" r="4" fill={color} />
      <line x1="5" y1="5" x2={length} y2="5" stroke={color} strokeWidth="1.5" strokeDasharray={dashed ? '4 3' : undefined} />
    </svg>
  );
}
