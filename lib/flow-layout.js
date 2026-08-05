function rankNodes(diagram) {
  const ranks = new Map(diagram.nodes.map(node => [node.id, 0]));
  const edges = diagram.edges.filter(edge => !edge.recovery && edge.style !== 'alignment');
  for (let pass = 0; pass < diagram.nodes.length; pass += 1) {
    let changed = false;
    for (const edge of edges) {
      const next = Math.min(diagram.nodes.length - 1, (ranks.get(edge.from) || 0) + 1);
      if (next > (ranks.get(edge.to) || 0)) { ranks.set(edge.to, next); changed = true; }
    }
    if (!changed) break;
  }
  return ranks;
}

export function layoutDiagram(diagram, options = {}) {
  const nodeWidth = options.nodeWidth || 224;
  const nodeHeight = options.nodeHeight || 76;
  const rankGap = options.rankGap || 112;
  const laneHeight = options.laneHeight || 156;
  const laneHeader = options.laneHeader || 156;
  const padding = options.padding || 32;
  const ranks = rankNodes(diagram);
  const laneOrder = new Map(diagram.lanes.map((lane, index) => [lane.id, index]));
  const occupancy = new Map();
  const nodes = diagram.nodes.map(node => {
    const rank = ranks.get(node.id) || 0;
    const lane = laneOrder.get(node.lane) ?? 0;
    const key = `${lane}:${rank}`;
    const slot = occupancy.get(key) || 0;
    occupancy.set(key, slot + 1);
    return { ...node, rank, x: padding + laneHeader + rank * (nodeWidth + rankGap), y: padding + lane * laneHeight + slot * (nodeHeight + 18), width: nodeWidth, height: nodeHeight };
  });
  const byId = new Map(nodes.map(node => [node.id, node]));
  const routeUse = new Map();
  const edges = diagram.edges.filter(edge => edge.style !== 'alignment').map(edge => {
    const from = byId.get(edge.from); const to = byId.get(edge.to);
    if (!from || !to) return { ...edge, points: [] };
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
  const width = padding * 2 + laneHeader + (maxRank + 1) * nodeWidth + maxRank * rankGap;
  const height = padding * 2 + Math.max(1, diagram.lanes.length) * laneHeight;
  return { ...diagram, nodes, edges, width, height, nodeWidth, nodeHeight, laneHeader, laneHeight, padding };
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
