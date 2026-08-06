(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // index.js
  var index_exports = {};
  __export(index_exports, {
    AnnotationCard: () => AnnotationCard,
    AnnotationOverlay: () => AnnotationOverlay,
    AnnotationRail: () => AnnotationRail,
    AnnotationTag: () => AnnotationTag,
    AutoFlowDiagram: () => AutoFlowDiagram,
    BranchConnector: () => BranchConnector,
    BrowserFrame: () => BrowserFrame,
    CalloutLeader: () => CalloutLeader,
    ChatPanel: () => ChatPanel,
    ChecklistGroup: () => ChecklistGroup,
    CodePanel: () => CodePanel,
    CompareCard: () => CompareCard,
    DecisionNode: () => DecisionNode,
    DeviceFrame: () => DeviceFrame,
    FloatingTrigger: () => FloatingTrigger,
    FlowCanvas: () => FlowCanvas,
    FlowConnector: () => FlowConnector,
    FlowGroup: () => FlowGroup,
    FlowNode: () => FlowNode,
    FlowSectionHeader: () => FlowSectionHeader,
    MessageBubble: () => MessageBubble,
    PhaseHeader: () => PhaseHeader,
    SelectionHighlight: () => SelectionHighlight,
    SidePanel: () => SidePanel,
    SourceTag: () => SourceTag,
    SpecCallout: () => SpecCallout,
    StartEndNode: () => StartEndNode,
    StepCard: () => StepCard,
    SuggestionChip: () => SuggestionChip,
    Swimlane: () => Swimlane,
    VSBadge: () => VSBadge,
    WireAvatar: () => WireAvatar,
    WireBlock: () => WireBlock,
    WireButton: () => WireButton,
    WireInput: () => WireInput,
    WireModal: () => WireModal,
    WireNavBar: () => WireNavBar,
    WireState: () => WireState,
    WireStateBoard: () => WireStateBoard,
    WireText: () => WireText,
    auditWireframePlan: () => auditWireframePlan,
    createWireframeMapping: () => createWireframeMapping,
    createWireframePlan: () => createWireframePlan,
    layoutDiagram: () => layoutDiagram,
    parseMermaidDiagram: () => parseMermaidDiagram,
    parseUserFlowsMarkdown: () => parseUserFlowsMarkdown,
    partitionDiagram: () => partitionDiagram
  });

  // react-global:react
  var react_default = globalThis.React;

  // components/flow/AnnotationTag.jsx
  var TONES = {
    neutral: { dot: "var(--text-tertiary)", bg: "var(--surface-sunken)", fg: "var(--text-secondary)" },
    primary: { dot: "var(--accent-primary)", bg: "var(--accent-primary-soft)", fg: "var(--accent-primary-ink)" },
    success: { dot: "var(--accent-success)", bg: "var(--accent-success-soft)", fg: "var(--accent-success-ink)" },
    danger: { dot: "var(--accent-danger)", bg: "var(--accent-danger-soft)", fg: "var(--accent-danger-ink)" },
    category: { dot: "var(--accent-category)", bg: "var(--accent-category-soft)", fg: "var(--accent-category-ink)" },
    highlight: { dot: "var(--accent-highlight-ink)", bg: "var(--accent-highlight)", fg: "var(--accent-highlight-ink)" }
  };
  function AnnotationTag({ label, tone = "neutral", dotOnly = false }) {
    const t = TONES[tone] || TONES.neutral;
    return /* @__PURE__ */ react_default.createElement("span", { style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: dotOnly ? 0 : "4px 10px",
      borderRadius: "var(--radius-pill)",
      background: dotOnly ? "transparent" : t.bg,
      color: t.fg,
      fontFamily: "var(--font-body)",
      fontSize: "var(--text-caption)",
      fontWeight: 600
    } }, /* @__PURE__ */ react_default.createElement("span", { style: { width: 6, height: 6, borderRadius: "50%", background: t.dot, flexShrink: 0 } }), !dotOnly && label);
  }

  // lib/flow-layout.js
  function backEdges(diagram, edges) {
    const adjacency = new Map(diagram.nodes.map((node) => [node.id, []]));
    for (const edge of edges) if (adjacency.has(edge.from) && adjacency.has(edge.to)) adjacency.get(edge.from).push(edge);
    const state = /* @__PURE__ */ new Map();
    const found = /* @__PURE__ */ new Set();
    const visit = (start) => {
      const stack = [{ id: start, index: 0 }];
      state.set(start, 1);
      while (stack.length) {
        const frame = stack.at(-1);
        const outgoing = adjacency.get(frame.id) || [];
        if (frame.index >= outgoing.length) {
          state.set(frame.id, 2);
          stack.pop();
          continue;
        }
        const edge = outgoing[frame.index];
        frame.index += 1;
        const seen = state.get(edge.to) || 0;
        if (seen === 1) found.add(edge.id);
        else if (seen === 0) {
          state.set(edge.to, 1);
          stack.push({ id: edge.to, index: 0 });
        }
      }
    };
    for (const node of diagram.nodes) if (!state.get(node.id)) visit(node.id);
    return found;
  }
  function labelWidth(label = "") {
    return [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 8), 0);
  }
  function rankDiagram(diagram) {
    return rankNodes(diagram);
  }
  function rankNodes(diagram) {
    const ranks = new Map(diagram.nodes.map((node) => [node.id, 0]));
    const candidates = diagram.edges.filter((edge) => !edge.recovery);
    const loops = backEdges(diagram, candidates);
    const edges = candidates.filter((edge) => !loops.has(edge.id));
    for (let pass = 0; pass < diagram.nodes.length; pass += 1) {
      let changed = false;
      for (const edge of edges) {
        const rankStep = edge.handoff ? 0 : 1;
        const next = Math.min(diagram.nodes.length - 1, (ranks.get(edge.from) || 0) + rankStep);
        if (next > (ranks.get(edge.to) || 0)) {
          ranks.set(edge.to, next);
          changed = true;
        }
      }
      if (!changed) break;
    }
    return ranks;
  }
  function decisionSizeFor(label = "", minimum = 112) {
    const lineHeight = 20;
    const glyphs = [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 7.6), 0);
    const inscribed = Math.sqrt(Math.max(glyphs, 1) * lineHeight);
    return Math.max(minimum, Math.ceil(inscribed * 1.414 / 4) * 4);
  }
  function actionHeightFor(label = "", width, minimum) {
    const glyphs = [...label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 7.8), 0);
    const lines = Math.max(1, Math.ceil(glyphs / (width - 26)));
    return Math.max(minimum, lines * 21 + 18);
  }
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
  function layoutDiagram(diagram, options = {}) {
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
    const occupancy = /* @__PURE__ */ new Map();
    const slotCounts = /* @__PURE__ */ new Map();
    const rankedNodes = diagram.nodes.map((node) => {
      const rank = ranks.get(node.id) || 0;
      const lane = laneOrder.get(node.lane) ?? 0;
      const key = `${lane}:${rank}`;
      const slot = occupancy.get(key) || 0;
      occupancy.set(key, slot + 1);
      slotCounts.set(lane, Math.max(slotCounts.get(lane) || 1, slot + 1));
      const decision = node.kind === "decision" || node.shape === "decision";
      const size = decision ? decisionSizeFor(node.label, decisionSize) : 0;
      return {
        ...node,
        rank,
        laneIndex: lane,
        slot,
        width: decision ? size : nodeWidth,
        height: decision ? size : actionHeightFor(node.label, nodeWidth, nodeHeight)
      };
    });
    const slotHeights = /* @__PURE__ */ new Map();
    for (const node of rankedNodes) {
      const key = `${node.laneIndex}:${node.slot}`;
      slotHeights.set(key, Math.max(slotHeights.get(key) || nodeHeight, node.height));
    }
    const recoveryIds = diagram.edges.filter((edge) => edge.style !== "alignment" && edge.recovery).map((edge) => edge.id);
    const recoveryGutter = recoveryIds.length ? recoveryLane + recoveryIds.length * recoveryStep : 0;
    const laneMetrics = diagram.lanes.map((lane, index) => {
      const slots = slotCounts.get(index) || 1;
      const heights = Array.from({ length: slots }, (_value, slot) => slotHeights.get(`${index}:${slot}`) || nodeHeight);
      const contentHeight = heights.reduce((sum, value) => sum + value, 0) + Math.max(0, slots - 1) * 54;
      const minHeight = lane.type === "user" ? 185 : 207;
      const channel = index === diagram.lanes.length - 1 ? recoveryGutter : 0;
      return { heights, height: Math.max(minHeight, laneHeaderHeight + contentHeight + 40) + channel };
    });
    const lanes = diagram.lanes.map((lane, index) => {
      const y = laneMetrics.slice(0, index).reduce((sum, metric) => sum + metric.height + laneGap, padding + titleHeight + titleGap);
      return { ...lane, y, height: laneMetrics[index].height, index: index + 1 };
    });
    const nodes = rankedNodes.map((node) => {
      const lane = lanes[node.laneIndex];
      const heights = laneMetrics[node.laneIndex].heights;
      const slotTop = heights.slice(0, node.slot).reduce((sum, value) => sum + value + 54, 0);
      const x = padding + 64 + node.rank * (nodeWidth + rankGap) + (nodeWidth - node.width) / 2;
      const y = lane.y + laneHeaderHeight + slotTop + (heights[node.slot] - node.height) / 2;
      return { ...node, x, y };
    });
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const routeUse = /* @__PURE__ */ new Map();
    const verticalRuns = [];
    const horizontalRuns = [];
    const runIsFree = (x, y0, y1) => !verticalRuns.some((run) => Math.abs(run.x - x) < 6 && Math.min(y0, y1) < run.y1 - 4 && Math.max(y0, y1) > run.y0 + 4);
    const bandIsFree = (y, x0, x1) => !horizontalRuns.some((run) => Math.abs(run.y - y) < 6 && Math.min(x0, x1) < run.x1 - 4 && Math.max(x0, x1) > run.x0 + 4);
    const claimRun = (points2) => {
      for (let index = 1; index < points2.length; index += 1) {
        const a = points2[index - 1], b = points2[index];
        if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) > 4) verticalRuns.push({ x: a.x, y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) });
        else if (Math.abs(a.y - b.y) < 0.5 && Math.abs(a.x - b.x) > 4) horizontalRuns.push({ y: a.y, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x) });
      }
    };
    const lanesBottom = Math.max(padding, ...lanes.map((lane) => lane.y + lane.height));
    const recoveryChannels = recoveryIds;
    const recoveryTop = lanesBottom - recoveryGutter;
    const rows = [...new Set(nodes.map((node) => node.y))].sort((a, b) => a - b);
    const detourBands = rows.slice(0, -1).map((top, index) => {
      const rowBottom = Math.max(...nodes.filter((node) => node.y === top).map((node) => node.y + node.height));
      return (rowBottom + rows[index + 1]) / 2;
    }).filter((band) => nodes.every((node) => band <= node.y || band >= node.y + node.height));
    if (recoveryGutter) detourBands.push(recoveryTop + recoveryLane / 2 + recoveryChannels.length * recoveryStep);
    const edges = diagram.edges.filter((edge) => edge.style !== "alignment").map((edge) => {
      const from = byId.get(edge.from);
      const to = byId.get(edge.to);
      if (!from || !to) return { ...edge, points: [] };
      if (edge.recovery) {
        const channel = Math.max(0, recoveryChannels.indexOf(edge.id));
        const recoveryY = recoveryTop + recoveryLane / 2 + channel * recoveryStep;
        const gutter = 36 + channel * 12;
        const exitX = from.x - gutter - (from.x === to.x ? 16 : 0);
        const enterX = to.x - gutter;
        const start2 = { x: from.x, y: from.y + from.height / 2 };
        const end2 = { x: to.x, y: to.y + to.height / 2 };
        const recoveryPoints = [
          start2,
          { x: exitX, y: start2.y },
          { x: exitX, y: recoveryY },
          { x: enterX, y: recoveryY },
          { x: enterX, y: end2.y },
          end2
        ];
        claimRun(recoveryPoints);
        return { ...edge, points: recoveryPoints };
      }
      if (edge.handoff) {
        const movingDown = to.y > from.y;
        const siblings = diagram.edges.filter((other) => other.handoff && other.to === edge.to);
        const arrival = Math.max(0, siblings.findIndex((other) => other.id === edge.id));
        const spread2 = Math.min(to.width, from.width) / (siblings.length + 1);
        const offset = siblings.length > 1 ? (arrival + 1) * spread2 - Math.min(to.width, from.width) / 2 : 0;
        const start2 = { x: from.x + from.width / 2 + offset, y: movingDown ? from.y + from.height : from.y };
        const end2 = { x: to.x + to.width / 2 + offset, y: movingDown ? to.y : to.y + to.height };
        const midY = (start2.y + end2.y) / 2;
        const direct = [start2, { x: start2.x, y: midY }, { x: end2.x, y: midY }, end2];
        if (!crossesNode(direct, nodes, [edge.from, edge.to])) return { ...edge, points: direct };
        const fromLane = lanes[from.laneIndex], toLane = lanes[to.laneIndex];
        const upper = fromLane.y <= toLane.y ? fromLane : toLane;
        const lower = fromLane.y <= toLane.y ? toLane : fromLane;
        let bandY = upper === lower ? midY : (upper.y + upper.height + lower.y) / 2;
        for (let nudge = 0; nudge < 6 && !bandIsFree(bandY, from.x, to.x); nudge += 1) bandY += 7;
        let exitX = from.x + from.width + rankGap / 2;
        let enterX = to.x + to.width + rankGap / 2;
        for (let nudge = 0; nudge < 8 && !runIsFree(exitX, from.y, bandY); nudge += 1) exitX += 11;
        for (let nudge = 0; nudge < 8 && !runIsFree(enterX, bandY, to.y); nudge += 1) enterX += 11;
        const detourPoints = [
          { x: from.x + from.width, y: from.y + from.height / 2 },
          { x: exitX, y: from.y + from.height / 2 },
          { x: exitX, y: bandY },
          { x: enterX, y: bandY },
          { x: enterX, y: to.y + to.height / 2 },
          { x: to.x + to.width, y: to.y + to.height / 2 }
        ];
        claimRun(detourPoints);
        return { ...edge, points: detourPoints };
      }
      const reverse = to.x <= from.x;
      const start = { x: reverse ? from.x : from.x + from.width, y: from.y + from.height / 2 };
      const end = { x: reverse ? to.x + to.width : to.x, y: to.y + to.height / 2 };
      const routeKey = `${Math.min(from.rank, to.rank)}:${Math.max(from.rank, to.rank)}`;
      const routeIndex = routeUse.get(routeKey) || 0;
      routeUse.set(routeKey, routeIndex + 1);
      const corridor = reverse ? [Math.min(start.x, end.x) - rankGap + 6, Math.min(start.x, end.x) - 6] : [Math.min(start.x, end.x) + 6, Math.max(start.x, end.x) - 6];
      const spread = Math.ceil(routeIndex / 2) * 12 * (routeIndex % 2 ? -1 : 1);
      const centre = reverse ? (corridor[0] + corridor[1]) / 2 : (start.x + end.x) / 2;
      const low = Math.min(...corridor), high = Math.max(...corridor);
      const clamp = (value) => Math.min(Math.max(value, low), high);
      const candidates = [clamp(centre + spread)];
      for (let offset = 6; offset <= high - low; offset += 6) candidates.push(clamp(centre + spread - offset), clamp(centre + spread + offset));
      const route = candidates.find((midX2) => !crossesNode([start, { x: midX2, y: start.y }, { x: midX2, y: end.y }, end], nodes, [edge.from, edge.to]) && runIsFree(midX2, start.y, end.y));
      if (route !== void 0) {
        const points2 = [start, { x: route, y: start.y }, { x: route, y: end.y }, end];
        claimRun(points2);
        return { ...edge, points: points2 };
      }
      const detour = detourBands.filter((band) => bandIsFree(band, start.x, end.x)).map((band) => [
        start,
        { x: from.x + from.width + rankGap / 2, y: start.y },
        { x: from.x + from.width + rankGap / 2, y: band },
        { x: to.x - rankGap / 2, y: band },
        { x: to.x - rankGap / 2, y: end.y },
        end
      ]).find((points2) => !crossesNode(points2, nodes, [edge.from, edge.to]));
      if (detour) {
        claimRun(detour);
        return { ...edge, points: detour };
      }
      const midX = clamp(centre + spread);
      const fallback = [start, { x: midX, y: start.y }, { x: midX, y: end.y }, end];
      claimRun(fallback);
      return { ...edge, points: fallback };
    });
    const maxRank = Math.max(0, ...nodes.map((node) => node.rank));
    const points = edges.flatMap((edge) => edge.points || []);
    const headings = lanes.map((lane) => ({
      x: padding + 14,
      y: lane.y + 14,
      width: 66 + labelWidth(lane.label),
      height: 36
    }));
    const obstacles = [...nodes, ...headings];
    const labelCost = (x, y, width2) => obstacles.reduce((total, box) => {
      const overlapX = Math.min(x + width2, box.x + box.width) - Math.max(x, box.x);
      const overlapY = Math.min(y + 4, box.y + box.height) - Math.max(y - 15, box.y);
      return total + (overlapX > 0 && overlapY > 0 ? overlapX * overlapY : 0);
    }, 0);
    const labelClear = (x, y, width2) => labelCost(x, y, width2) === 0;
    for (const edge of edges) {
      if (!edge.label || !edge.points?.length) continue;
      const width2 = labelWidth(edge.label);
      const riser = edge.points.slice(1).findIndex((point, index) => point.x === edge.points[index].x && point.y !== edge.points[index].y);
      const candidates = [];
      if (riser >= 0) {
        const a2 = edge.points[riser], b2 = edge.points[riser + 1];
        const mid = (a2.y + b2.y) / 2;
        const near = Math.min(a2.y, b2.y) + 18, far = Math.max(a2.y, b2.y) - 6;
        for (const y of [mid, near, far]) candidates.push({ x: a2.x + 7, y }, { x: a2.x - width2 - 7, y });
      }
      const a = edge.points[0], b = edge.points.at(-1);
      const from = byId.get(edge.from), to = byId.get(edge.to);
      const rowTop = Math.min(from?.y ?? a.y, to?.y ?? b.y);
      candidates.push(
        { x: (a.x + b.x) / 2 - width2 / 2, y: Math.min(a.y, b.y) - 8 },
        { x: Math.min(a.x, b.x) + 4, y: rowTop - 8 },
        { x: Math.min(a.x, b.x) + 4, y: Math.max(from?.y + from?.height || 0, to?.y + to?.height || 0) + 18 }
      );
      edge.labelPoint = candidates.find((point) => labelClear(point.x, point.y, width2)) || candidates.reduce((best, point) => labelCost(point.x, point.y, width2) < labelCost(best.x, best.y, width2) ? point : best, candidates[0]);
    }
    const labelExtents = edges.filter((edge) => edge.labelPoint).map((edge) => edge.labelPoint.x + labelWidth(edge.label));
    const contentRight = Math.max(0, ...nodes.map((node) => node.x + node.width), ...points.map((point) => point.x), ...labelExtents);
    const contentBottom = Math.max(0, ...nodes.map((node) => node.y + node.height), ...points.map((point) => point.y));
    const rankWidth = padding * 2 + 64 + (maxRank + 1) * nodeWidth + maxRank * rankGap + 36;
    const laneBottom = (lanes.at(-1)?.y || padding) + (lanes.at(-1)?.height || 220);
    const width = Math.max(980, rankWidth, contentRight + padding);
    const height = Math.max(360, laneBottom + padding, contentBottom + padding);
    return { ...diagram, lanes, nodes, edges, width, height, nodeWidth, nodeHeight, laneGap, laneHeaderHeight, titleHeight, titleGap, padding, recoveryGutter };
  }
  function partitionDiagram(diagram, maxNodes = 18) {
    if (diagram.nodes.length <= maxNodes) return [{ ...diagram, page: 1, pageCount: 1 }];
    const layout = layoutDiagram(diagram);
    const rankGroups = /* @__PURE__ */ new Map();
    for (const node of layout.nodes) {
      if (!rankGroups.has(node.rank)) rankGroups.set(node.rank, []);
      rankGroups.get(node.rank).push(node.id);
    }
    const pages = [];
    let current = [];
    for (const ids of [...rankGroups.entries()].sort((a, b) => a[0] - b[0]).map(([, ids2]) => ids2)) {
      if (current.length && current.length + ids.length > maxNodes) {
        pages.push(current);
        current = [];
      }
      current.push(...ids);
    }
    if (current.length) pages.push(current);
    const nodePage = /* @__PURE__ */ new Map();
    pages.forEach((ids, pageIndex) => ids.forEach((id) => nodePage.set(id, pageIndex)));
    return pages.map((ids, index) => {
      const idSet = new Set(ids);
      const nodes = diagram.nodes.filter((node) => idSet.has(node.id));
      const edges = diagram.edges.filter((edge) => idSet.has(edge.from) && idSet.has(edge.to));
      for (const edge of diagram.edges.filter((edge2) => nodePage.get(edge2.from) !== nodePage.get(edge2.to))) {
        if (nodePage.get(edge.from) === index) {
          const source = diagram.nodes.find((node) => node.id === edge.from);
          const target = diagram.nodes.find((node) => node.id === edge.to);
          const continuationId = `continuation-out-${edge.id}`;
          nodes.push({ id: continuationId, label: `Continue on page ${(nodePage.get(edge.to) ?? index) + 1} \u2192 ${target?.label || edge.to}`, lane: source?.lane || "main", laneType: source?.laneType || "user", shape: "action", className: "continuation", kind: "continuation", tone: "neutral", visibleToUser: false, uiCandidate: false });
          edges.push({ ...edge, id: `${edge.id}-out`, to: continuationId, label: edge.label || "Continues", continuation: true, recovery: false });
        }
        if (nodePage.get(edge.to) === index) {
          const source = diagram.nodes.find((node) => node.id === edge.from);
          const target = diagram.nodes.find((node) => node.id === edge.to);
          const continuationId = `continuation-in-${edge.id}`;
          nodes.push({ id: continuationId, label: `From page ${(nodePage.get(edge.from) ?? index) + 1} \xB7 ${source?.label || edge.from}`, lane: target?.lane || "main", laneType: target?.laneType || "user", shape: "action", className: "continuation", kind: "continuation", tone: "neutral", visibleToUser: false, uiCandidate: false });
          edges.push({ ...edge, id: `${edge.id}-in`, from: continuationId, label: edge.label || "Continues", continuation: true, recovery: false });
        }
      }
      return { ...diagram, id: `${diagram.id}-page-${index + 1}`, title: `${diagram.title} \xB7 ${index + 1}/${pages.length}`, nodes, edges, page: index + 1, pageCount: pages.length };
    });
  }

  // components/flow/AutoFlowDiagram.jsx
  var STROKE = { success: "var(--flow-formal-success)", danger: "var(--flow-formal-danger)" };
  function pathFromPoints(points = []) {
    return points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
  }
  function semanticTone(tone) {
    return tone === "danger" || tone === "success" ? tone : "neutral";
  }
  function FlowPage({ diagram }) {
    const layout = react_default.useMemo(() => layoutDiagram(diagram), [diagram]);
    const byId = new Map(layout.nodes.map((node) => [node.id, node]));
    const marker = `arrow-${diagram.id.replace(/[^a-z0-9]/gi, "-")}`;
    return /* @__PURE__ */ react_default.createElement("section", { className: "flowcraft-auto-page flowcraft-formal-flow", "aria-label": diagram.title, style: { minWidth: layout.width, height: layout.height, position: "relative", overflow: "clip", background: "#fff", contentVisibility: "auto", containIntrinsicSize: `auto ${layout.width}px auto ${layout.height}px` } }, /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-section-title", style: { position: "absolute", left: layout.padding, right: layout.padding, top: layout.padding, height: layout.titleHeight, minHeight: 0, boxSizing: "border-box" } }, diagram.title), layout.lanes.map((lane) => /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-formal-lane", "data-lane": lane.type, key: lane.id, style: { position: "absolute", left: layout.padding, right: layout.padding, top: lane.y, height: lane.height } }, /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-lane-heading", style: { position: "absolute", left: 14, top: 14 } }, /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-lane-index" }, lane.index), /* @__PURE__ */ react_default.createElement("span", null, lane.label)))), /* @__PURE__ */ react_default.createElement("svg", { "aria-hidden": "true", width: layout.width, height: layout.height, style: { position: "absolute", inset: 0, overflow: "visible" } }, /* @__PURE__ */ react_default.createElement("defs", null, ["neutral", "success", "danger"].map((name) => /* @__PURE__ */ react_default.createElement("marker", { key: name, id: `${marker}-${name}`, viewBox: "0 0 8 8", markerUnits: "userSpaceOnUse", markerWidth: "9", markerHeight: "9", refX: "7", refY: "4", orient: "auto" }, /* @__PURE__ */ react_default.createElement("path", { className: "flowcraft-arrow", "data-tone": name, d: "M0,0 L8,4 L0,8 Z" })))), layout.edges.map((edge) => {
      const semantic = semanticTone(edge.tone);
      const stroke = STROKE[semantic] || (edge.handoff ? "var(--flow-formal-handoff)" : "var(--flow-formal-line)");
      const labelPoint = edge.labelPoint;
      return /* @__PURE__ */ react_default.createElement("g", { key: edge.id }, /* @__PURE__ */ react_default.createElement("path", { d: pathFromPoints(edge.points), fill: "none", stroke, strokeWidth: "1.25", strokeDasharray: edge.recovery || edge.style === "dashed" ? "6 5" : void 0, markerEnd: `url(#${marker}-${semantic})` }), edge.label && labelPoint && /* @__PURE__ */ react_default.createElement("text", { className: "flowcraft-branch-label", "data-tone": semantic, x: labelPoint.x, y: labelPoint.y }, edge.label));
    })), layout.nodes.map((node) => {
      const decision = node.kind === "decision" || node.shape === "decision";
      if (decision) return /* @__PURE__ */ react_default.createElement("div", { key: node.id, role: "listitem", "data-node-kind": node.kind, className: "flowcraft-decision-diamond", style: { position: "absolute", left: node.x, top: node.y, width: node.width, height: node.height } }, /* @__PURE__ */ react_default.createElement("span", null, node.label));
      const userRole = node.laneType === "user" || layout.lanes[node.laneIndex]?.type === "user";
      return /* @__PURE__ */ react_default.createElement("div", { key: node.id, role: "listitem", "data-node-kind": node.kind, "data-role": userRole ? "user" : "system", "data-tone": node.tone, className: "flowcraft-formal-node", style: { position: "absolute", left: node.x, top: node.y, width: node.width, height: node.height } }, node.label);
    }));
  }
  function AutoFlowDiagram({ diagram, maxNodesPerPage = 18, showLegend = true }) {
    const pages = react_default.useMemo(() => partitionDiagram(diagram, maxNodesPerPage), [diagram, maxNodesPerPage]);
    return /* @__PURE__ */ react_default.createElement("section", { "data-flow-document": true, className: "flowcraft-formal-flow", style: { fontFamily: "var(--font-diagram)", color: "var(--text-primary)" } }, showLegend && /* @__PURE__ */ react_default.createElement("header", { style: { display: "flex", justifyContent: "flex-end", gap: 14, marginBlockEnd: 10, flexWrap: "wrap", fontSize: "var(--text-caption)", color: "var(--text-secondary)" } }, /* @__PURE__ */ react_default.createElement("span", null, "Blue \xB7 User action"), /* @__PURE__ */ react_default.createElement("span", null, "Gray \xB7 System automation"), /* @__PURE__ */ react_default.createElement("span", { style: { color: "var(--flow-formal-success)" } }, "Green \xB7 Success"), /* @__PURE__ */ react_default.createElement("span", { style: { color: "var(--flow-formal-danger)" } }, "Red dashed \xB7 Failure / recovery")), /* @__PURE__ */ react_default.createElement("div", { style: { display: "grid", gap: 18, overflow: "auto", scrollbarGutter: "stable", overscrollBehavior: "contain" } }, pages.map((page) => /* @__PURE__ */ react_default.createElement(FlowPage, { key: page.id, diagram: page }))));
  }

  // components/flow/BranchConnector.jsx
  var COLORS = { neutral: "var(--connector-color)", primary: "var(--connector-active)", danger: "var(--connector-error)", success: "var(--accent-success)" };
  function BranchConnector({ branches = 2, direction = "split", orientation = "horizontal", length = 120, spread = 96, tone = "neutral", labels = [] }) {
    const count = Math.max(2, Math.min(6, branches));
    const color = COLORS[tone] || COLORS.neutral;
    const horizontal = orientation === "horizontal";
    const width = horizontal ? length : spread;
    const height = horizontal ? spread : length;
    const points = Array.from({ length: count }, (_, i) => (i + 1) * (spread / (count + 1)));
    const markerId = `flowcraft-arrow-${direction}-${orientation}-${count}`;
    return /* @__PURE__ */ react_default.createElement("svg", { role: "img", "aria-label": `${direction} connector with ${count} branches`, width, height, viewBox: `0 0 ${width} ${height}`, style: { overflow: "visible", flexShrink: 0 } }, /* @__PURE__ */ react_default.createElement("defs", null, /* @__PURE__ */ react_default.createElement("marker", { id: markerId, markerWidth: "7", markerHeight: "7", refX: "6", refY: "3.5", orient: "auto" }, /* @__PURE__ */ react_default.createElement("path", { d: "M0,0 L7,3.5 L0,7 Z", fill: color }))), points.map((point, i) => {
      const start = direction === "split" ? horizontal ? [0, height / 2] : [width / 2, 0] : horizontal ? [0, point] : [point, 0];
      const end = direction === "split" ? horizontal ? [width, point] : [point, height] : horizontal ? [width, height / 2] : [width / 2, height];
      const d = horizontal ? `M${start[0]},${start[1]} H${width / 2} V${end[1]} H${end[0]}` : `M${start[0]},${start[1]} V${height / 2} H${end[0]} V${end[1]}`;
      return /* @__PURE__ */ react_default.createElement("g", { key: i }, /* @__PURE__ */ react_default.createElement("path", { d, fill: "none", stroke: color, strokeWidth: "var(--connector-thickness)", markerEnd: `url(#${markerId})` }), labels[i] && /* @__PURE__ */ react_default.createElement("text", { x: horizontal ? width * 0.55 : point + 7, y: horizontal ? point - 6 : height * 0.55, fill: "var(--text-secondary)", fontSize: "11", fontFamily: "var(--font-diagram)" }, labels[i]));
    }));
  }

  // components/flow/CalloutLeader.jsx
  var TONE_VAR = {
    content: "var(--annotation-content)",
    interaction: "var(--annotation-interaction)",
    note: "var(--annotation-note)"
  };
  function CalloutLeader({ tone = "content", length = 64, dashed = false }) {
    const color = TONE_VAR[tone] || TONE_VAR.content;
    return /* @__PURE__ */ react_default.createElement("svg", { width: length, height: 10, style: { overflow: "visible", flexShrink: 0 } }, /* @__PURE__ */ react_default.createElement("circle", { cx: "5", cy: "5", r: "4", fill: color }), /* @__PURE__ */ react_default.createElement("line", { x1: "5", y1: "5", x2: length, y2: "5", stroke: color, strokeWidth: "1.5", strokeDasharray: dashed ? "4 3" : void 0 }));
  }

  // components/flow/ChecklistGroup.jsx
  function ChecklistGroup({ title, items = [], mode = "include" }) {
    const include = mode === "include";
    const color = include ? "var(--accent-success)" : "var(--accent-danger)";
    return /* @__PURE__ */ react_default.createElement("section", { style: { minWidth: 240, padding: "var(--space-4)", border: `1px solid ${color}`, borderRadius: "var(--radius-md)", background: include ? "var(--accent-success-soft)" : "var(--accent-danger-soft)" } }, title && /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700, marginBottom: "var(--space-3)" } }, title), /* @__PURE__ */ react_default.createElement("div", { style: { display: "grid", gap: 8 } }, items.map((item, i) => /* @__PURE__ */ react_default.createElement("div", { key: i, style: { display: "flex", gap: 8, alignItems: "flex-start", fontSize: "var(--text-body-sm)" } }, /* @__PURE__ */ react_default.createElement("span", { "aria-hidden": "true", style: { color, fontWeight: 800 } }, include ? "\u2713" : "\xD7"), /* @__PURE__ */ react_default.createElement("span", null, item)))));
  }

  // components/flow/CodePanel.jsx
  function CodePanel({ title = "Data", language = "JSON", code, children, tone = "neutral" }) {
    const border = tone === "success" ? "var(--accent-success)" : tone === "danger" ? "var(--accent-danger)" : "var(--border-default)";
    return /* @__PURE__ */ react_default.createElement("section", { style: { minWidth: 280, maxWidth: 440, overflow: "hidden", borderRadius: "var(--radius-md)", border: `1px solid ${border}`, background: "var(--surface-card)", boxShadow: "var(--shadow-card)" } }, /* @__PURE__ */ react_default.createElement("header", { style: { display: "flex", justifyContent: "space-between", padding: "9px 12px", borderBottom: "1px solid var(--border-default)", fontSize: "var(--text-caption)" } }, /* @__PURE__ */ react_default.createElement("strong", null, title), /* @__PURE__ */ react_default.createElement("span", { style: { color: "var(--text-tertiary)" } }, language)), /* @__PURE__ */ react_default.createElement("pre", { style: { margin: 0, padding: "var(--space-4)", overflow: "auto", background: "var(--surface-sunken)", color: "var(--text-primary)", fontFamily: "var(--font-mono)", fontSize: "var(--text-caption)", lineHeight: 1.55, whiteSpace: "pre-wrap" } }, code || children));
  }

  // components/flow/CompareCard.jsx
  function CompareCard({ title, badgeLabel, badgeTone = "neutral", items = [], width = 320 }) {
    const badgeColors = {
      neutral: { bg: "var(--surface-sunken)", fg: "var(--text-secondary)" },
      primary: { bg: "var(--accent-primary-soft)", fg: "var(--accent-primary-ink)" },
      success: { bg: "var(--accent-success-soft)", fg: "var(--accent-success-ink)" }
    }[badgeTone] || { bg: "var(--surface-sunken)", fg: "var(--text-secondary)" };
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width,
      padding: "var(--space-5)",
      borderRadius: "var(--radius-lg)",
      background: "var(--surface-card)",
      border: "1px solid var(--border-default)",
      boxShadow: "var(--shadow-card)",
      fontFamily: "var(--font-body)"
    } }, /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)" } }, /* @__PURE__ */ react_default.createElement("span", { style: { fontSize: "var(--text-h3)", fontWeight: 700, color: "var(--text-primary)" } }, title), badgeLabel && /* @__PURE__ */ react_default.createElement("span", { style: {
      padding: "2px 10px",
      borderRadius: "var(--radius-pill)",
      background: badgeColors.bg,
      color: badgeColors.fg,
      fontSize: "var(--text-caption)",
      fontWeight: 600
    } }, badgeLabel)), /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", flexDirection: "column", gap: "var(--space-3)" } }, items.map((it, i) => /* @__PURE__ */ react_default.createElement("div", { key: i, style: { display: "flex", alignItems: "flex-start", gap: 8 } }, /* @__PURE__ */ react_default.createElement("span", { style: {
      flexShrink: 0,
      width: 18,
      height: 18,
      borderRadius: "50%",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 11,
      fontWeight: 700,
      marginTop: 1,
      background: it.positive ? "var(--accent-success-soft)" : "var(--accent-danger-soft)",
      color: it.positive ? "var(--accent-success-ink)" : "var(--accent-danger-ink)"
    } }, it.positive ? "\u2713" : "\u2715"), /* @__PURE__ */ react_default.createElement("span", { style: { fontSize: "var(--text-body-sm)", color: "var(--text-primary)" } }, it.text)))));
  }

  // components/flow/DecisionNode.jsx
  var TONES2 = {
    neutral: { bg: "var(--surface-sunken)", fg: "var(--text-primary)", border: "var(--border-strong)" },
    primary: { bg: "var(--accent-primary-soft)", fg: "var(--accent-primary-ink)", border: "var(--accent-primary)" },
    category: { bg: "var(--accent-category-soft)", fg: "var(--accent-category-ink)", border: "var(--accent-category)" }
  };
  function DecisionNode({ label, tone = "neutral", width = 112, shape = "diamond" }) {
    const t = TONES2[tone] || TONES2.primary;
    if (shape === "diamond") return /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-decision-diamond", style: { width, height: width } }, /* @__PURE__ */ react_default.createElement("span", null, label));
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width,
      flexShrink: 0,
      padding: "var(--space-3) var(--space-5)",
      borderRadius: "var(--radius-pill)",
      background: t.bg,
      color: t.fg,
      border: `1px solid ${t.border}`,
      fontFamily: "var(--font-body)",
      fontSize: "var(--text-body)",
      fontWeight: 600,
      textAlign: "center",
      boxShadow: "var(--shadow-card)",
      boxSizing: "border-box",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis"
    } }, label);
  }

  // components/flow/FlowCanvas.jsx
  function FlowCanvas({ children, theme = "light", density = "comfortable", locale = "zh-TW", direction = "horizontal", showGrid = false, title, subtitle, variant = "formal", style }) {
    const grid = showGrid ? {
      backgroundImage: "radial-gradient(var(--bg-canvas-dot) 1px, transparent 1px)",
      backgroundSize: "20px 20px"
    } : {};
    return /* @__PURE__ */ react_default.createElement("section", { className: `flowcraft-responsive ${variant === "formal" ? "flowcraft-formal-flow" : ""}`, "data-theme": theme, "data-density": density, "data-locale": locale, "data-direction": direction, "data-flow-variant": variant, style: {
      minHeight: "var(--flow-canvas-min-height)",
      padding: "var(--space-6)",
      borderRadius: "var(--radius-lg)",
      backgroundColor: "var(--bg-canvas)",
      color: "var(--text-primary)",
      fontFamily: "var(--font-diagram)",
      border: "1px solid var(--border-default)",
      overflow: "auto",
      boxSizing: "border-box",
      ...grid,
      ...style
    } }, title && (variant === "formal" ? /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-section-title" }, title) : /* @__PURE__ */ react_default.createElement("div", { style: { fontSize: "var(--text-h2)", fontWeight: 700 } }, title)), subtitle && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: 6, color: "var(--text-secondary)", fontSize: "var(--text-body-sm)" } }, subtitle), /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: title || subtitle ? "var(--space-5)" : 0 } }, children));
  }

  // components/flow/FlowConnector.jsx
  var TONE_COLORS = {
    neutral: "var(--border-strong)",
    primary: "var(--accent-primary)",
    success: "var(--accent-success)",
    danger: "var(--accent-danger)",
    category: "var(--accent-category)"
  };
  function FlowConnector({ orientation = "horizontal", tone = "neutral", dashed = false, recovery = false, label, length = 56 }) {
    const color = TONE_COLORS[tone] || TONE_COLORS.neutral;
    const isH = orientation === "horizontal";
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      width: isH ? length : 1,
      height: isH ? 1 : length,
      flexShrink: 0,
      position: "relative"
    } }, label && /* @__PURE__ */ react_default.createElement("span", { style: {
      position: "absolute",
      top: isH ? -22 : void 0,
      left: isH ? "50%" : "calc(100% + 8px)",
      transform: isH ? "translateX(-50%)" : "none",
      whiteSpace: "nowrap",
      fontFamily: "var(--font-body)",
      fontSize: "var(--text-caption)",
      fontWeight: tone === "success" || tone === "danger" ? 700 : 400,
      color
    } }, label), /* @__PURE__ */ react_default.createElement("svg", { width: isH ? length : 10, height: isH ? 10 : length, style: { overflow: "visible" } }, /* @__PURE__ */ react_default.createElement(
      "line",
      {
        x1: isH ? 0 : 5,
        y1: isH ? 5 : 0,
        x2: isH ? length - 8 : 5,
        y2: isH ? 5 : length - 8,
        stroke: color,
        strokeWidth: "1.5",
        strokeDasharray: dashed || recovery ? "6 5" : void 0
      }
    ), /* @__PURE__ */ react_default.createElement(
      "polygon",
      {
        points: isH ? `${length - 8},1 ${length},5 ${length - 8},9` : `1,${length - 8} 5,${length} 9,${length - 8}`,
        fill: color
      }
    )));
  }

  // components/flow/FlowGroup.jsx
  var TONES3 = { neutral: "var(--surface-sunken)", primary: "var(--accent-primary-soft)", success: "var(--accent-success-soft)", danger: "var(--accent-danger-soft)" };
  function FlowGroup({ title, subtitle, tone = "neutral", children, direction = "horizontal", style }) {
    return /* @__PURE__ */ react_default.createElement("section", { style: { padding: "var(--flow-group-padding)", borderRadius: "var(--radius-lg)", background: TONES3[tone] || TONES3.neutral, border: "1px solid var(--border-default)", ...style } }, (title || subtitle) && /* @__PURE__ */ react_default.createElement("header", { style: { marginBottom: "var(--space-4)" } }, title && /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700, fontSize: "var(--text-body-lg)" } }, title), subtitle && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: 4, color: "var(--text-secondary)", fontSize: "var(--text-caption)" } }, subtitle)), /* @__PURE__ */ react_default.createElement("div", { "data-flow-row": true, style: { display: "flex", flexDirection: direction === "vertical" ? "column" : "row", alignItems: direction === "vertical" ? "stretch" : "center", gap: "var(--density-group-gap)" } }, children));
  }

  // components/flow/FlowNode.jsx
  var TONES4 = {
    neutral: { badgeBg: "var(--surface-sunken)", badgeFg: "var(--text-secondary)", ring: "var(--border-strong)" },
    primary: { badgeBg: "var(--accent-primary)", badgeFg: "var(--text-on-accent)", ring: "var(--accent-primary)" },
    success: { badgeBg: "var(--accent-success)", badgeFg: "var(--text-on-accent)", ring: "var(--accent-success)" },
    danger: { badgeBg: "var(--accent-danger)", badgeFg: "var(--text-on-accent)", ring: "var(--accent-danger)" },
    category: { badgeBg: "var(--accent-category)", badgeFg: "var(--text-on-accent)", ring: "var(--accent-category)" }
  };
  function FlowNode({
    index,
    label,
    sublabel,
    tone = "neutral",
    variant = "card",
    active = false,
    width = 240,
    wrap = true,
    role,
    visualStyle = "formal"
  }) {
    const t = TONES4[tone] || TONES4.neutral;
    if (visualStyle === "formal" && variant !== "solid") {
      return /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-formal-node", "data-tone": tone, "data-role": role, style: { width, flexShrink: 0 } }, /* @__PURE__ */ react_default.createElement("span", null, label), sublabel && /* @__PURE__ */ react_default.createElement("small", { style: { display: "block", marginTop: 4, fontWeight: 400 } }, sublabel));
    }
    if (variant === "solid") {
      return /* @__PURE__ */ react_default.createElement("div", { style: {
        width,
        flexShrink: 0,
        padding: "var(--space-4) var(--space-5)",
        borderRadius: "var(--radius-md)",
        background: t.badgeBg,
        color: t.badgeFg,
        fontFamily: "var(--font-body)",
        fontSize: "var(--text-body-lg)",
        fontWeight: 600,
        boxShadow: "var(--shadow-card)"
      } }, /* @__PURE__ */ react_default.createElement("div", null, label), sublabel && /* @__PURE__ */ react_default.createElement("div", { style: { fontSize: "var(--text-body-sm)", fontWeight: 400, opacity: 0.8, marginTop: 4, whiteSpace: wrap ? "normal" : "nowrap", overflow: "hidden", textOverflow: wrap ? void 0 : "ellipsis" } }, sublabel));
    }
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width,
      flexShrink: 0,
      padding: "var(--space-4)",
      borderRadius: "var(--radius-md)",
      background: "var(--surface-card)",
      border: `1px solid ${active ? t.ring : "var(--border-default)"}`,
      boxShadow: active ? `0 0 0 3px ${t.badgeBg}22, var(--shadow-card)` : "var(--shadow-card)",
      fontFamily: "var(--font-body)"
    } }, /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", alignItems: "flex-start", gap: "var(--space-3)" } }, index !== void 0 && /* @__PURE__ */ react_default.createElement("span", { style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 22,
      height: 22,
      borderRadius: "var(--radius-pill)",
      flexShrink: 0,
      background: t.badgeBg,
      color: t.badgeFg,
      fontSize: 12,
      fontWeight: 700,
      fontFamily: "var(--font-body)"
    } }, index), /* @__PURE__ */ react_default.createElement("span", { style: { fontSize: "var(--text-body-lg)", fontWeight: 600, color: "var(--text-primary)", whiteSpace: wrap ? "normal" : "nowrap", overflow: "hidden", textOverflow: wrap ? void 0 : "ellipsis", lineHeight: "var(--leading-tight)" } }, label)), sublabel && /* @__PURE__ */ react_default.createElement(react_default.Fragment, null, /* @__PURE__ */ react_default.createElement("div", { style: { height: 1, background: "var(--border-default)", margin: "var(--space-3) 0" } }), /* @__PURE__ */ react_default.createElement("div", { style: { fontSize: "var(--text-body-sm)", color: "var(--text-secondary)" } }, sublabel)));
  }

  // components/flow/FlowSectionHeader.jsx
  function FlowSectionHeader({ children, label, style }) {
    return /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-section-title", style }, children ?? label);
  }

  // components/flow/PhaseHeader.jsx
  function PhaseHeader({ index, label, sublabel, active = false }) {
    return /* @__PURE__ */ react_default.createElement("header", { style: { display: "flex", alignItems: "center", gap: "var(--space-3)", paddingBottom: "var(--space-3)", borderBottom: `2px solid ${active ? "var(--accent-primary)" : "var(--border-default)"}` } }, index !== void 0 && /* @__PURE__ */ react_default.createElement("span", { style: { width: 28, height: 28, borderRadius: "50%", display: "grid", placeItems: "center", background: active ? "var(--accent-primary)" : "var(--surface-sunken)", color: active ? "var(--text-on-accent)" : "var(--text-secondary)", fontWeight: 700, fontSize: "var(--text-body-sm)" } }, index), /* @__PURE__ */ react_default.createElement("div", null, /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700 } }, label), sublabel && /* @__PURE__ */ react_default.createElement("div", { style: { color: "var(--text-secondary)", fontSize: "var(--text-caption)", marginTop: 2 } }, sublabel)));
  }

  // components/flow/SourceTag.jsx
  function SourceTag({ label, type = "official" }) {
    const ok = type === "official";
    return /* @__PURE__ */ react_default.createElement("span", { style: { display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 9px", borderRadius: "var(--radius-pill)", background: ok ? "var(--accent-success-soft)" : "var(--surface-sunken)", color: ok ? "var(--accent-success-ink)" : "var(--text-secondary)", border: `1px solid ${ok ? "var(--accent-success)" : "var(--border-default)"}`, fontSize: "var(--text-caption)", fontWeight: 600 } }, /* @__PURE__ */ react_default.createElement("span", { "aria-hidden": "true" }, ok ? "\u2713" : "i"), label);
  }

  // components/flow/SpecCallout.jsx
  var KINDS = {
    content: { label: "Content", bg: "var(--annotation-content)" },
    interaction: { label: "Interaction", bg: "var(--annotation-interaction)" },
    note: { label: "UX Note", bg: "var(--annotation-note)" }
  };
  function SpecCallout({ kind = "content", label, children, collapsed = false, width = 260 }) {
    const k = KINDS[kind] || KINDS.content;
    const tint = k.bg;
    if (collapsed) {
      return /* @__PURE__ */ react_default.createElement("div", { style: { width: 14, height: 64, borderRadius: "var(--radius-sm)", background: "var(--surface-card)", border: `1.5px solid ${tint}`, boxShadow: "var(--shadow-card)" } });
    }
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width,
      padding: "var(--space-4)",
      borderRadius: "var(--radius-lg)",
      background: "var(--surface-card)",
      boxShadow: "var(--shadow-card)",
      fontFamily: "var(--font-ui)"
    } }, /* @__PURE__ */ react_default.createElement("span", { style: {
      display: "inline-block",
      padding: "6px 14px",
      borderRadius: "var(--radius-sm)",
      background: tint,
      color: "#fff",
      fontSize: "var(--text-body-sm)",
      fontWeight: 700,
      fontFamily: "var(--font-ui)"
    } }, label || k.label), /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: "var(--space-3)", fontSize: "var(--text-body-sm)", color: "var(--text-primary)", lineHeight: "var(--leading-normal)" } }, children));
  }

  // components/flow/StartEndNode.jsx
  function StartEndNode({ label, type = "start", sublabel }) {
    const isEnd = type === "end";
    return /* @__PURE__ */ react_default.createElement("div", { style: { width: 104, height: 104, flexShrink: 0, borderRadius: "50%", display: "grid", placeItems: "center", textAlign: "center", padding: 12, boxSizing: "border-box", background: isEnd ? "var(--accent-success-soft)" : "var(--surface-card)", border: `2px solid ${isEnd ? "var(--accent-success)" : "var(--border-strong)"}`, fontFamily: "var(--font-diagram)" } }, /* @__PURE__ */ react_default.createElement("div", null, /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700, fontSize: "var(--text-body-sm)" } }, label), sublabel && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: 4, fontSize: "var(--text-micro)", color: "var(--text-secondary)" } }, sublabel)));
  }

  // components/flow/StepCard.jsx
  var TONES5 = { neutral: ["var(--surface-card)", "var(--border-default)"], primary: ["var(--accent-primary-soft)", "var(--accent-primary)"], success: ["var(--accent-success-soft)", "var(--accent-success)"], danger: ["var(--accent-danger-soft)", "var(--accent-danger)"] };
  function StepCard({ index, title, subtitle, steps = [], tone = "neutral", status, width = 260 }) {
    const [bg, border] = TONES5[tone] || TONES5.neutral;
    return /* @__PURE__ */ react_default.createElement("article", { style: { width, flexShrink: 0, borderRadius: "var(--radius-md)", border: `1px solid ${border}`, background: bg, boxShadow: "var(--shadow-card)", overflow: "hidden" } }, /* @__PURE__ */ react_default.createElement("header", { style: { display: "flex", gap: "var(--space-3)", padding: "var(--density-node-padding)", background: "var(--surface-card)", borderBottom: "1px solid var(--border-default)" } }, index !== void 0 && /* @__PURE__ */ react_default.createElement("span", { style: { width: 26, height: 26, borderRadius: "50%", display: "grid", placeItems: "center", background: border, color: "var(--text-on-accent)", fontSize: "var(--text-caption)", fontWeight: 700, flexShrink: 0 } }, index), /* @__PURE__ */ react_default.createElement("div", null, /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700, lineHeight: "var(--leading-tight)" } }, title), subtitle && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: 4, color: "var(--text-secondary)", fontSize: "var(--text-caption)" } }, subtitle))), steps.length > 0 && /* @__PURE__ */ react_default.createElement("ol", { style: { margin: 0, padding: "var(--space-4) var(--space-5) var(--space-4) 34px", color: "var(--text-secondary)", fontSize: "var(--text-body-sm)", lineHeight: "var(--leading-normal)" } }, steps.map((step, i) => /* @__PURE__ */ react_default.createElement("li", { key: i, style: { marginBottom: i === steps.length - 1 ? 0 : 6 } }, step))), status && /* @__PURE__ */ react_default.createElement("footer", { style: { padding: "8px var(--space-4)", borderTop: "1px solid var(--border-default)", fontSize: "var(--text-caption)", color: "var(--text-secondary)" } }, status));
  }

  // components/flow/Swimlane.jsx
  var TONES6 = { user: "var(--surface-sunken)", system: "var(--accent-primary-soft)", evidence: "var(--accent-success-soft)", error: "var(--accent-danger-soft)" };
  function Swimlane({ label, description, tone = "user", index, variant = "formal", children, minHeight, style }) {
    if (variant === "formal") return /* @__PURE__ */ react_default.createElement("section", { className: "flowcraft-formal-lane", "data-lane": tone, style: { minHeight: minHeight || (tone === "user" ? 185 : 207), padding: "14px 24px 28px", boxSizing: "border-box", ...style } }, /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-lane-heading" }, index !== void 0 && /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-lane-index" }, index), /* @__PURE__ */ react_default.createElement("span", null, label), description && /* @__PURE__ */ react_default.createElement("small", { style: { color: "var(--text-secondary)", fontSize: "var(--text-caption)", fontWeight: 400, letterSpacing: 0 } }, description)), /* @__PURE__ */ react_default.createElement("div", { "data-flow-row": true, style: { display: "flex", alignItems: "center", gap: "var(--flow-gap-x)", padding: "28px 24px 0", overflowX: "auto" } }, children));
    return /* @__PURE__ */ react_default.createElement("section", { "data-lane": tone, style: { display: "grid", gridTemplateColumns: "144px minmax(0,1fr)", minHeight: minHeight || "var(--density-lane-height)", border: "1px solid var(--border-default)", borderRadius: "var(--radius-md)", overflow: "hidden", background: "var(--surface-card)", ...style } }, /* @__PURE__ */ react_default.createElement("header", { style: { padding: "var(--space-4)", background: TONES6[tone] || TONES6.user, borderRight: "1px solid var(--border-default)" } }, /* @__PURE__ */ react_default.createElement("div", { style: { fontWeight: 700, fontSize: "var(--text-body)" } }, label), description && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: 5, color: "var(--text-secondary)", fontSize: "var(--text-caption)", lineHeight: "var(--leading-normal)" } }, description)), /* @__PURE__ */ react_default.createElement("div", { "data-flow-row": true, style: { display: "flex", alignItems: "center", gap: "var(--flow-gap-x)", padding: "var(--space-5)", overflowX: "auto" } }, children));
  }

  // components/flow/VSBadge.jsx
  function VSBadge({ label = "VS" }) {
    return /* @__PURE__ */ react_default.createElement("span", { style: { width: 46, height: 46, display: "grid", placeItems: "center", borderRadius: "50%", background: "var(--accent-category)", color: "var(--text-on-accent)", fontFamily: "var(--font-diagram)", fontWeight: 800, boxShadow: "var(--shadow-card)", flexShrink: 0 } }, label);
  }

  // components/frames/DeviceFrame.jsx
  function DeviceFrame({ variant = "mobile", children, width }) {
    if (variant === "mac" || variant === "desktop") {
      return /* @__PURE__ */ react_default.createElement("div", { style: {
        width: width || 520,
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
        background: "var(--surface-card)",
        border: "1px solid var(--border-strong)",
        boxShadow: "var(--shadow-elevated)"
      } }, /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6, padding: "10px 12px", background: "var(--surface-sunken)", borderBottom: "1px solid var(--border-default)" } }, /* @__PURE__ */ react_default.createElement("span", { style: { width: 9, height: 9, borderRadius: "50%", background: "var(--border-strong)" } }), /* @__PURE__ */ react_default.createElement("span", { style: { width: 9, height: 9, borderRadius: "50%", background: "var(--border-strong)" } }), /* @__PURE__ */ react_default.createElement("span", { style: { width: 9, height: 9, borderRadius: "50%", background: "var(--border-strong)" } }), /* @__PURE__ */ react_default.createElement("div", { style: { flex: 1, marginLeft: 8, height: 18, borderRadius: "var(--radius-sm)", background: "var(--wire-block)" } })), /* @__PURE__ */ react_default.createElement("div", { style: { background: "var(--bg-canvas)" } }, children));
    }
    const isTablet = variant === "tablet";
    const w = width || (isTablet ? 360 : 240);
    const bezelPad = isTablet ? 6 : 5;
    const cornerR = isTablet ? 22 : 28;
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width: w,
      borderRadius: cornerR,
      background: "var(--frame-bezel)",
      padding: bezelPad,
      boxShadow: "var(--shadow-elevated)",
      position: "relative",
      boxSizing: "border-box"
    } }, !isTablet && /* @__PURE__ */ react_default.createElement(react_default.Fragment, null, /* @__PURE__ */ react_default.createElement("div", { style: { position: "absolute", left: -2, top: w * 0.22, width: 2, height: w * 0.05, background: "var(--frame-bezel-detail)", borderRadius: "2px 0 0 2px" } }), /* @__PURE__ */ react_default.createElement("div", { style: { position: "absolute", left: -2, top: w * 0.32, width: 2, height: w * 0.11, background: "var(--frame-bezel-detail)", borderRadius: "2px 0 0 2px" } }), /* @__PURE__ */ react_default.createElement("div", { style: { position: "absolute", left: -2, top: w * 0.46, width: 2, height: w * 0.11, background: "var(--frame-bezel-detail)", borderRadius: "2px 0 0 2px" } }), /* @__PURE__ */ react_default.createElement("div", { style: { position: "absolute", right: -2, top: w * 0.26, width: 2, height: w * 0.14, background: "var(--frame-bezel-detail)", borderRadius: "0 2px 2px 0" } })), /* @__PURE__ */ react_default.createElement("div", { style: {
      borderRadius: cornerR - bezelPad,
      overflow: "hidden",
      background: "var(--bg-canvas)",
      position: "relative",
      width: "100%",
      boxSizing: "border-box"
    } }, /* @__PURE__ */ react_default.createElement("div", { style: {
      position: "absolute",
      top: 9,
      left: "50%",
      transform: "translateX(-50%)",
      width: isTablet ? 40 : 52,
      height: 14,
      borderRadius: "var(--radius-pill)",
      background: "var(--frame-bezel)",
      zIndex: 2
    } }), /* @__PURE__ */ react_default.createElement("div", { style: { paddingTop: 26, paddingBottom: 28, paddingLeft: 2, paddingRight: 2, boxSizing: "border-box" } }, children), /* @__PURE__ */ react_default.createElement("div", { style: {
      position: "absolute",
      bottom: 8,
      left: "50%",
      transform: "translateX(-50%)",
      width: isTablet ? 110 : 90,
      height: 4,
      borderRadius: "var(--radius-pill)",
      background: "var(--text-tertiary)",
      opacity: 0.55
    } })));
  }

  // components/wireframe/AnnotationCard.jsx
  var CHIPS = {
    interaction: "Interaction",
    content: "Content",
    note: "UX Note"
  };
  function AnnotationCard({ kind = "note", label, children, width }) {
    return /* @__PURE__ */ react_default.createElement("article", { className: "flowcraft-annotation-card", "data-kind": kind, style: width ? { width } : void 0 }, /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-annotation-chip" }, label || CHIPS[kind] || CHIPS.note), /* @__PURE__ */ react_default.createElement("div", null, children));
  }
  function AnnotationRail({ children, width }) {
    return /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-annotation-rail", style: width ? { width } : void 0 }, children);
  }

  // components/wireframe/AnnotationOverlay.jsx
  function AnnotationOverlay({ label, x = "50%", y = "50%", tone = "note", children }) {
    const colors = { note: ["var(--annotation-note-soft)", "var(--annotation-note)"], content: ["var(--annotation-content-soft)", "var(--annotation-content)"], interaction: ["var(--annotation-interaction-soft)", "var(--annotation-interaction)"] };
    const [bg, border] = colors[tone] || colors.note;
    return /* @__PURE__ */ react_default.createElement("div", { style: { position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", zIndex: 4 } }, /* @__PURE__ */ react_default.createElement("div", { style: { padding: "8px 10px", borderRadius: "var(--radius-sm)", background: bg, border: `1px solid ${border}`, color: "var(--text-primary)", boxShadow: "var(--shadow-card)", fontSize: "var(--text-caption)", maxWidth: 220 } }, label || children));
  }

  // components/wireframe/BrowserFrame.jsx
  function BrowserFrame({ url = "https://example.com", children, width = 960, height = 620, title = "Browser preview" }) {
    return /* @__PURE__ */ react_default.createElement("section", { "aria-label": title, style: { width, maxWidth: "100%", height, borderRadius: "var(--radius-lg)", overflow: "hidden", background: "var(--surface-card)", border: "1px solid var(--border-strong)", boxShadow: "var(--shadow-elevated)", display: "flex", flexDirection: "column" } }, /* @__PURE__ */ react_default.createElement("header", { style: { height: 48, flexShrink: 0, display: "flex", alignItems: "center", gap: 8, padding: "0 14px", background: "var(--surface-sunken)", borderBottom: "1px solid var(--border-default)" } }, /* @__PURE__ */ react_default.createElement("span", { style: { width: 10, height: 10, borderRadius: "50%", background: "var(--accent-danger)" } }), /* @__PURE__ */ react_default.createElement("span", { style: { width: 10, height: 10, borderRadius: "50%", background: "var(--accent-highlight)" } }), /* @__PURE__ */ react_default.createElement("span", { style: { width: 10, height: 10, borderRadius: "50%", background: "var(--accent-success)" } }), /* @__PURE__ */ react_default.createElement("div", { style: { marginLeft: 10, flex: 1, padding: "7px 12px", borderRadius: "var(--radius-pill)", background: "var(--surface-card)", color: "var(--text-tertiary)", fontSize: "var(--text-caption)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, url)), /* @__PURE__ */ react_default.createElement("div", { style: { flex: 1, position: "relative", overflow: "auto" } }, children));
  }

  // components/wireframe/SuggestionChip.jsx
  function SuggestionChip({ children, onClick }) {
    const Tag = onClick ? "button" : "span";
    return /* @__PURE__ */ react_default.createElement(Tag, { type: onClick ? "button" : void 0, onClick, className: "flowcraft-wire-chip", style: onClick ? { border: 0, cursor: "pointer" } : void 0 }, children);
  }

  // components/wireframe/ChatPanel.jsx
  var SEND_GLYPH = /* @__PURE__ */ react_default.createElement("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, /* @__PURE__ */ react_default.createElement("path", { d: "M1 15 15 8 1 1l3 7z" }));
  function ChatPanel({ title = "AI Assistant", context, contextLost = false, contextLabel = "From your selection \u2192", suggestions = [], children, placeholder = "\u6709\u4EC0\u9EBC\u60F3\u554F\u7684\u55CE\uFF1F", composer = true, onSuggestion }) {
    return /* @__PURE__ */ react_default.createElement("aside", { className: "flowcraft-wire-panel", "aria-label": "AI assistant panel" }, /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-wire-panel-header" }, title), /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-panel-body" }, children, /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-panel-spacer" }), suggestions.length > 0 && /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-suggestions" }, suggestions.map((item, index) => /* @__PURE__ */ react_default.createElement(SuggestionChip, { key: index, onClick: onSuggestion && (() => onSuggestion(item)) }, item))), composer && /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-composer", "data-context": contextLost ? "lost" : "held" }, /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-context" }, contextLabel), /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-context-value" }, context), /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-placeholder" }, placeholder), /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-send" }, SEND_GLYPH))));
  }

  // components/wireframe/FloatingTrigger.jsx
  function FloatingTrigger({ anchor, expanded = false, actions = ["\u89E3\u91CB\u9019\u6BB5", "\u5FEB\u901F\u63D0\u554F"], label = "Selection trigger", actionWidth = 58 }) {
    if (!anchor) return null;
    const right = anchor.x + anchor.width;
    if (!expanded) return /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-trigger", role: "img", "aria-label": label, style: { left: right - 4, top: anchor.y - 13 } });
    return /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-trigger-actions", role: "group", "aria-label": label, style: { left: right - actions.length * actionWidth, top: anchor.y - 34 } }, actions.map((action) => /* @__PURE__ */ react_default.createElement("span", { key: action, style: { width: actionWidth } }, action)));
  }

  // components/wireframe/MessageBubble.jsx
  function MessageBubble({ children, role = "assistant", verify, verifyLabel = "\u67E5\u8B49\u6B65\u9A5F" }) {
    return /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-message", "data-role": role }, role !== "user" && /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-avatar" }), /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-bubble" }, children, verify?.length > 0 && /* @__PURE__ */ react_default.createElement(react_default.Fragment, null, /* @__PURE__ */ react_default.createElement("p", { className: "flowcraft-wire-verify-title" }, verifyLabel), /* @__PURE__ */ react_default.createElement("ol", { className: "flowcraft-wire-verify" }, verify.map((step, index) => /* @__PURE__ */ react_default.createElement("li", { key: index }, step))))));
  }

  // components/wireframe/SelectionHighlight.jsx
  function SelectionHighlight({ children, active = true, rect }) {
    if (rect) {
      const { x, y, width, height, bleedX = 3, bleedY = 5 } = rect;
      return /* @__PURE__ */ react_default.createElement("span", { className: "flowcraft-wire-selection", "aria-hidden": "true", style: {
        left: x - bleedX,
        top: y - bleedY,
        width: width + bleedX * 2,
        height: height + bleedY * 2,
        display: active ? "block" : "none"
      } });
    }
    return /* @__PURE__ */ react_default.createElement("mark", { className: "flowcraft-wire-selection", style: {
      position: "static",
      display: "inline",
      padding: "1px 2px",
      color: "inherit",
      background: active ? void 0 : "transparent",
      border: active ? void 0 : 0
    } }, children);
  }

  // components/wireframe/SidePanel.jsx
  function SidePanel({ title = "Panel", children, position = "right", width = 360, onClose, dark = false }) {
    return /* @__PURE__ */ react_default.createElement("aside", { "data-theme": dark ? "dark" : void 0, style: { width, height: "100%", marginLeft: position === "right" ? "auto" : 0, marginRight: position === "left" ? "auto" : 0, display: "flex", flexDirection: "column", background: "var(--surface-overlay)", color: "var(--text-primary)", borderLeft: position === "right" ? "1px solid var(--border-default)" : void 0, borderRight: position === "left" ? "1px solid var(--border-default)" : void 0, boxShadow: "var(--shadow-elevated)" } }, /* @__PURE__ */ react_default.createElement("header", { style: { height: 56, padding: "0 var(--space-4)", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border-default)" } }, /* @__PURE__ */ react_default.createElement("strong", null, title), onClose && /* @__PURE__ */ react_default.createElement("button", { "aria-label": "Close panel", onClick: onClose, style: { border: 0, background: "transparent", color: "inherit", fontSize: 22, cursor: "pointer" } }, "\xD7")), /* @__PURE__ */ react_default.createElement("div", { style: { flex: 1, minHeight: 0, overflow: "auto", padding: "var(--space-4)" } }, children));
  }

  // components/wireframe/WireAvatar.jsx
  function WireAvatar({ size = 40 }) {
    return /* @__PURE__ */ react_default.createElement("div", { style: { width: size, height: size, borderRadius: "50%", background: "var(--wire-block-strong)", flexShrink: 0 } });
  }

  // components/wireframe/WireBlock.jsx
  function WireBlock({ shape = "rounded", strong = false, aspect = "wide", style }) {
    const ratio = { square: "1 / 1", wide: "16 / 9", tall: "3 / 4", full: void 0 }[aspect];
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width: "100%",
      aspectRatio: ratio,
      height: ratio ? void 0 : "100%",
      borderRadius: shape === "circle" ? "50%" : shape === "rounded" ? "var(--radius-md)" : 0,
      background: strong ? "var(--wire-block-strong)" : "var(--wire-block)",
      boxShadow: "var(--shadow-inset-wire)",
      ...style
    } });
  }

  // components/wireframe/WireButton.jsx
  function WireButton({ label, tone = "neutral", full = true, onClick }) {
    const tones = {
      neutral: { bg: "var(--wire-block-strong)", fg: "var(--text-secondary)" },
      primary: { bg: "var(--accent-primary)", fg: "var(--text-on-accent)" }
    };
    const t = tones[tone] || tones.neutral;
    return /* @__PURE__ */ react_default.createElement("div", { onClick, style: {
      width: full ? "100%" : "fit-content",
      padding: label ? "0 20px" : 0,
      height: 40,
      borderRadius: "var(--radius-sm)",
      background: t.bg,
      color: t.fg,
      cursor: onClick ? "pointer" : void 0,
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-body)",
      fontSize: "var(--text-body-sm)",
      fontWeight: 600
    } }, label);
  }

  // components/wireframe/WireInput.jsx
  function WireInput({ placeholder, filled = false }) {
    return /* @__PURE__ */ react_default.createElement("div", { style: {
      width: "100%",
      height: 40,
      borderRadius: "var(--radius-sm)",
      border: "1px solid var(--border-strong)",
      background: "var(--surface-card)",
      display: "flex",
      alignItems: "center",
      padding: "0 14px",
      boxSizing: "border-box",
      overflow: "hidden"
    } }, placeholder && /* @__PURE__ */ react_default.createElement("span", { style: { fontFamily: "var(--font-body)", fontSize: "var(--text-body-sm)", color: "var(--text-tertiary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 } }, placeholder), !placeholder && /* @__PURE__ */ react_default.createElement("div", { style: { height: 8, width: filled ? "55%" : "35%", borderRadius: 4, background: "var(--wire-line)" } }));
  }

  // components/wireframe/WireModal.jsx
  function WireModal({ title, description, children, primaryAction, secondaryAction, width = 440 }) {
    return /* @__PURE__ */ react_default.createElement("section", { role: "dialog", "aria-modal": "true", "aria-label": title, style: { width, maxWidth: "calc(100% - 32px)", padding: "var(--space-5)", borderRadius: "var(--radius-lg)", background: "var(--surface-overlay)", border: "1px solid var(--border-default)", boxShadow: "var(--shadow-elevated)" } }, /* @__PURE__ */ react_default.createElement("h3", { style: { margin: 0, fontFamily: "var(--font-ui)", fontSize: "var(--text-h3)" } }, title), description && /* @__PURE__ */ react_default.createElement("p", { style: { margin: "8px 0 0", color: "var(--text-secondary)", fontSize: "var(--text-body-sm)", lineHeight: "var(--leading-normal)" } }, description), children && /* @__PURE__ */ react_default.createElement("div", { style: { marginTop: "var(--space-4)" } }, children), (primaryAction || secondaryAction) && /* @__PURE__ */ react_default.createElement("footer", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: "var(--space-5)" } }, secondaryAction, primaryAction));
  }

  // components/wireframe/WireText.jsx
  function WireText({ lines = 3, lastLineWidth = 60, size = "body" }) {
    const height = size === "heading" ? 12 : 8;
    const gap = size === "heading" ? 8 : 7;
    return /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", flexDirection: "column", gap } }, Array.from({ length: lines }).map((_, i) => /* @__PURE__ */ react_default.createElement("div", { key: i, style: {
      height,
      width: i === lines - 1 ? `${lastLineWidth}%` : "100%",
      borderRadius: 4,
      background: size === "heading" ? "var(--wire-block-strong)" : "var(--wire-line)"
    } })));
  }

  // components/wireframe/WireNavBar.jsx
  function WireNavBar({ title, showBack = true, trailing = false }) {
    return /* @__PURE__ */ react_default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid var(--border-default)" } }, showBack && /* @__PURE__ */ react_default.createElement("span", { style: {
      width: 8,
      height: 8,
      borderLeft: "2px solid var(--text-tertiary)",
      borderBottom: "2px solid var(--text-tertiary)",
      transform: "rotate(45deg)",
      flexShrink: 0
    } }), /* @__PURE__ */ react_default.createElement("div", { style: { flex: 1 } }, title ? /* @__PURE__ */ react_default.createElement("span", { style: { fontFamily: "var(--font-body)", fontSize: "var(--text-body)", fontWeight: 600, color: "var(--text-primary)" } }, title) : /* @__PURE__ */ react_default.createElement(WireText, { size: "heading", lines: 1, lastLineWidth: 40 })), trailing && /* @__PURE__ */ react_default.createElement("div", { style: { width: 20, height: 20, borderRadius: "50%", background: "var(--wire-block)" } }));
  }

  // components/wireframe/WireStateBoard.jsx
  function WireStateBoard({ children, label = "Wireframe states" }) {
    return /* @__PURE__ */ react_default.createElement("section", { className: "flowcraft-wire-board", "aria-label": label }, children);
  }
  function WireState({ label, outcome = "happy", sourceNodeId, children, annotations }) {
    return /* @__PURE__ */ react_default.createElement("article", { className: "flowcraft-wire-state", "data-source-node-id": sourceNodeId }, /* @__PURE__ */ react_default.createElement("header", { className: "flowcraft-wire-state-label", "data-outcome": outcome }, label), /* @__PURE__ */ react_default.createElement("div", { className: "flowcraft-wire-state-body" }, children, annotations));
  }

  // lib/flow-ir.js
  var CLASS_KIND = {
    user: ["user-action", "primary"],
    system: ["system-action", "category"],
    decision: ["decision", "warning"],
    response: ["ui-feedback", "success"],
    fail: ["error", "danger"],
    bad: ["error", "danger"],
    ok: ["business-result", "success"],
    fallback: ["fallback", "warning"],
    root: ["root", "neutral"],
    area: ["group", "primary"],
    fn: ["action", "neutral"]
  };
  function slug(value) {
    return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "flow";
  }
  function unquote(value = "") {
    return value.trim().replace(/^['"]|['"]$/g, "").replace(/<br\s*\/?>/gi, " / ");
  }
  function laneTypeFrom(value) {
    if (/system|automatic|background/.test(value)) return "system";
    if (/evidence|source/.test(value)) return "evidence";
    if (/error|failure/.test(value)) return "error";
    if (/user|actor|customer/.test(value)) return "user";
    return null;
  }
  function laneType(id, label) {
    return laneTypeFrom(String(id).toLowerCase()) || laneTypeFrom(String(label).toLowerCase()) || "system";
  }
  function shapeType(open) {
    if (open.startsWith("{")) return "decision";
    if (open === "((") return "terminal";
    if (open === "[(") return "data";
    if (open === "[[") return "subprocess";
    return "action";
  }
  function extractNodeDefinitions(line, laneId, nodeMap) {
    const patterns = [
      /\b([A-Za-z][\w-]*)\s*(\[\[|\[\(|\[|\(\(|\(|\{\{|\{)\s*"([^"]*)"\s*(\]\]|\)\]|\]|\)\)|\)|\}\}|\})\s*(?:::([A-Za-z][\w-]*))?/g,
      /\b([A-Za-z][\w-]*)\s*(\[\[|\[\(|\[|\(\(|\(|\{\{|\{)\s*([^"\]\}\)]+?)\s*(\]\]|\)\]|\]|\)\)|\)|\}\}|\})\s*(?:::([A-Za-z][\w-]*))?/g
    ];
    let normalized = line;
    for (const pattern of patterns) {
      normalized = normalized.replace(pattern, (whole, id, open, label, close, className) => {
        const previous = nodeMap.get(id) || {};
        const [kind, tone] = CLASS_KIND[className] || [shapeType(open), "neutral"];
        nodeMap.set(id, {
          id,
          label: unquote(label),
          shape: shapeType(open),
          className: className || previous.className || "neutral",
          kind: className ? kind : previous.kind || kind,
          tone: className ? tone : previous.tone || tone,
          lane: laneId || previous.lane || "main"
        });
        return id;
      });
    }
    const classOnly = /\b([A-Za-z][\w-]*):::(\w+)/g;
    normalized = normalized.replace(classOnly, (whole, id, className) => {
      const previous = nodeMap.get(id) || { id, label: id, lane: laneId || "main", shape: "action" };
      const [kind, tone] = CLASS_KIND[className] || [previous.kind || "action", "neutral"];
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
      const style = match[0] === "~~~" ? "alignment" : match[0].startsWith("-.") ? "dashed" : "solid";
      edgeList.push({
        id: `e${edgeList.length + 1}`,
        from: fromIds[fromIds.length - 1][1],
        to: toIds[0][1],
        label: unquote(match[1] || match[2] || ""),
        style
      });
    }
  }
  function parseMermaidDiagram(source, metadata = {}) {
    const lines = source.split(/\r?\n/);
    const nodeMap = /* @__PURE__ */ new Map();
    const edges = [];
    const lanes = [];
    let direction = "LR";
    let currentLane = null;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith("%%") || line.startsWith("classDef") || line.startsWith("style ") || line.startsWith("linkStyle")) continue;
      const directionMatch = line.match(/^flowchart\s+(LR|RL|TB|BT)/i);
      if (directionMatch) {
        direction = directionMatch[1].toUpperCase();
        continue;
      }
      const subgraphMatch = line.match(/^subgraph\s+([\w-]+)(?:\["?(.+?)"?\])?/i);
      if (subgraphMatch) {
        currentLane = subgraphMatch[1];
        const label = unquote(subgraphMatch[2] || currentLane).replace(/"$/, "");
        lanes.push({ id: currentLane, label, type: laneType(currentLane, label), order: lanes.length });
        continue;
      }
      if (/^end\b/.test(line)) {
        currentLane = null;
        continue;
      }
      if (/^direction\s+/.test(line)) continue;
      const normalized = extractNodeDefinitions(line, currentLane, nodeMap);
      extractEdges(normalized, edges);
    }
    for (const edge of edges) {
      for (const id of [edge.from, edge.to]) {
        if (!nodeMap.has(id)) nodeMap.set(id, { id, label: id, lane: "main", shape: "action", className: "neutral", kind: "action", tone: "neutral" });
      }
      const from = nodeMap.get(edge.from);
      const to = nodeMap.get(edge.to);
      edge.handoff = from.lane !== to.lane;
      edge.recovery = edge.style === "dashed" && (from.kind === "error" || from.kind === "fallback" || /retry|back|again|重試|返回|重新/i.test(edge.label));
      edge.tone = from.kind === "error" ? "danger" : to.tone === "success" ? "success" : edge.handoff ? "neutral" : from.tone;
    }
    if (!lanes.length) {
      const fallback = { "system-reference": ["System flow", "system"], "function-map": ["Function map", "reference"] }[metadata.kind] || ["Main flow", "user"];
      lanes.push({ id: "main", label: fallback[0], type: fallback[1], order: 0 });
    }
    const nodes = [...nodeMap.values()].map((node) => {
      const lane = lanes.find((item) => item.id === node.lane);
      const laneType2 = lane?.type || "user";
      const visibleToUser = node.kind === "user-action" || node.kind === "ui-feedback" || node.kind === "business-result" || node.kind === "error";
      return { ...node, laneType: laneType2, visibleToUser, uiCandidate: visibleToUser && laneType2 !== "reference" };
    });
    return { version: "1.0", id: metadata.id || slug(metadata.title || "flow"), title: metadata.title || "Flow", kind: metadata.kind || "user-flow", direction, lanes, nodes, edges };
  }
  function parseUserFlowsMarkdown(markdown, sourceName = "user-flows.md") {
    const lines = markdown.split(/\r?\n/);
    const diagrams = [];
    let heading = "Flow";
    let inFence = false;
    let buffer = [];
    for (const line of lines) {
      if (!inFence && /^#{1,3}\s+/.test(line)) heading = line.replace(/^#{1,3}\s+/, "").trim();
      if (!inFence && /^```mermaid\s*$/.test(line)) {
        inFence = true;
        buffer = [];
        continue;
      }
      if (inFence && /^```\s*$/.test(line)) {
        const kind = /功能總覽|function map/i.test(heading) ? "function-map" : /system reference/i.test(heading) ? "system-reference" : "user-flow";
        diagrams.push(parseMermaidDiagram(buffer.join("\n"), { title: heading, kind, id: `${slug(heading)}-${diagrams.length + 1}` }));
        inFence = false;
        continue;
      }
      if (inFence) buffer.push(line);
    }
    return { version: "1.0", source: sourceName, generatedAt: (/* @__PURE__ */ new Date()).toISOString(), diagrams };
  }
  function createWireframeMapping(document) {
    return {
      version: "1.0",
      source: document.source,
      flows: document.diagrams.filter((diagram) => diagram.kind === "user-flow").map((diagram) => {
        const ranks = rankDiagram(diagram);
        const declared = new Map(diagram.nodes.map((node, index) => [node.id, index]));
        const candidates = diagram.nodes.filter((node) => node.uiCandidate).sort((a, b) => (ranks.get(a.id) || 0) - (ranks.get(b.id) || 0) || declared.get(a.id) - declared.get(b.id));
        const conversational = diagram.nodes.some((node) => CONVERSATIONAL.test(node.label));
        const touchpoints = candidates.map((node, index) => {
          const type = touchpointType(node);
          return {
            id: `${diagram.id}-ui-${index + 1}`,
            order: index + 1,
            sourceNodeId: node.id,
            label: node.label,
            type,
            suggestedComponent: suggestWireframeComponent(node.label, node.kind, type, conversational),
            reviewRequired: true
          };
        });
        return {
          flowId: diagram.id,
          title: diagram.title,
          touchpoints,
          backgroundNodes: diagram.nodes.filter((node) => !node.visibleToUser).map((node) => ({ id: node.id, label: node.label, reason: "Background system/evidence behavior; do not draw as a user action." })),
          qualityGate: ["Every user action has a visible affordance", "Every response/error has a UI state", "Background nodes remain outside the wireframe", "Screen boundaries are confirmed by a designer"]
        };
      })
    };
  }
  var SUPPRESSION = /不建立|不顯示|不送出|保留|維持|absent|suppress|no trigger|not shown|keep/i;
  function touchpointType(node) {
    if (node.kind === "user-action") return "interaction";
    if (node.kind === "error") return SUPPRESSION.test(node.label) ? "blocked-state" : "error-state";
    if (node.kind === "business-result") return "result-state";
    return "feedback-state";
  }
  var CONVERSATIONAL = /assistant|chat|conversation|panel|message|助理|對話|面板|訊息|回答/i;
  function suggestWireframeComponent(label, kind, type, conversational = false) {
    if (/不顯示.*trigger|no trigger/i.test(label)) return "BrowserFrame with absent trigger state";
    if (/trigger/i.test(label)) return "FloatingTrigger anchored to SelectionHighlight";
    if (/點擊|click|tap/i.test(label) && /explain|ask|解釋|提問|問/i.test(label)) return "FloatingTrigger anchored to SelectionHighlight";
    if (/交給|既有流程|handoff|hand off|existing flow|downstream/i.test(label)) return "Existing downstream journey \u2014 out of scope for this wireframe";
    if (/繼續|比較|推薦|continue|compare|recommend/i.test(label)) return "ChatPanel + MessageBubble";
    if (/澄清|補充|追問|clarif|follow[- ]?up/i.test(label)) return "ChatPanel + WireInput + WireButton";
    if (/改選|重新選取|reselect|select another/i.test(label)) return "SelectionHighlight + FloatingTrigger";
    if (/清除 context|clear context|取代 context|replace context|清空 context/i.test(label)) return "ChatPanel + MessageBubble";
    if (type === "blocked-state") return "Inline unchanged state on the originating surface";
    if (kind === "error") {
      if (/modal|dialog|彈窗|對話框/i.test(label)) return "WireModal or inline error state";
      return conversational ? "ChatPanel + MessageBubble (inline failure)" : "Inline error state on the originating surface";
    }
    if (/選取|反白|selection/i.test(label)) return "SelectionHighlight + FloatingTrigger";
    if (/輸入|問題|submit|送出|填寫|fill|form/i.test(label)) {
      return conversational ? "ChatPanel + WireInput + WireButton" : "WireInput + WireButton";
    }
    if (/閱讀|顯示|回答|說明|read|show|see/i.test(label)) {
      return conversational ? "ChatPanel + MessageBubble" : "WireBlock + WireText";
    }
    if (/AIA|assistant|panel|助理|面板/i.test(label)) return "BrowserFrame + SidePanel";
    if (/開啟|產品頁|網站|page|list|open/i.test(label)) return "BrowserFrame";
    return kind === "user-action" ? "WireButton or contextual control" : "WireBlock + WireText";
  }

  // lib/wireframe-plan.js
  var SURFACES = {
    "host-page": { name: "Host website", frame: "BrowserFrame" },
    "side-panel": { name: "Side panel", frame: "SidePanel" },
    "modal-or-inline-error": { name: "Error presentation", frame: "WireModal or inline state" },
    // Not a surface this wireframe draws. A handoff hands the context to screens
    // that already exist and are owned by another flow; naming it keeps the exit
    // visible without inventing states for it.
    "downstream-journey": { name: "Existing downstream journey", frame: "Out of scope \u2014 existing screens" }
  };
  function surfaceFor(touchpoint, previous = "host-page") {
    const hint = touchpoint.suggestedComponent || "";
    if (touchpoint.type === "blocked-state") return { surface: previous, surfaceConfidence: "continues-previous" };
    if (/downstream|out of scope/i.test(hint)) return { surface: "downstream-journey", surfaceConfidence: "derived" };
    if (/BrowserFrame|SelectionHighlight|FloatingTrigger/.test(hint)) return { surface: "host-page", surfaceConfidence: "derived" };
    if (/SidePanel|ChatPanel|MessageBubble/.test(hint)) return { surface: "side-panel", surfaceConfidence: "derived" };
    if (/^Wire[A-Za-z]+( \+ Wire[A-Za-z]+)*$/.test(hint.trim())) return { surface: previous, surfaceConfidence: "continues-previous" };
    if (/Modal/.test(hint)) return { surface: "modal-or-inline-error", surfaceConfidence: "derived" };
    return { surface: previous, surfaceConfidence: "assumed" };
  }
  function createWireframePlan(flowDocument) {
    const mapping = flowDocument.wireframeMapping;
    if (!mapping) throw new Error("Flow document has no wireframeMapping. Compile it with createWireframeMapping first.");
    return {
      version: "1.0",
      source: mapping.source,
      flows: mapping.flows.map((flow) => {
        const surfaces = /* @__PURE__ */ new Map();
        let currentSurface = "host-page";
        const sequence = flow.touchpoints.map((touchpoint, index) => {
          const { surface, surfaceConfidence } = surfaceFor(touchpoint, currentSurface);
          currentSurface = surface;
          return {
            step: index + 1,
            id: touchpoint.id,
            sourceNodeId: touchpoint.sourceNodeId,
            label: touchpoint.label,
            type: touchpoint.type,
            surface,
            surfaceConfidence,
            component: touchpoint.suggestedComponent,
            confidence: "suggested",
            requiresDesignReview: true
          };
        });
        for (const state of sequence) {
          if (!surfaces.has(state.surface)) surfaces.set(state.surface, { id: state.surface, ...SURFACES[state.surface], states: [] });
          surfaces.get(state.surface).states.push(state);
        }
        const ordered = [...surfaces.values()];
        const transitions = [];
        for (let index = 1; index < flow.touchpoints.length; index += 1) {
          transitions.push({ from: flow.touchpoints[index - 1].id, to: flow.touchpoints[index].id, trigger: flow.touchpoints[index - 1].type === "interaction" ? "user action" : "system feedback", requiresReview: true });
        }
        return { flowId: flow.flowId, title: flow.title, sequence, surfaces: ordered, transitions, excludedBackgroundBehavior: flow.backgroundNodes, qualityGate: [...flow.qualityGate, "A designer confirms where one screen ends and another begins", "All required states are shown directly in review output rather than hidden behind tabs", "Contextual actions are anchored to the content that triggered them", "A stable edge is reserved for later side-panel expansion", "Loading, empty, error, and success states are represented when applicable"] };
      })
    };
  }
  function auditWireframePlan(plan) {
    const findings = [];
    for (const flow of plan.flows) {
      if (!flow.surfaces.length) findings.push({ severity: "error", flowId: flow.flowId, message: "No user-visible surfaces were inferred." });
      for (const surface of flow.surfaces) {
        if (!surface.states.length) findings.push({ severity: "error", flowId: flow.flowId, surfaceId: surface.id, message: "Surface has no states." });
        for (const state of surface.states) {
          if (!state.component) findings.push({ severity: "warning", flowId: flow.flowId, stateId: state.id, message: "No component suggestion." });
        }
      }
      if (flow.excludedBackgroundBehavior.some((node) => /顯示|開啟|回答|錯誤/.test(node.label))) findings.push({ severity: "warning", flowId: flow.flowId, message: "Some background nodes may contain visible UI feedback; review lane classification." });
      for (const state of flow.sequence || []) {
        if (state.surfaceConfidence === "assumed") findings.push({ severity: "warning", flowId: flow.flowId, stateId: state.id, message: `"${state.label}" was assumed to stay on ${state.surface}; confirm which surface it belongs to.` });
      }
    }
    return { valid: !findings.some((item) => item.severity === "error"), findings };
  }

  // bundle-entry.jsx
  globalThis.FlowcraftDesignSystem_584d80 = index_exports;
})();
