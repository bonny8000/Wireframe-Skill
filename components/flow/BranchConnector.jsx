import React from 'react';

const COLORS = { neutral: 'var(--connector-color)', primary: 'var(--connector-active)', danger: 'var(--connector-error)', success: 'var(--accent-success)' };

export function BranchConnector({ branches = 2, direction = 'split', orientation = 'horizontal', length = 120, spread = 96, tone = 'neutral', labels = [] }) {
  const count = Math.max(2, Math.min(6, branches));
  const color = COLORS[tone] || COLORS.neutral;
  const horizontal = orientation === 'horizontal';
  const width = horizontal ? length : spread;
  const height = horizontal ? spread : length;
  const points = Array.from({ length: count }, (_, i) => (i + 1) * (spread / (count + 1)));
  const markerId = `flowcraft-arrow-${direction}-${orientation}-${count}`;
  return <svg role="img" aria-label={`${direction} connector with ${count} branches`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible', flexShrink: 0 }}>
    <defs><marker id={markerId} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill={color}/></marker></defs>
    {points.map((point, i) => {
      const start = direction === 'split' ? (horizontal ? [0, height/2] : [width/2, 0]) : (horizontal ? [0, point] : [point, 0]);
      const end = direction === 'split' ? (horizontal ? [width, point] : [point, height]) : (horizontal ? [width, height/2] : [width/2, height]);
      const d = horizontal ? `M${start[0]},${start[1]} C${width*.45},${start[1]} ${width*.55},${end[1]} ${end[0]},${end[1]}` : `M${start[0]},${start[1]} C${start[0]},${height*.45} ${end[0]},${height*.55} ${end[0]},${end[1]}`;
      return <g key={i}><path d={d} fill="none" stroke={color} strokeWidth="var(--connector-thickness)" markerEnd={`url(#${markerId})`}/>{labels[i] && <text x={horizontal ? width*.55 : point+7} y={horizontal ? point-6 : height*.55} fill="var(--text-secondary)" fontSize="11" fontFamily="var(--font-diagram)">{labels[i]}</text>}</g>;
    })}
  </svg>;
}
