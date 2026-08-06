import { rankDiagram } from './flow-layout.js';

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

// The subgraph id is the author's deliberate name for the responsibility, so it
// decides the lane type. Only fall back to the label when the id says nothing —
// a label such as "SYSTEM REFERENCE ONLY｜沒有新的 User Action" mentions "User"
// while describing a system lane, and must not be read as a user lane.
function laneTypeFrom(value) {
  if (/system|automatic|background/.test(value)) return 'system';
  if (/evidence|source/.test(value)) return 'evidence';
  if (/error|failure/.test(value)) return 'error';
  if (/user|actor|customer/.test(value)) return 'user';
  return null;
}

function laneType(id, label) {
  return laneTypeFrom(String(id).toLowerCase())
    || laneTypeFrom(String(label).toLowerCase())
    || 'system';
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

  // A diagram with no subgraphs has no declared responsibility split. Only a
  // user-flow may default to a user lane; a function map is an inventory of
  // capabilities and a system reference is background work, so neither may
  // inherit the user-action treatment.
  if (!lanes.length) {
    const fallback = { 'system-reference': ['System flow', 'system'], 'function-map': ['Function map', 'reference'] }[metadata.kind] || ['Main flow', 'user'];
    lanes.push({ id: 'main', label: fallback[0], type: fallback[1], order: 0 });
  }
  const nodes = [...nodeMap.values()].map(node => {
    const lane = lanes.find(item => item.id === node.lane);
    const laneType = lane?.type || 'user';
    // A node is only a wireframe candidate when a user can perceive it. Kind
    // carries that judgement; the lane says who is responsible, not who sees it.
    const visibleToUser = node.kind === 'user-action' || node.kind === 'ui-feedback' || node.kind === 'business-result' || node.kind === 'error';
    return { ...node, laneType, visibleToUser, uiCandidate: visibleToUser && laneType !== 'reference' };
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
      // Wireframe states are reviewed in the order the flow reaches them, not
      // the order the author happened to declare the nodes — a Mermaid source
      // usually lists every user node, then every system node, which is not a
      // sequence anyone walks through.
      const ranks = rankDiagram(diagram);
      const declared = new Map(diagram.nodes.map((node, index) => [node.id, index]));
      const candidates = diagram.nodes.filter(node => node.uiCandidate).sort((a, b) =>
        (ranks.get(a.id) || 0) - (ranks.get(b.id) || 0) || declared.get(a.id) - declared.get(b.id));
      // Whether this flow has a conversational surface at all. Without it, the
      // panel-shaped suggestions below would put a chat panel into products that
      // have none — which is how a system built for one assistant stops being
      // usable for anything else.
      const conversational = diagram.nodes.some(node => CONVERSATIONAL.test(node.label));
      const touchpoints = candidates.map((node, index) => {
        const type = touchpointType(node);
        return {
          id: `${diagram.id}-ui-${index + 1}`, order: index + 1, sourceNodeId: node.id, label: node.label,
          type,
          suggestedComponent: suggestWireframeComponent(node.label, node.kind, type, conversational),
          reviewRequired: true,
        };
      });
      return {
        flowId: diagram.id, title: diagram.title, touchpoints,
        backgroundNodes: diagram.nodes.filter(node => !node.visibleToUser).map(node => ({ id: node.id, label: node.label, reason: 'Background system/evidence behavior; do not draw as a user action.' })),
        qualityGate: ['Every user action has a visible affordance', 'Every response/error has a UI state', 'Background nodes remain outside the wireframe', 'Screen boundaries are confirmed by a designer'],
      };
    }),
  };
}

// A failure node is not automatically a dialog. Copy that describes something
// being withheld — no trigger, nothing submitted, input preserved — is an
// absence rendered in place, and drawing it as a modal invents an interruption
// the flow never specified.
const SUPPRESSION = /不建立|不顯示|不送出|保留|維持|absent|suppress|no trigger|not shown|keep/i;

function touchpointType(node) {
  if (node.kind === 'user-action') return 'interaction';
  if (node.kind === 'error') return SUPPRESSION.test(node.label) ? 'blocked-state' : 'error-state';
  if (node.kind === 'business-result') return 'result-state';
  return 'feedback-state';
}

// Vocabulary that means "this product talks back in a panel". Only flows that
// use it get the conversational component suggestions.
const CONVERSATIONAL = /assistant|chat|conversation|panel|message|助理|對話|面板|訊息|回答/i;

function suggestWireframeComponent(label, kind, type, conversational = false) {
  if (/不顯示.*trigger|no trigger/i.test(label)) return 'BrowserFrame with absent trigger state';
  if (/trigger/i.test(label)) return 'FloatingTrigger anchored to SelectionHighlight';
  // Clicking a contextual action happens where that action is anchored — on the
  // host page beside the selection — not in the panel the click goes on to open.
  if (/點擊|click|tap/i.test(label) && /explain|ask|解釋|提問|問/i.test(label)) return 'FloatingTrigger anchored to SelectionHighlight';
  // A handoff leaves this flow. It is not a state of either surface, and
  // drawing it as one invents screens that belong to another journey. Only an
  // explicit hand-off to something that already exists counts — carrying on
  // into another topic inside the assistant is still the assistant.
  if (/交給|既有流程|handoff|hand off|existing flow|downstream/i.test(label)) return 'Existing downstream journey — out of scope for this wireframe';
  // Continuing into comparison or recommendation keeps the user in the panel;
  // the conversation changes subject, not surface.
  if (/繼續|比較|推薦|continue|compare|recommend/i.test(label)) return 'ChatPanel + MessageBubble';
  // Clarifying or resubmitting happens in the conversation, not on the page.
  if (/澄清|補充|追問|clarif|follow[- ]?up/i.test(label)) return 'ChatPanel + WireInput + WireButton';
  // Choosing different content is a page action; dropping the held context is a
  // panel action. A label that covers both belongs to the page, because that is
  // where the user has to go to do the first one.
  if (/改選|重新選取|reselect|select another/i.test(label)) return 'SelectionHighlight + FloatingTrigger';
  if (/清除 context|clear context|取代 context|replace context|清空 context/i.test(label)) return 'ChatPanel + MessageBubble';
  // A blocked state stays on the surface that produced it, so it must not be
  // routed to the error surface with the interrupting failures.
  if (type === 'blocked-state') return 'Inline unchanged state on the originating surface';
  // A failure arrives where answers arrive. Interrupting with a dialog moves
  // the outcome away from the place the user is reading, and makes a failure
  // feel categorically different from a limited answer when the difference is
  // one of degree. Route errors inline unless the flow explicitly says modal.
  if (kind === 'error') {
    if (/modal|dialog|彈窗|對話框/i.test(label)) return 'WireModal or inline error state';
    return conversational
      ? 'ChatPanel + MessageBubble (inline failure)'
      : 'Inline error state on the originating surface';
  }
  if (/選取|反白|selection/i.test(label)) return 'SelectionHighlight + FloatingTrigger';
  if (/輸入|問題|submit|送出|填寫|fill|form/i.test(label)) {
    return conversational ? 'ChatPanel + WireInput + WireButton' : 'WireInput + WireButton';
  }
  if (/閱讀|顯示|回答|說明|read|show|see/i.test(label)) {
    return conversational ? 'ChatPanel + MessageBubble' : 'WireBlock + WireText';
  }
  if (/assistant|panel|助理|面板/i.test(label)) return 'BrowserFrame + SidePanel';
  if (/開啟|產品頁|網站|page|list|open/i.test(label)) return 'BrowserFrame';
  return kind === 'user-action' ? 'WireButton or contextual control' : 'WireBlock + WireText';
}
