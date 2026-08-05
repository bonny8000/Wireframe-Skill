import React from 'react';
import { layoutDiagram, partitionDiagram } from '../../lib/flow-layout.js';

const TONES = {
  neutral: ['var(--flow-formal-system-fill)', 'transparent', '#525252'],
  primary: ['var(--flow-formal-user-fill)', 'var(--flow-formal-blue-line)', 'var(--flow-formal-blue-line)'],
  category: ['var(--flow-formal-system-fill)', 'transparent', '#525252'],
  success: ['var(--flow-formal-system-fill)', 'var(--flow-formal-success)', '#525252'],
  danger: ['var(--flow-formal-system-fill)', 'var(--flow-formal-danger)', '#525252'],
  warning: ['var(--flow-formal-system-fill)', 'transparent', '#525252'],
};

function pathFromPoints(points = []) { return points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' '); }

function FlowPage({ diagram }) {
  const layout = React.useMemo(() => layoutDiagram(diagram), [diagram]);
  const byId = new Map(layout.nodes.map(node => [node.id, node]));
  const marker = `arrow-${diagram.id.replace(/[^a-z0-9]/gi, '-')}`;
  return <section className="flowcraft-auto-page flowcraft-formal-flow" aria-label={diagram.title} style={{ minWidth: layout.width, height: layout.height, position: 'relative', overflow: 'clip', background: '#fff', contentVisibility: 'auto', containIntrinsicSize: `auto ${layout.width}px auto ${layout.height}px` }}>
    <header className="flowcraft-section-title" style={{ position: 'absolute', left: layout.padding, right: layout.padding, top: layout.padding, height: layout.titleHeight, minHeight: 0, boxSizing: 'border-box' }}>{diagram.title}</header>
    {layout.lanes.map(lane => <div className="flowcraft-formal-lane" data-lane={lane.type} key={lane.id} style={{ position: 'absolute', left: layout.padding, right: layout.padding, top: lane.y, height: lane.height }}>
      <div className="flowcraft-lane-heading" style={{ position: 'absolute', left: 14, top: 14 }}><span className="flowcraft-lane-index">{lane.index}</span><span>{lane.label}</span></div>
    </div>)}
    <svg aria-hidden="true" width={layout.width} height={layout.height} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      <defs><marker id={marker} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="context-stroke"/></marker></defs>
      {layout.edges.map(edge => {
        const semanticTone = edge.tone === 'danger' ? 'danger' : edge.tone === 'success' ? 'success' : 'neutral';
        const stroke = semanticTone === 'danger' ? 'var(--flow-formal-danger)' : semanticTone === 'success' ? 'var(--flow-formal-success)' : edge.handoff ? '#8b8b8b' : 'var(--flow-formal-line)';
        const labelPoint = edge.points[2] || edge.points[1];
        return <g key={edge.id}><path d={pathFromPoints(edge.points)} fill="none" stroke={stroke} strokeWidth="1.25" strokeDasharray={edge.recovery || edge.style === 'dashed' ? '6 5' : undefined} markerEnd={`url(#${marker})`}/>{edge.label && labelPoint && <text className="flowcraft-branch-label" data-tone={semanticTone} x={labelPoint.x + 7} y={labelPoint.y - 7}>{edge.label}</text>}</g>;
      })}
    </svg>
    {layout.nodes.map(node => {
      const [background, border, color] = TONES[node.tone] || TONES.neutral;
      const decision = node.kind === 'decision' || node.shape === 'decision';
      if (decision) return <div key={node.id} role="listitem" data-node-kind={node.kind} className="flowcraft-decision-diamond" style={{ position: 'absolute', left: node.x, top: node.y, width: node.width, height: node.height }}><span>{node.label}</span></div>;
      const userRole = node.laneType === 'user' || layout.lanes[node.laneIndex]?.type === 'user';
      return <div key={node.id} role="listitem" data-node-kind={node.kind} data-role={userRole ? 'user' : 'system'} data-tone={node.tone} className="flowcraft-formal-node" style={{ position: 'absolute', left: node.x, top: node.y, width: node.width, height: node.height, background, borderColor: userRole ? 'var(--flow-formal-blue-line)' : border, color: userRole ? 'var(--flow-formal-blue-line)' : color }}>{node.label}</div>;
    })}
  </section>;
}

export function AutoFlowDiagram({ diagram, maxNodesPerPage = 18, showLegend = true }) {
  const pages = React.useMemo(() => partitionDiagram(diagram, maxNodesPerPage), [diagram, maxNodesPerPage]);
  return <section data-flow-document className="flowcraft-formal-flow" style={{ fontFamily: 'var(--font-diagram)', color: 'var(--text-primary)' }}>
    {showLegend && <header style={{ display: 'flex', justifyContent: 'flex-end', gap: 14, marginBlockEnd: 10, flexWrap: 'wrap', fontSize: 'var(--text-caption)', color: 'var(--text-secondary)' }}><span>Blue · User action</span><span>Gray · System automation</span><span style={{ color: 'var(--flow-formal-success)' }}>Green · Success</span><span style={{ color: 'var(--flow-formal-danger)' }}>Red dashed · Failure / recovery</span></header>}
    <div style={{ display: 'grid', gap: 18, overflow: 'auto', scrollbarGutter: 'stable', overscrollBehavior: 'contain' }}>{pages.map(page => <FlowPage key={page.id} diagram={page}/>)}</div>
  </section>;
}
