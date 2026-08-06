import React from 'react';
import { layoutDiagram, partitionDiagram } from '../../lib/flow-layout.js';

// Node and edge appearance is owned by styles/formal-flow.css and selected with
// data-role / data-tone. Restating it here as inline styles is what previously
// let React and the static renderer disagree about a success node in the user
// lane, so this component only positions elements.
const STROKE = { success: 'var(--flow-formal-success)', danger: 'var(--flow-formal-danger)' };

function pathFromPoints(points = []) { return points.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' '); }

function semanticTone(tone) { return tone === 'danger' || tone === 'success' ? tone : 'neutral'; }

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
      <defs>{['neutral', 'success', 'danger'].map(name => <marker key={name} id={`${marker}-${name}`} viewBox="0 0 8 8" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto"><path className="flowcraft-arrow" data-tone={name} d="M0,0 L8,4 L0,8 Z"/></marker>)}</defs>
      {layout.edges.map(edge => {
        const semantic = semanticTone(edge.tone);
        const stroke = STROKE[semantic] || (edge.handoff ? 'var(--flow-formal-handoff)' : 'var(--flow-formal-line)');
        const labelPoint = edge.labelPoint;
        return <g key={edge.id}><path d={pathFromPoints(edge.points)} fill="none" stroke={stroke} strokeWidth="1.25" strokeDasharray={edge.recovery || edge.style === 'dashed' ? '6 5' : undefined} markerEnd={`url(#${marker}-${semantic})`}/>{edge.label && labelPoint && <text className="flowcraft-branch-label" data-tone={semantic} x={labelPoint.x} y={labelPoint.y}>{edge.label}</text>}</g>;
      })}
    </svg>
    {layout.nodes.map(node => {
      const decision = node.kind === 'decision' || node.shape === 'decision';
      if (decision) return <div key={node.id} role="listitem" data-node-kind={node.kind} className="flowcraft-decision-diamond" style={{ position: 'absolute', left: node.x, top: node.y, width: node.width, height: node.height }}><span>{node.label}</span></div>;
      const userRole = node.laneType === 'user' || layout.lanes[node.laneIndex]?.type === 'user';
      return <div key={node.id} role="listitem" data-node-kind={node.kind} data-role={userRole ? 'user' : 'system'} data-tone={node.tone} className="flowcraft-formal-node" style={{ position: 'absolute', left: node.x, top: node.y, width: node.width, height: node.height }}>{node.label}</div>;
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
