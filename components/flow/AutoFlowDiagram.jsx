import React from 'react';
import { layoutDiagram, partitionDiagram } from '../../lib/flow-layout.js';

const TONES = {
  neutral: ['var(--surface-card)', 'var(--border-strong)', 'var(--text-primary)'],
  primary: ['var(--accent-primary-soft)', 'var(--accent-primary)', 'var(--accent-primary-ink)'],
  category: ['var(--accent-category-soft)', 'var(--accent-category)', 'var(--accent-category-ink)'],
  success: ['var(--accent-success-soft)', 'var(--accent-success)', 'var(--accent-success-ink)'],
  danger: ['var(--accent-danger-soft)', 'var(--accent-danger)', 'var(--accent-danger-ink)'],
  warning: ['#fff4d6', '#d97706', '#7c3a03'],
};
const LANE_BG = { user: 'var(--accent-primary-soft)', system: 'var(--accent-category-soft)', evidence: 'var(--accent-success-soft)', error: 'var(--accent-danger-soft)' };

function pathFromPoints(points = []) { return points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' '); }

function FlowPage({ diagram }) {
  const layout = React.useMemo(() => layoutDiagram(diagram), [diagram]);
  const byId = new Map(layout.nodes.map(node => [node.id, node]));
  const marker = `arrow-${diagram.id.replace(/[^a-z0-9]/gi, '-')}`;
  return <section className="flowcraft-auto-page" aria-label={diagram.title} style={{ minWidth: layout.width, height: layout.height, position: 'relative', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', overflow: 'clip', background: 'var(--bg-canvas)', contentVisibility: 'auto', containIntrinsicSize: `auto ${layout.width}px auto ${layout.height}px` }}>
    {layout.lanes.map((lane, index) => <div key={lane.id} style={{ position: 'absolute', insetInline: 0, top: layout.padding + index * layout.laneHeight, height: layout.laneHeight - 8, background: LANE_BG[lane.type] || 'var(--surface-sunken)', borderBlock: '1px solid var(--border-default)' }}>
      <div style={{ position: 'sticky', left: 0, width: layout.laneHeader - 16, height: '100%', display: 'grid', alignContent: 'center', paddingInline: 20, boxSizing: 'border-box', borderInlineEnd: '1px solid var(--border-default)', fontSize: 'var(--text-body-sm)', fontWeight: 700, color: 'var(--text-secondary)' }}>{lane.label}</div>
    </div>)}
    <svg aria-hidden="true" width={layout.width} height={layout.height} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="context-stroke"/></marker></defs>
      {layout.edges.map(edge => <g key={edge.id}><path d={pathFromPoints(edge.points)} fill="none" stroke={edge.tone === 'danger' ? 'var(--accent-danger)' : edge.tone === 'success' ? 'var(--accent-success)' : edge.handoff ? 'var(--text-tertiary)' : 'var(--connector-color)'} strokeWidth="1.6" strokeDasharray={edge.style === 'dashed' ? '6 5' : undefined} markerEnd={`url(#${marker})`}/>{edge.label && edge.points[1] && <text x={edge.points[1].x + 5} y={(edge.points[1].y + edge.points[2].y) / 2 - 5} fill="var(--text-secondary)" fontFamily="var(--font-diagram)" fontSize="11">{edge.label}</text>}</g>)}
    </svg>
    {layout.nodes.map(node => {
      const [background, border, color] = TONES[node.tone] || TONES.neutral;
      const decision = node.kind === 'decision' || node.shape === 'decision';
      return <div key={node.id} role="listitem" data-node-kind={node.kind} style={{ position: 'absolute', left: node.x, top: node.y, width: node.width, height: node.height, boxSizing: 'border-box', display: 'grid', placeItems: 'center', padding: decision ? '12px 34px' : '12px 16px', textAlign: 'center', background, border: `1.5px solid ${border}`, color, borderRadius: decision ? 999 : 'var(--radius-md)', boxShadow: 'var(--shadow-card)', fontSize: 'var(--text-body-sm)', fontWeight: 650, lineHeight: 'var(--leading-tight)', overflowWrap: 'anywhere' }}>{node.label}</div>;
    })}
  </section>;
}

export function AutoFlowDiagram({ diagram, maxNodesPerPage = 18, showLegend = true }) {
  const pages = React.useMemo(() => partitionDiagram(diagram, maxNodesPerPage), [diagram, maxNodesPerPage]);
  return <section data-flow-document style={{ fontFamily: 'var(--font-diagram)', color: 'var(--text-primary)' }}>
    <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20, marginBlockEnd: 14 }}><div><h2 style={{ margin: 0, fontSize: 'var(--text-h2)' }}>{diagram.title}</h2><div style={{ marginBlockStart: 4, color: 'var(--text-secondary)', fontSize: 'var(--text-caption)' }}>{diagram.nodes.length} nodes · {diagram.edges.filter(edge => edge.style !== 'alignment').length} connections</div></div>{showLegend && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 'var(--text-caption)', color: 'var(--text-secondary)' }}><span>Blue · User</span><span>Purple · System</span><span>Green · Result</span><span>Red · Recovery</span></div>}</header>
    <div style={{ display: 'grid', gap: 18, overflow: 'auto', scrollbarGutter: 'stable', overscrollBehavior: 'contain' }}>{pages.map(page => <FlowPage key={page.id} diagram={page}/>)}</div>
  </section>;
}
