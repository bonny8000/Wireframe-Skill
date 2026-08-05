function rankNodes(diagram) {
  const ranks = new Map(diagram.nodes.map(node => [node.id, 0]));
  // Invisible alignment edges still constrain reading order even though they
  // are not rendered as visible connectors.
  const edges = diagram.edges.filter(edge => !edge.recovery);
  for (let pass = 0; pass < diagram.nodes.length; pass += 1) {
    let changed = false;
    for (const edge of edges) {
      // A cross-lane handoff describes the same moment from another
      // responsibility. Keep both nodes in the same visual column.
      const rankStep = edge.handoff ? 0 : 1;
      const next = Math.min(diagram.nodes.length - 1, (ranks.get(edge.from) || 0) + rankStep);
      if (next > (ranks.get(edge.to) || 0)) { ranks.set(edge.to, next); changed = true; }
    }
    if (!changed) break;
  }
  return ranks;
}

export function layoutDiagram(diagram, options = {}) {
  const nodeWidth = options.nodeWidth || 195;
  const nodeHeight = options.nodeHeight || 66;
  const decisionSize = options.decisionSize || 112;
  const rankGap = options.rankGap || 62;
  const laneGap = options.laneGap || 36;
  const laneHeaderHeight = options.laneHeaderHeight || 74;
  const titleHeight = options.titleHeight || 78;
  const titleGap = options.titleGap || 38;
  const padding = options.padding || 28;
  const ranks = rankNodes(diagram);
  const laneOrder = new Map(diagram.lanes.map((lane, index) => [lane.id, index]));
  const occupancy = new Map();
  const slotCounts = new Map();
  const rankedNodes = diagram.nodes.map(node => {
    const rank = ranks.get(node.id) || 0;
    const lane = laneOrder.get(node.lane) ?? 0;
    const key = `${lane}:${rank}`;
    const slot = occupancy.get(key) || 0;
    occupancy.set(key, slot + 1);
    slotCounts.set(lane, Math.max(slotCounts.get(lane) || 1, slot + 1));
    return { ...node, rank, laneIndex: lane, slot };
  });
  const lanes = diagram.lanes.map((lane, index) => {
    const slots = slotCounts.get(index) || 1;
    const contentHeight = slots * nodeHeight + Math.max(0, slots - 1) * 54;
    const minHeight = lane.type === 'user' ? 185 : 207;
    const height = Math.max(minHeight, laneHeaderHeight + contentHeight + 40);
    const y = index === 0
      ? padding + titleHeight + titleGap
      : diagram.lanes.slice(0, index).reduce((sum, _item, laneIndex) => {
          const priorSlots = slotCounts.get(laneIndex) || 1;
          const priorContent = priorSlots * nodeHeight + Math.max(0, priorSlots - 1) * 54;
          const priorMin = diagram.lanes[laneIndex].type === 'user' ? 185 : 207;
          return sum + Math.max(priorMin, laneHeaderHeight + priorContent + 40) + laneGap;
        }, padding + titleHeight + titleGap);
    return { ...lane, y, height, index: index + 1 };
  });
  const nodes = rankedNodes.map(node => {
    const lane = lanes[node.laneIndex];
    const decision = node.kind === 'decision' || node.shape === 'decision';
    const width = decision ? decisionSize : nodeWidth;
    const height = decision ? decisionSize : nodeHeight;
    const x = padding + 64 + node.rank * (nodeWidth + rankGap) + (nodeWidth - width) / 2;
    const y = lane.y + laneHeaderHeight + node.slot * (nodeHeight + 54);
    return { ...node, x, y, width, height };
  });
  const byId = new Map(nodes.map(node => [node.id, node]));
  const routeUse = new Map();
  const edges = diagram.edges.filter(edge => edge.style !== 'alignment').map(edge => {
    const from = byId.get(edge.from); const to = byId.get(edge.to);
    if (!from || !to) return { ...edge, points: [] };
    if (edge.recovery) {
      const recoveryY = Math.max(...lanes.map(lane => lane.y + lane.height)) - 18;
      const start = { x: from.x + from.width / 2, y: from.y + from.height };
      const end = { x: to.x + to.width / 2, y: to.y + to.height };
      return { ...edge, points: [start, { x: start.x, y: recoveryY }, { x: end.x, y: recoveryY }, end] };
    }
    if (edge.handoff) {
      const movingDown = to.y > from.y;
      const start = { x: from.x + from.width / 2, y: movingDown ? from.y + from.height : from.y };
      const end = { x: to.x + to.width / 2, y: movingDown ? to.y : to.y + to.height };
      const midY = (start.y + end.y) / 2;
      return { ...edge, points: [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end] };
    }
    const reverse = to.x <= from.x;
    const start = { x: reverse ? from.x : from.x + from.width, y: from.y + from.height / 2 };
    const end = { x: reverse ? to.x + to.width : to.x, y: to.y + to.height / 2 };
    const routeKey = `${Math.min(from.rank,to.rank)}:${Math.max(from.rank,to.rank)}`;
    const routeIndex = routeUse.get(routeKey) || 0; routeUse.set(routeKey, routeIndex + 1);
    const bendOffset = routeIndex * 12;
    const midX = reverse ? Math.min(start.x, end.x) - 36 - bendOffset : (start.x + end.x) / 2 + bendOffset;
    return { ...edge, points: [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end] };
  });
  const maxRank = Math.max(0, ...nodes.map(node => node.rank));
  const width = Math.max(980, padding * 2 + 64 + (maxRank + 1) * nodeWidth + maxRank * rankGap + 36);
  const height = Math.max(360, (lanes.at(-1)?.y || padding) + (lanes.at(-1)?.height || 220) + padding);
  return { ...diagram, lanes, nodes, edges, width, height, nodeWidth, nodeHeight, laneGap, laneHeaderHeight, titleHeight, titleGap, padding };
}

export function partitionDiagram(diagram, maxNodes = 18) {
  if (diagram.nodes.length <= maxNodes) return [{ ...diagram, page: 1, pageCount: 1 }];
  const layout = layoutDiagram(diagram);
  const rankGroups = new Map();
  for (const node of layout.nodes) {
    if (!rankGroups.has(node.rank)) rankGroups.set(node.rank, []);
    rankGroups.get(node.rank).push(node.id);
  }
  const pages = []; let current = [];
  for (const ids of [...rankGroups.entries()].sort((a,b) => a[0]-b[0]).map(([,ids]) => ids)) {
    if (current.length && current.length + ids.length > maxNodes) { pages.push(current); current = []; }
    current.push(...ids);
  }
  if (current.length) pages.push(current);
  const nodePage = new Map();
  pages.forEach((ids, pageIndex) => ids.forEach(id => nodePage.set(id, pageIndex)));
  return pages.map((ids, index) => {
    const idSet = new Set(ids);
    const nodes = diagram.nodes.filter(node => idSet.has(node.id));
    const edges = diagram.edges.filter(edge => idSet.has(edge.from) && idSet.has(edge.to));
    for (const edge of diagram.edges.filter(edge => nodePage.get(edge.from) !== nodePage.get(edge.to))) {
      if (nodePage.get(edge.from) === index) {
        const source = diagram.nodes.find(node => node.id === edge.from);
        const target = diagram.nodes.find(node => node.id === edge.to);
        const continuationId = `continuation-out-${edge.id}`;
        nodes.push({ id: continuationId, label: `Continue on page ${(nodePage.get(edge.to) ?? index) + 1} → ${target?.label || edge.to}`, lane: source?.lane || 'main', laneType: source?.laneType || 'user', shape: 'action', className: 'continuation', kind: 'continuation', tone: 'neutral', visibleToUser: false, uiCandidate: false });
        edges.push({ ...edge, id: `${edge.id}-out`, to: continuationId, label: edge.label || 'Continues', continuation: true, recovery: false });
      }
      if (nodePage.get(edge.to) === index) {
        const source = diagram.nodes.find(node => node.id === edge.from);
        const target = diagram.nodes.find(node => node.id === edge.to);
        const continuationId = `continuation-in-${edge.id}`;
        nodes.push({ id: continuationId, label: `From page ${(nodePage.get(edge.from) ?? index) + 1} · ${source?.label || edge.from}`, lane: target?.lane || 'main', laneType: target?.laneType || 'user', shape: 'action', className: 'continuation', kind: 'continuation', tone: 'neutral', visibleToUser: false, uiCandidate: false });
        edges.push({ ...edge, id: `${edge.id}-in`, from: continuationId, label: edge.label || 'Continues', continuation: true, recovery: false });
      }
    }
    return { ...diagram, id: `${diagram.id}-page-${index+1}`, title: `${diagram.title} · ${index+1}/${pages.length}`, nodes, edges, page: index+1, pageCount: pages.length };
  });
}
