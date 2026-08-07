// A resubmission or clarification loop makes the flow graph cyclic. Relaxing
// ranks over a cycle feeds back on itself, pushing every node in the loop to
// the clamp and collapsing the diagram into a single column — so the back edges
// are identified first and excluded from ranking. They are still drawn; they
// just do not get to say what comes after what.
function backEdges(diagram, edges) {
  const adjacency = new Map(diagram.nodes.map(node => [node.id, []]));
  for (const edge of edges) if (adjacency.has(edge.from) && adjacency.has(edge.to)) adjacency.get(edge.from).push(edge);
  const state = new Map();
  const found = new Set();
  const visit = start => {
    const stack = [{ id: start, index: 0 }];
    state.set(start, 1);
    while (stack.length) {
      const frame = stack.at(-1);
      const outgoing = adjacency.get(frame.id) || [];
      if (frame.index >= outgoing.length) { state.set(frame.id, 2); stack.pop(); continue; }
      const edge = outgoing[frame.index]; frame.index += 1;
      const seen = state.get(edge.to) || 0;
      if (seen === 1) found.add(edge.id);
      else if (seen === 0) { state.set(edge.to, 1); stack.push({ id: edge.to, index: 0 }); }
    }
  };
  for (const node of diagram.nodes) if (!state.get(node.id)) visit(node.id);
  return found;
}

// Branch labels are drawn to the right of their anchor, so they extend the
// canvas. CJK glyphs are full-width, Latin roughly half.
function labelWidth(label = '') {
  return [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 8), 0);
}

export function rankDiagram(diagram) { return rankNodes(diagram); }

function rankNodes(diagram) {
  const ranks = new Map(diagram.nodes.map(node => [node.id, 0]));
  // Invisible alignment edges still constrain reading order even though they
  // are not rendered as visible connectors.
  const candidates = diagram.edges.filter(edge => !edge.recovery);
  const loops = backEdges(diagram, candidates);
  const edges = candidates.filter(edge => !loops.has(edge.id));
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

// A diamond's usable text box is the square inscribed in it — side/√2 — so a
// long condition must grow the diamond rather than shrink the type. Solving for
// a roughly square block of wrapped text gives the inscribed side; the diamond
// is √2 times that, never smaller than the specified default.
function decisionSizeFor(label = '', minimum = 112) {
  const lineHeight = 20;
  const glyphs = [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 7.6), 0);
  const inscribed = Math.sqrt(Math.max(glyphs, 1) * lineHeight);
  return Math.max(minimum, Math.ceil((inscribed * 1.414) / 4) * 4);
}

// An action card must grow to fit its label. Clamping every node to one height
// and letting the copy overflow is the same failure as shrinking the type — the
// spec forbids both, and a three-line label is a legitimate step name.
function actionHeightFor(label = '', width, minimum) {
  const glyphs = [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 7.8), 0);
  const lines = Math.max(1, Math.ceil(glyphs / (width - 26)));
  return Math.max(minimum, lines * 21 + 18);
}

// "Connectors may not cross node labels." A segment is allowed to touch the
// nodes it connects; passing through any other node's box is a violation.
function crossesNode(points, nodes, endpointIds) {
  const excluded = new Set(endpointIds);
  for (let index = 1; index < points.length; index += 1) {
    const a = points[index - 1], b = points[index];
    const minX = Math.min(a.x, b.x), maxX = Math.max(a.x, b.x);
    const minY = Math.min(a.y, b.y), maxY = Math.max(a.y, b.y);
    for (const node of nodes) {
      if (excluded.has(node.id)) continue;
      if (minX < node.x + node.width && maxX > node.x && minY < node.y + node.height && maxY > node.y) return true;
    }
  }
  return false;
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
  const recoveryLane = options.recoveryLane || 26;
  const recoveryStep = options.recoveryStep || 14;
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
    const decision = node.kind === 'decision' || node.shape === 'decision';
    const size = decision ? decisionSizeFor(node.label, decisionSize) : 0;
    return {
      ...node, rank, laneIndex: lane, slot,
      width: decision ? size : nodeWidth,
      height: decision ? size : actionHeightFor(node.label, nodeWidth, nodeHeight),
    };
  });

  // A slot is only as tall as the tallest node sitting in it, and a long
  // condition grows its diamond, so lane heights are measured from the placed
  // nodes. Assuming every slot is `nodeHeight` tall lets a diamond overflow the
  // lane card it belongs to.
  const slotHeights = new Map();
  for (const node of rankedNodes) {
    const key = `${node.laneIndex}:${node.slot}`;
    slotHeights.set(key, Math.max(slotHeights.get(key) || nodeHeight, node.height));
  }
  // A recovery route runs below the node field but must stay inside the lane
  // card. Drawing it in the white space under the card makes the diagram look
  // unfinished and detaches the route from the responsibility it belongs to, so
  // the last lane is grown to hold the channel instead.
  const recoveryIds = diagram.edges.filter(edge => edge.style !== 'alignment' && edge.recovery).map(edge => edge.id);
  const recoveryGutter = recoveryIds.length ? recoveryLane + recoveryIds.length * recoveryStep : 0;
  const laneMetrics = diagram.lanes.map((lane, index) => {
    const slots = slotCounts.get(index) || 1;
    const heights = Array.from({ length: slots }, (_value, slot) => slotHeights.get(`${index}:${slot}`) || nodeHeight);
    const contentHeight = heights.reduce((sum, value) => sum + value, 0) + Math.max(0, slots - 1) * 54;
    const minHeight = lane.type === 'user' ? 185 : 207;
    const channel = index === diagram.lanes.length - 1 ? recoveryGutter : 0;
    return { heights, height: Math.max(minHeight, laneHeaderHeight + contentHeight + 40) + channel };
  });
  const lanes = diagram.lanes.map((lane, index) => {
    const y = laneMetrics.slice(0, index).reduce((sum, metric) => sum + metric.height + laneGap, padding + titleHeight + titleGap);
    return { ...lane, y, height: laneMetrics[index].height, index: index + 1 };
  });

  const nodes = rankedNodes.map(node => {
    const lane = lanes[node.laneIndex];
    const heights = laneMetrics[node.laneIndex].heights;
    const slotTop = heights.slice(0, node.slot).reduce((sum, value) => sum + value + 54, 0);
    const x = padding + 64 + node.rank * (nodeWidth + rankGap) + (nodeWidth - node.width) / 2;
    // Centre within the slot so a tall diamond and a standard action card share
    // a common axis instead of hanging from a shared top edge.
    const y = lane.y + laneHeaderHeight + slotTop + (heights[node.slot] - node.height) / 2;
    return { ...node, x, y };
  });
  const byId = new Map(nodes.map(node => [node.id, node]));

  // Several connectors can touch one node on the same side. Landing them all on
  // the centre of that side stacks the arrowheads into a single mark, and the
  // reader cannot tell whether two branches converge there or one relationship
  // has been drawn twice. Each endpoint therefore takes its own slot along the
  // side it touches. The fan stays small on purpose: it has to read as several
  // connectors meeting one node, not as connectors aimed somewhere else, so it
  // is capped and additionally clamped to the node's own height.
  // Handoffs are excluded — they already fan across the node's width, because
  // they arrive on the top or bottom edge rather than the sides.
  const ENDPOINT_STEP = 9, ENDPOINT_SPREAD = 10;
  const endpointKey = (nodeId, side) => `${nodeId}:${side}`;
  // Within a lane every connector leaves on the right and arrives on the left,
  // whichever way it travels. The alternative — mirroring for edges that run
  // backwards — puts an outgoing connector on the same edge of the box that
  // incoming ones use, and the reader then has to trace each line's arrowhead
  // to find out which way it goes. One side means "into this step" and the
  // other means "on from it", and the box reads directionally on sight.
  // Handoffs normally cross lanes on the top and bottom edges, which is a
  // different pair of sides carrying the same in/out split — but one whose
  // column is blocked detours and arrives on the left like anything else. Which
  // of the two it will be is not known until the route is chosen, so every
  // handoff is registered here. A handoff that ends up going straight down
  // simply never asks for its slot; the cost is that the other connectors on
  // that side fan a little tighter than they strictly need to.
  const endpointSides = edge => {
    const from = byId.get(edge.from), to = byId.get(edge.to);
    if (!from || !to) return null;
    return { start: 'right', end: 'left' };
  };
  const endpointUse = new Map();
  for (const edge of diagram.edges) {
    if (edge.style === 'alignment') continue;
    const sides = endpointSides(edge);
    if (!sides) continue;
    for (const [nodeId, side] of [[edge.from, sides.start], [edge.to, sides.end]]) {
      const key = endpointKey(nodeId, side);
      if (!endpointUse.has(key)) endpointUse.set(key, []);
      endpointUse.get(key).push(edge.id);
    }
  }
  // The step shrinks to fit rather than the offsets being clamped. Clamping is
  // what it looks like when a fan is asked for more room than it has: the
  // outermost connectors all pin to the same limit and land back on one point,
  // which is the collision the fan exists to prevent, now only at the edges.
  // A node can both receive from the lane above and hand back to it, and the two
  // handoffs then meet the same edge of its box — the in/out split that holds on
  // the left and right sides breaks on the top and bottom ones. Forcing the
  // return to leave the far side instead would send it the length of the lane
  // and back, so the two are biased apart *along* the shared edge: arrivals left
  // of centre, departures right, which is the direction the flow already reads.
  // A node without that collision keeps the straight vertical a handoff wants.
  const HANDOFF_SIDE_BIAS = 0.18;
  const handoffSideUse = new Map();
  for (const edge of diagram.edges) {
    if (edge.style === 'alignment' || edge.recovery || !edge.handoff) continue;
    const from = byId.get(edge.from), to = byId.get(edge.to);
    if (!from || !to) continue;
    const down = to.y > from.y;
    for (const [nodeId, side, dir] of [[edge.from, down ? 'bottom' : 'top', 'out'], [edge.to, down ? 'top' : 'bottom', 'in']]) {
      const key = `${nodeId}:${side}`;
      if (!handoffSideUse.has(key)) handoffSideUse.set(key, { in: 0, out: 0 });
      handoffSideUse.get(key)[dir] += 1;
    }
  }
  const handoffBias = (nodeId, side, dir, node) => {
    const use = handoffSideUse.get(`${nodeId}:${side}`);
    if (!use || !use.in || !use.out) return 0;
    return (dir === 'out' ? 1 : -1) * node.width * HANDOFF_SIDE_BIAS;
  };

  const endpointOffset = (edge, nodeId, side, node) => {
    const list = endpointUse.get(endpointKey(nodeId, side)) || [];
    if (list.length < 2) return 0;
    const index = Math.max(0, list.indexOf(edge.id));
    const limit = Math.min(ENDPOINT_SPREAD, Math.max(0, node.height / 2 - 10));
    const step = Math.min(ENDPOINT_STEP, (2 * limit) / (list.length - 1));
    return (index - (list.length - 1) / 2) * step;
  };

  const routeUse = new Map();
  // Vertical runs already drawn. A channel that is clear of nodes can still sit
  // on top of another connector, which draws two relationships as one line.
  const verticalRuns = [];
  const horizontalRuns = [];
  const runIsFree = (x, y0, y1) => !verticalRuns.some(run =>
    Math.abs(run.x - x) < 6 && Math.min(y0, y1) < run.y1 - 4 && Math.max(y0, y1) > run.y0 + 4);
  const bandIsFree = (y, x0, x1) => !horizontalRuns.some(run =>
    Math.abs(run.y - y) < 6 && Math.min(x0, x1) < run.x1 - 4 && Math.max(x0, x1) > run.x0 + 4);
  // How much of a column is already carrying another connector. `runIsFree` is
  // the yes/no form of this; where nothing is free, the least-shared column is
  // still much better than an arbitrary one.
  const runCost = (x, y0, y1) => verticalRuns.reduce((total, run) => {
    if (Math.abs(run.x - x) >= 6) return total;
    return total + Math.max(0, Math.min(Math.max(y0, y1), run.y1) - Math.max(Math.min(y0, y1), run.y0));
  }, 0);
  const claimRun = points => {
    for (let index = 1; index < points.length; index += 1) {
      const a = points[index - 1], b = points[index];
      if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) > 4) verticalRuns.push({ x: a.x, y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) });
      else if (Math.abs(a.y - b.y) < 0.5 && Math.abs(a.x - b.x) > 4) horizontalRuns.push({ y: a.y, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x) });
    }
  };
  // A recovery route belongs outside the node field, below every lane card, so
  // it can never pass under a node or a lane heading on its way back.
  const lanesBottom = Math.max(padding, ...lanes.map(lane => lane.y + lane.height));
  const recoveryChannels = recoveryIds;
  // Channels sit inside the grown lane, counted up from its bottom edge.
  const recoveryTop = lanesBottom - recoveryGutter;
  // Horizontal bands that hold no nodes, nearest first: the gaps between rows of
  // nodes, then the space below every lane. A connector that cannot find a
  // vertical corridor detours along one of these.
  const rows = [...new Set(nodes.map(node => node.y))].sort((a, b) => a - b);
  const detourBands = rows.slice(0, -1).map((top, index) => {
    const rowBottom = Math.max(...nodes.filter(node => node.y === top).map(node => node.y + node.height));
    return (rowBottom + rows[index + 1]) / 2;
  }).filter(band => nodes.every(node => band <= node.y || band >= node.y + node.height));
  if (recoveryGutter) detourBands.push(recoveryTop + recoveryLane / 2 + recoveryChannels.length * recoveryStep);
  const edges = diagram.edges.filter(edge => edge.style !== 'alignment').map(edge => {
    const from = byId.get(edge.from); const to = byId.get(edge.to);
    if (!from || !to) return { ...edge, points: [] };
    if (edge.recovery) {
      // Dropping straight down from the source and rising straight up into the
      // target sends both vertical runs through the lanes in between — and a
      // handoff deliberately parks the system node directly under the action it
      // serves, so that route crosses it. Both risers therefore travel in the
      // gap between rank columns, and the long run stays below every lane.
      const channel = Math.max(0, recoveryChannels.indexOf(edge.id));
      const recoveryY = recoveryTop + recoveryLane / 2 + channel * recoveryStep;
      const gutter = 36 + channel * 12;
      // A recovery runs backwards, but it still leaves on the right and arrives
      // on the left. Leaving on the left put it on the same edge of the box that
      // the step's own input uses, so a node offering a way back appeared to
      // have two lines coming in.
      const start = { x: from.x + from.width, y: from.y + from.height / 2 + endpointOffset(edge, edge.from, 'right', from) };
      const end = { x: to.x, y: to.y + to.height / 2 + endpointOffset(edge, edge.to, 'left', to) };
      // Leaving on the right puts these risers in the gutters forward edges also
      // use, so each steps away from its box until it has a column of its own —
      // outward in both cases, which is away from the node it belongs to rather
      // than into the one next door.
      let exitX = from.x + from.width + gutter;
      let enterX = to.x - gutter;
      for (let nudge = 0; nudge < 8 && !runIsFree(exitX, start.y, recoveryY); nudge += 1) exitX += 9;
      for (let nudge = 0; nudge < 8 && !runIsFree(enterX, recoveryY, end.y); nudge += 1) enterX -= 9;
      const recoveryPoints = [
        start,
        { x: exitX, y: start.y },
        { x: exitX, y: recoveryY },
        { x: enterX, y: recoveryY },
        { x: enterX, y: end.y },
        end,
      ];
      claimRun(recoveryPoints);
      return { ...edge, points: recoveryPoints };
    }
    if (edge.handoff) {
      const movingDown = to.y > from.y;
      // Several handoffs can arrive at one node. Entering on the same centre
      // line draws them as a single connector, so each approach is offset
      // within the target's width and each departure within the source's.
      const siblings = diagram.edges.filter(other => other.handoff && other.to === edge.to);
      const arrival = Math.max(0, siblings.findIndex(other => other.id === edge.id));
      const spread = Math.min(to.width, from.width) / (siblings.length + 1);
      const offset = siblings.length > 1 ? (arrival + 1) * spread - Math.min(to.width, from.width) / 2 : 0;
      // The departure is offset within the source the same way the approach is
      // offset within the target. Reusing the arrival offset for both puts every
      // handoff that leaves one node for a different target on one departure
      // point, which draws several relationships starting from a single mark.
      const leaving = diagram.edges.filter(other => other.handoff && other.from === edge.from);
      const departure = Math.max(0, leaving.findIndex(other => other.id === edge.id));
      const fromSpread = from.width / (leaving.length + 1);
      const startOffset = leaving.length > 1 ? (departure + 1) * fromSpread - from.width / 2 : offset;
      const start = { x: from.x + from.width / 2 + startOffset + handoffBias(edge.from, movingDown ? 'bottom' : 'top', 'out', from), y: movingDown ? from.y + from.height : from.y };
      const end = { x: to.x + to.width / 2 + offset + handoffBias(edge.to, movingDown ? 'top' : 'bottom', 'in', to), y: movingDown ? to.y : to.y + to.height };
      const midY = (start.y + end.y) / 2;
      const direct = [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
      // A handoff wants a plain vertical line in the shared column. When a
      // branch has stacked siblings in that column the line would run straight
      // through one of them, so it steps out into the gutter beside the column
      // instead — still orthogonal, still the same rank.
      if (!crossesNode(direct, nodes, [edge.from, edge.to])) return { ...edge, points: direct };
      // Stacked siblings block the shared column. Step out into the gutter
      // beside each column and make the long run along the gap between the two
      // lane cards, which is the one horizontal band that holds no nodes.
      const fromLane = lanes[from.laneIndex], toLane = lanes[to.laneIndex];
      const upper = fromLane.y <= toLane.y ? fromLane : toLane;
      const lower = fromLane.y <= toLane.y ? toLane : fromLane;
      let bandY = upper === lower ? midY : (upper.y + upper.height + lower.y) / 2;
      for (let nudge = 0; nudge < 6 && !bandIsFree(bandY, from.x, to.x); nudge += 1) bandY += 7;

      // Two detours can land on the same gutter, so each shifts until it has a
      // column of its own.
      // Having left the shared column, this is no longer a vertical handoff but
      // an ordinary run between two boxes, so it obeys the same rule: out on the
      // right, in on the left. Arriving on the right put an incoming line on the
      // side the target's own outputs leave from.
      let exitX = from.x + from.width + rankGap / 2;
      let enterX = to.x - rankGap / 2;
      for (let nudge = 0; nudge < 8 && !runIsFree(exitX, from.y, bandY); nudge += 1) exitX += 11;
      for (let nudge = 0; nudge < 8 && !runIsFree(enterX, bandY, to.y); nudge += 1) enterX -= 11;
      // Now that it arrives on the left, it takes a slot in that side's fan like
      // any other connector. Without one it lands on the target's exact centre,
      // where an ordinary edge into the same node already is.
      const detourStartY = from.y + from.height / 2 + endpointOffset(edge, edge.from, 'right', from);
      const detourEndY = to.y + to.height / 2 + endpointOffset(edge, edge.to, 'left', to);
      const detourPoints = [
        { x: from.x + from.width, y: detourStartY },
        { x: exitX, y: detourStartY },
        { x: exitX, y: bandY },
        { x: enterX, y: bandY },
        { x: enterX, y: detourEndY },
        { x: to.x, y: detourEndY },
      ];
      claimRun(detourPoints);
      return { ...edge, points: detourPoints };
    }
    // Out on the right, in on the left, whichever way the edge travels. An edge
    // running backwards does not mirror to left-out/right-in: that would put an
    // outgoing line on the same side of the box as the incoming ones, and the
    // side a line touches would stop telling the reader anything. It goes out to
    // the right and comes back around instead — longer, but the box still says
    // which side is "in" and which is "on".
    const backward = to.x <= from.x;
    const start = { x: from.x + from.width, y: from.y + from.height / 2 + endpointOffset(edge, edge.from, 'right', from) };
    const end = { x: to.x, y: to.y + to.height / 2 + endpointOffset(edge, edge.to, 'left', to) };
    const routeKey = `${Math.min(from.rank,to.rank)}:${Math.max(from.rank,to.rank)}`;
    const routeIndex = routeUse.get(routeKey) || 0; routeUse.set(routeKey, routeIndex + 1);
    // A backward edge has no corridor between its endpoints to run down — the
    // whole span between them is full of the nodes it is travelling back past.
    // It goes straight to the detour below, which leaves right, runs along a
    // band holding no nodes, and approaches the target from its left.
    // Parallel branches out of one node need separate vertical channels, but the
    // corridor between two rank columns is only `rankGap` wide. An unclamped
    // offset walks the channel into the next column and draws the connector
    // straight through a node, so every channel is kept inside the corridor.
    const corridor = [Math.min(start.x, end.x) + 6, Math.max(start.x, end.x) - 6];
    // Fan outwards from the centre so early branches stay near the direct line.
    const spread = Math.ceil(routeIndex / 2) * 12 * (routeIndex % 2 ? -1 : 1);
    const centre = (start.x + end.x) / 2;
    const low = Math.min(...corridor), high = Math.max(...corridor);
    const clamp = value => Math.min(Math.max(value, low), high);
    // A wide sibling in the source column can reach into the corridor, so the
    // preferred channel is only used when it is actually clear. Otherwise sweep
    // the corridor for the nearest channel that crosses nothing.
    const candidates = [clamp(centre + spread)];
    for (let offset = 6; offset <= high - low; offset += 6) candidates.push(clamp(centre + spread - offset), clamp(centre + spread + offset));
    // Only a forward edge has a corridor between its endpoints to run down. For
    // a backward one every column between them lies inside the node it is
    // travelling back past, and a channel found there would reach the target's
    // left edge from the right — the arrowhead landing inside the box rather
    // than on its edge. It goes to the detour instead.
    const route = backward ? undefined : candidates.find(midX =>
      !crossesNode([start, { x: midX, y: start.y }, { x: midX, y: end.y }, end], nodes, [edge.from, edge.to])
      && runIsFree(midX, start.y, end.y));
    if (route !== undefined) {
      const points = [start, { x: route, y: start.y }, { x: route, y: end.y }, end];
      claimRun(points);
      return { ...edge, points };
    }
    // An edge that skips ranks along its own row has no clear corridor: the
    // straight line runs through every node in between. Detour through a
    // horizontal band that holds no nodes — between two rows if one is free,
    // otherwise below every lane.
    // Two detours can choose the same band and the same risers. `bandIsFree`
    // only tests the horizontal leg, so without this the pair shares both
    // vertical runs and is drawn as a single line for their whole shared
    // length — and when the two risers also land on one column, the detour
    // collapses into one straight line carrying two relationships. Each riser
    // therefore steps sideways until it has a column of its own, the same way
    // the handoff detour above already does.
    const detour = detourBands.filter(band => bandIsFree(band, start.x, end.x)).map(band => {
      let exitX = from.x + from.width + rankGap / 2;
      let enterX = to.x - rankGap / 2;
      // Each riser steps away from its own box, never toward it: nudging the
      // approach rightward walks it into the target it is about to enter.
      for (let nudge = 0; nudge < 8 && !runIsFree(exitX, start.y, band); nudge += 1) exitX += 11;
      for (let nudge = 0; nudge < 8 && !runIsFree(enterX, band, end.y); nudge += 1) enterX -= 11;
      return [start, { x: exitX, y: start.y }, { x: exitX, y: band }, { x: enterX, y: band }, { x: enterX, y: end.y }, end];
    }).find(points => !crossesNode(points, nodes, [edge.from, edge.to]));
    if (detour) { claimRun(detour); return { ...edge, points: detour }; }
    // No column in the corridor is completely clear — a node fanning out to more
    // targets than the corridor has channels, which is the ordinary shape of a
    // function map. Taking a fixed column then stacks every one of those edges
    // on top of each other for their whole length. Spread them instead: take the
    // column that shares the least with what is already drawn, so the overlap
    // that cannot be avoided is at least distributed.
    // A backward edge with no free band still may not fall back to a straight
    // channel, which would reach the target's left edge from inside the box.
    // It takes the route below every node, which by construction holds none.
    if (backward) {
      const band = detourBands.at(-1) ?? Math.max(...nodes.map(node => node.y + node.height)) + 24;
      let exitX = from.x + from.width + rankGap / 2;
      let enterX = to.x - rankGap / 2;
      for (let nudge = 0; nudge < 8 && !runIsFree(exitX, start.y, band); nudge += 1) exitX += 11;
      for (let nudge = 0; nudge < 8 && !runIsFree(enterX, band, end.y); nudge += 1) enterX -= 11;
      const around = [start, { x: exitX, y: start.y }, { x: exitX, y: band }, { x: enterX, y: band }, { x: enterX, y: end.y }, end];
      claimRun(around);
      return { ...edge, points: around };
    }
    const midX = candidates.reduce((best, option) =>
      runCost(option, start.y, end.y) < runCost(best, start.y, end.y) ? option : best, clamp(centre + spread));
    const fallback = [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
    claimRun(fallback);
    return { ...edge, points: fallback };
  });
  const maxRank = Math.max(0, ...nodes.map(node => node.rank));
  // The canvas is clipped when it is rendered, so it must be measured from what
  // was actually placed — nodes and routed connector points — rather than from
  // the rank/lane arithmetic alone. Any disagreement between the two silently
  // cuts content out of the diagram.
  const points = edges.flatMap(edge => edge.points || []);
  // A branch label anchored beside its target lands on that node's box. Put it
  // on the connector's vertical run instead — that run is already routed
  // through a corridor no node occupies, so the label cannot collide with one.
  // A label anchored to its connector can still land on a node, and an unreadable
  // label is as bad as a missing one. Each label is offered several positions
  // along its own connector and takes the first that touches nothing.
  // A lane heading is text too. Routing a branch label clear of every node but
  // straight through "LINE 2 — SYSTEM FLOW" trades one collision for another.
  const headings = lanes.map(lane => ({
    x: padding + 14, y: lane.y + 14,
    width: 66 + labelWidth(lane.label), height: 36,
  }));
  const obstacles = [...nodes, ...headings];
  // How much of a label would sit on something. A dense flow cannot always
  // offer a clear position, so the fallback takes the least-covered one rather
  // than the first tried.
  const labelCost = (x, y, width) => obstacles.reduce((total, box) => {
    const overlapX = Math.min(x + width, box.x + box.width) - Math.max(x, box.x);
    const overlapY = Math.min(y + 4, box.y + box.height) - Math.max(y - 15, box.y);
    return total + (overlapX > 0 && overlapY > 0 ? overlapX * overlapY : 0);
  }, 0);
  const labelClear = (x, y, width) => labelCost(x, y, width) === 0;
  for (const edge of edges) {
    if (!edge.label || !edge.points?.length) continue;
    const width = labelWidth(edge.label);
    const riser = edge.points.slice(1).findIndex((point, index) => point.x === edge.points[index].x && point.y !== edge.points[index].y);
    const candidates = [];
    if (riser >= 0) {
      const a = edge.points[riser], b = edge.points[riser + 1];
      const mid = (a.y + b.y) / 2;
      const near = Math.min(a.y, b.y) + 18, far = Math.max(a.y, b.y) - 6;
      for (const y of [mid, near, far]) candidates.push({ x: a.x + 7, y }, { x: a.x - width - 7, y });
    }
    const a = edge.points[0], b = edge.points.at(-1);
    const from = byId.get(edge.from), to = byId.get(edge.to);
    const rowTop = Math.min(from?.y ?? a.y, to?.y ?? b.y);
    candidates.push(
      { x: (a.x + b.x) / 2 - width / 2, y: Math.min(a.y, b.y) - 8 },
      { x: Math.min(a.x, b.x) + 4, y: rowTop - 8 },
      { x: Math.min(a.x, b.x) + 4, y: Math.max(from?.y + from?.height || 0, to?.y + to?.height || 0) + 18 },
    );
    edge.labelPoint = candidates.find(point => labelClear(point.x, point.y, width))
      || candidates.reduce((best, point) =>
        labelCost(point.x, point.y, width) < labelCost(best.x, best.y, width) ? point : best, candidates[0]);
  }
  const labelExtents = edges.filter(edge => edge.labelPoint).map(edge => edge.labelPoint.x + labelWidth(edge.label));
  const contentRight = Math.max(0, ...nodes.map(node => node.x + node.width), ...points.map(point => point.x), ...labelExtents);
  const contentBottom = Math.max(0, ...nodes.map(node => node.y + node.height), ...points.map(point => point.y));
  const rankWidth = padding * 2 + 64 + (maxRank + 1) * nodeWidth + maxRank * rankGap + 36;
  const laneBottom = (lanes.at(-1)?.y || padding) + (lanes.at(-1)?.height || 220);
  const width = Math.max(980, rankWidth, contentRight + padding);
  const height = Math.max(360, laneBottom + padding, contentBottom + padding);
  return { ...diagram, lanes, nodes, edges, width, height, nodeWidth, nodeHeight, laneGap, laneHeaderHeight, titleHeight, titleGap, padding, recoveryGutter };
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
