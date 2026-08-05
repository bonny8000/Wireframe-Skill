const CLASS_KIND = {
  user: ['user-action', 'primary'], system: ['system-action', 'category'], decision: ['decision', 'warning'],
  response: ['ui-feedback', 'success'], fail: ['error', 'danger'], bad: ['error', 'danger'], ok: ['business-result', 'success'],
  fallback: ['fallback', 'warning'], root: ['root', 'neutral'], area: ['group', 'primary'], fn: ['action', 'neutral'],
};

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-').replace(/^-|-$/g, '') || 'flow';
}

function unquote(value = '') {
  return value.trim().replace(/^['"]|['"]$/g, '').replace(/<br\s*\/?>/gi, ' / ');
}

function laneType(id, label) {
  const value = `${id} ${label}`.toLowerCase();
  if (value.includes('user')) return 'user';
  if (value.includes('evidence') || value.includes('source')) return 'evidence';
  if (value.includes('error') || value.includes('failure')) return 'error';
  return 'system';
}

function shapeType(open) {
  if (open.startsWith('{')) return 'decision';
  if (open === '((') return 'terminal';
  if (open === '[(') return 'data';
  if (open === '[[') return 'subprocess';
  return 'action';
}

function extractNodeDefinitions(line, laneId, nodeMap) {
  const patterns = [
    /\b([A-Za-z][\w-]*)\s*(\[\[|\[\(|\[|\(\(|\(|\{\{|\{)\s*"([^"]*)"\s*(\]\]|\)\]|\]|\)\)|\)|\}\}|\})\s*(?:::([A-Za-z][\w-]*))?/g,
    /\b([A-Za-z][\w-]*)\s*(\[\[|\[\(|\[|\(\(|\(|\{\{|\{)\s*([^"\]\}\)]+?)\s*(\]\]|\)\]|\]|\)\)|\)|\}\}|\})\s*(?:::([A-Za-z][\w-]*))?/g,
  ];
  let normalized = line;
  for (const pattern of patterns) {
    normalized = normalized.replace(pattern, (whole, id, open, label, close, className) => {
      const previous = nodeMap.get(id) || {};
      const [kind, tone] = CLASS_KIND[className] || [shapeType(open), 'neutral'];
      nodeMap.set(id, {
        id, label: unquote(label), shape: shapeType(open), className: className || previous.className || 'neutral',
        kind: className ? kind : previous.kind || kind, tone: className ? tone : previous.tone || tone,
        lane: laneId || previous.lane || 'main',
      });
      return id;
    });
  }
  const classOnly = /\b([A-Za-z][\w-]*):::(\w+)/g;
  normalized = normalized.replace(classOnly, (whole, id, className) => {
    const previous = nodeMap.get(id) || { id, label: id, lane: laneId || 'main', shape: 'action' };
    const [kind, tone] = CLASS_KIND[className] || [previous.kind || 'action', 'neutral'];
    nodeMap.set(id, { ...previous, className, kind, tone });
    return id;
  });
  return normalized;
}

function extractEdges(line, edgeList) {
  const arrow = /-\.\s*"([^"]*)"\s*\.->|-->\s*\|"?([^|"]*)"?\||-\.->|-->|~~~/g;
  const matches = [...line.matchAll(arrow)];
  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const before = line.slice(index === 0 ? 0 : matches[index - 1].index + matches[index - 1][0].length, match.index);
    const afterEnd = index + 1 < matches.length ? matches[index + 1].index : line.length;
    const after = line.slice(match.index + match[0].length, afterEnd);
    const fromIds = [...before.matchAll(/\b([A-Za-z][\w-]*)\b/g)];
    const toIds = [...after.matchAll(/\b([A-Za-z][\w-]*)\b/g)];
    if (!fromIds.length || !toIds.length) continue;
    const style = match[0] === '~~~' ? 'alignment' : match[0].startsWith('-.') ? 'dashed' : 'solid';
    edgeList.push({
      id: `e${edgeList.length + 1}`,
      from: fromIds[fromIds.length - 1][1],
      to: toIds[0][1],
      label: unquote(match[1] || match[2] || ''),
      style,
    });
  }
}

export function parseMermaidDiagram(source, metadata = {}) {
  const lines = source.split(/\r?\n/);
  const nodeMap = new Map();
  const edges = [];
  const lanes = [];
  let direction = 'LR';
  let currentLane = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || line.startsWith('classDef') || line.startsWith('style ') || line.startsWith('linkStyle')) continue;
    const directionMatch = line.match(/^flowchart\s+(LR|RL|TB|BT)/i);
    if (directionMatch) { direction = directionMatch[1].toUpperCase(); continue; }
    const subgraphMatch = line.match(/^subgraph\s+([\w-]+)(?:\["?(.+?)"?\])?/i);
    if (subgraphMatch) {
      currentLane = subgraphMatch[1];
      const label = unquote(subgraphMatch[2] || currentLane).replace(/"$/, '');
      lanes.push({ id: currentLane, label, type: laneType(currentLane, label), order: lanes.length });
      continue;
    }
    if (/^end\b/.test(line)) { currentLane = null; continue; }
    if (/^direction\s+/.test(line)) continue;
    const normalized = extractNodeDefinitions(line, currentLane, nodeMap);
    extractEdges(normalized, edges);
  }

  for (const edge of edges) {
    for (const id of [edge.from, edge.to]) {
      if (!nodeMap.has(id)) nodeMap.set(id, { id, label: id, lane: 'main', shape: 'action', className: 'neutral', kind: 'action', tone: 'neutral' });
    }
    const from = nodeMap.get(edge.from);
    const to = nodeMap.get(edge.to);
    edge.handoff = from.lane !== to.lane;
    edge.recovery = edge.style === 'dashed' && (
      from.kind === 'error' || from.kind === 'fallback' || /retry|back|again|重試|返回|重新/i.test(edge.label)
    );
    edge.tone = from.kind === 'error' ? 'danger' : to.tone === 'success' ? 'success' : edge.handoff ? 'neutral' : from.tone;
  }

  if (!lanes.length) lanes.push({ id: 'main', label: metadata.kind === 'system-reference' ? 'System flow' : 'Main flow', type: metadata.kind === 'system-reference' ? 'system' : 'user', order: 0 });
  const nodes = [...nodeMap.values()].map(node => {
    const lane = lanes.find(item => item.id === node.lane);
    const visibleToUser = node.kind === 'user-action' || node.kind === 'ui-feedback' || node.kind === 'business-result' || node.kind === 'error';
    return { ...node, laneType: lane?.type || 'user', visibleToUser, uiCandidate: visibleToUser };
  });
  return { version: '1.0', id: metadata.id || slug(metadata.title || 'flow'), title: metadata.title || 'Flow', kind: metadata.kind || 'user-flow', direction, lanes, nodes, edges };
}

export function parseUserFlowsMarkdown(markdown, sourceName = 'user-flows.md') {
  const lines = markdown.split(/\r?\n/);
  const diagrams = [];
  let heading = 'Flow';
  let inFence = false;
  let buffer = [];
  for (const line of lines) {
    if (!inFence && /^#{1,3}\s+/.test(line)) heading = line.replace(/^#{1,3}\s+/, '').trim();
    if (!inFence && /^```mermaid\s*$/.test(line)) { inFence = true; buffer = []; continue; }
    if (inFence && /^```\s*$/.test(line)) {
      const kind = /功能總覽|function map/i.test(heading) ? 'function-map' : /system reference/i.test(heading) ? 'system-reference' : 'user-flow';
      diagrams.push(parseMermaidDiagram(buffer.join('\n'), { title: heading, kind, id: `${slug(heading)}-${diagrams.length + 1}` }));
      inFence = false;
      continue;
    }
    if (inFence) buffer.push(line);
  }
  return { version: '1.0', source: sourceName, generatedAt: new Date().toISOString(), diagrams };
}

export function createWireframeMapping(document) {
  return {
    version: '1.0', source: document.source,
    flows: document.diagrams.filter(diagram => diagram.kind === 'user-flow').map(diagram => {
      const candidates = diagram.nodes.filter(node => node.uiCandidate);
      const touchpoints = candidates.map((node, index) => ({
        id: `${diagram.id}-ui-${index + 1}`, sourceNodeId: node.id, label: node.label,
        type: node.kind === 'user-action' ? 'interaction' : node.kind === 'error' ? 'error-state' : node.kind === 'business-result' ? 'result-state' : 'feedback-state',
        suggestedComponent: suggestWireframeComponent(node.label, node.kind),
        reviewRequired: true,
      }));
      return {
        flowId: diagram.id, title: diagram.title, touchpoints,
        backgroundNodes: diagram.nodes.filter(node => !node.visibleToUser).map(node => ({ id: node.id, label: node.label, reason: 'Background system/evidence behavior; do not draw as a user action.' })),
        qualityGate: ['Every user action has a visible affordance', 'Every response/error has a UI state', 'Background nodes remain outside the wireframe', 'Screen boundaries are confirmed by a designer'],
      };
    }),
  };
}

function suggestWireframeComponent(label, kind) {
  if (/不顯示.*trigger|no trigger/i.test(label)) return 'BrowserFrame with absent trigger state';
  if (/trigger/i.test(label)) return 'FloatingTrigger anchored to SelectionHighlight';
  if (kind === 'error') return 'WireModal or inline error state';
  if (/選取|反白|selection/i.test(label)) return 'SelectionHighlight + FloatingTrigger';
  if (/輸入|問題|submit|送出/i.test(label)) return 'ChatPanel + WireInput + WireButton';
  if (/閱讀|顯示|回答|說明/i.test(label)) return 'ChatPanel + MessageBubble';
  if (/AIA|assistant|panel/i.test(label)) return 'BrowserFrame + SidePanel';
  if (/開啟|產品頁|網站|page/i.test(label)) return 'BrowserFrame';
  return kind === 'user-action' ? 'WireButton or contextual control' : 'WireBlock + WireText';
}
