import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseUserFlowsMarkdown, createWireframeMapping } from '../lib/flow-ir.js';
import { layoutDiagram, partitionDiagram } from '../lib/flow-layout.js';
import { createWireframePlan, auditWireframePlan } from '../lib/wireframe-plan.js';

const markdown = await readFile(resolve('tests/fixtures/user-flows.md'), 'utf8');
const document = parseUserFlowsMarkdown(markdown, 'fixture.md');
assert.equal(document.diagrams.length, 1);
const diagram = document.diagrams[0];
assert.equal(diagram.lanes.length, 2);
assert.equal(diagram.nodes.length, 7);
assert.ok(diagram.edges.some(edge => edge.handoff));
assert.ok(diagram.edges.some(edge => edge.recovery));
assert.equal(diagram.edges.find(edge => edge.label === 'Answer').recovery, false);
assert.equal(diagram.edges.find(edge => edge.label === 'Retry').recovery, true);
const layout = layoutDiagram(diagram);
assert.ok(layout.width > 800 && layout.height > 250);
assert.equal(layout.lanes[0].index, 1);
assert.equal(layout.lanes[1].index, 2);
assert.ok(layout.lanes[1].y > layout.lanes[0].y + layout.lanes[0].height);
const handoff = layout.edges.find(edge => edge.handoff && edge.from === 'U2' && edge.to === 'S1');
assert.ok(handoff);
assert.equal(layout.nodes.find(node => node.id === 'U2').rank, layout.nodes.find(node => node.id === 'S1').rank);
assert.ok(layout.nodes.find(node => node.id === 'U3').rank > layout.nodes.find(node => node.id === 'U2').rank);
assert.equal(handoff.points[0].x, handoff.points[1].x);
const decision = layout.nodes.find(node => node.id === 'D1');
assert.equal(decision.width, 112);
assert.equal(decision.height, 112);
const recovery = layout.edges.find(edge => edge.recovery);
assert.ok(recovery.points.length >= 4);
// The long return run is horizontal, and both risers sit in inter-rank gutters.
assert.equal(recovery.points[2].y, recovery.points[3].y);
assert.equal(recovery.points[1].x, recovery.points[2].x);
assert.equal(recovery.points[3].x, recovery.points[4].x);
for (let left = 0; left < layout.nodes.length; left += 1) for (let right = left + 1; right < layout.nodes.length; right += 1) {
  const a = layout.nodes[left], b = layout.nodes[right];
  const overlaps = a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y;
  assert.equal(overlaps, false, `${a.id} overlaps ${b.id}`);
}

// The rendered canvas is clipped, so anything placed outside the reported
// width/height is silently cut from the diagram. Every example must be checked,
// not just the fixture: this is the assertion that was missing when three of
// the five committed example diagrams shipped with nodes clipped out of view.
function assertContained(flow, label) {
  for (const node of flow.nodes) {
    assert.ok(node.x >= 0 && node.y >= 0, `${label}: ${node.id} is placed outside the canvas origin`);
    assert.ok(node.x + node.width <= flow.width, `${label}: ${node.id} overflows canvas width (${node.x + node.width} > ${flow.width})`);
    assert.ok(node.y + node.height <= flow.height, `${label}: ${node.id} overflows canvas height (${node.y + node.height} > ${flow.height})`);
  }
  for (const edge of flow.edges) for (const point of edge.points || []) {
    assert.ok(point.x >= 0 && point.x <= flow.width, `${label}: edge ${edge.id} routes outside canvas width`);
    assert.ok(point.y >= 0 && point.y <= flow.height, `${label}: edge ${edge.id} routes outside canvas height`);
  }
}
assertContained(layout, 'fixture');

// "Connectors may not cross node labels" is a rule in the formal visual spec.
// A segment may touch the node it starts or ends at, but must not pass through
// any other node's box.
function segmentHitsBox(a, b, box) {
  const minX = Math.min(a.x, b.x), maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y), maxY = Math.max(a.y, b.y);
  return minX < box.x + box.width && maxX > box.x && minY < box.y + box.height && maxY > box.y;
}
function assertNoCrossings(flow, label) {
  for (const edge of flow.edges) {
    const endpoints = new Set([edge.from, edge.to]);
    for (let index = 1; index < (edge.points || []).length; index += 1) {
      for (const node of flow.nodes) {
        if (endpoints.has(node.id)) continue;
        assert.equal(segmentHitsBox(edge.points[index - 1], edge.points[index], node), false, `${label}: edge ${edge.id} crosses node ${node.id}`);
      }
    }
  }
}
assertNoCrossings(layout, 'fixture');

// A lane card must contain the nodes assigned to it, including a diamond that
// grew to fit a long condition.
// Nothing may be drawn outside the lane band. A connector in the white space
// under the last lane card reads as unfinished and detaches the route from the
// responsibility that owns it.
function assertEdgesInsideLaneBand(flow, label) {
  const top = Math.min(...flow.lanes.map(lane => lane.y));
  const bottom = Math.max(...flow.lanes.map(lane => lane.y + lane.height));
  for (const edge of flow.edges) for (const point of edge.points || []) {
    assert.ok(point.y >= top - 1 && point.y <= bottom + 1, `${label}: edge ${edge.id} leaves the lane band at y=${point.y}`);
  }
}

// A node box must be tall enough for its own label. The renderers do not clip,
// so a box that is too small simply lets the copy spill over the diagram.
function assertNodesFitLabels(flow, label) {
  for (const node of flow.nodes) {
    if (node.kind === 'decision' || node.shape === 'decision') continue;
    const glyphs = [...node.label].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 7.8), 0);
    const lines = Math.max(1, Math.ceil(glyphs / (node.width - 26)));
    assert.ok(node.height >= lines * 21 + 12, `${label}: ${node.id} is too short for its ${lines}-line label`);
  }
}

// Two connectors sharing a vertical line draw as one, so a reader cannot tell
// how many relationships are there or where either of them goes.
// Lane headings are text. A branch label routed clear of every node but laid
// over "LINE 2 — SYSTEM FLOW" has traded one collision for another.
function assertLabelsClearHeadings(flow, label) {
  const width = text => [...String(text)].reduce((sum, char) => sum + (/[　-鿿＀-￯]/.test(char) ? 14 : 8), 0);
  const headings = flow.lanes.map(lane => ({ x: flow.padding + 14, y: lane.y + 14, width: 66 + width(lane.label), height: 36 }));
  for (const edge of flow.edges) {
    if (!edge.label || !edge.labelPoint) continue;
    const box = { x: edge.labelPoint.x, y: edge.labelPoint.y - 15, width: width(edge.label), height: 19 };
    for (const heading of headings) {
      const hit = box.x < heading.x + heading.width && box.x + box.width > heading.x
        && box.y < heading.y + heading.height && box.y + box.height > heading.y;
      assert.equal(hit, false, `${label}: branch label "${edge.label}" sits on a lane heading`);
    }
  }
}

function assertNoOverlappingRuns(flow, label) {
  const runs = [];
  for (const edge of flow.edges) {
    for (let index = 1; index < (edge.points || []).length; index += 1) {
      const a = edge.points[index - 1], b = edge.points[index];
      if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) > 4) runs.push({ id: edge.id, x: a.x, y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) });
    }
  }
  for (let i = 0; i < runs.length; i += 1) for (let j = i + 1; j < runs.length; j += 1) {
    const a = runs[i], b = runs[j];
    const shared = Math.abs(a.x - b.x) < 2 && a.y0 < b.y1 - 4 && a.y1 > b.y0 + 4;
    assert.equal(shared, false, `${label}: ${a.id} and ${b.id} run along the same vertical line`);
  }
}

function assertLanesContainNodes(flow, label) {
  for (const node of flow.nodes) {
    const lane = flow.lanes[node.laneIndex];
    assert.ok(node.y >= lane.y && node.y + node.height <= lane.y + lane.height, `${label}: ${node.id} overflows lane ${lane.id}`);
  }
}
function assertNoOverlaps(flow, label) {
  for (let left = 0; left < flow.nodes.length; left += 1) for (let right = left + 1; right < flow.nodes.length; right += 1) {
    const a = flow.nodes[left], b = flow.nodes[right];
    const overlaps = a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y;
    assert.equal(overlaps, false, `${label}: ${a.id} overlaps ${b.id}`);
  }
}
assertLanesContainNodes(layout, 'fixture');
assertNoOverlappingRuns(layout, 'fixture');
assertLabelsClearHeadings(layout, 'fixture');
assertEdgesInsideLaneBand(layout, 'fixture');
assertNodesFitLabels(layout, 'fixture');

// A recovery route belongs outside the node field, below every lane.
const lanesBottom = Math.max(...layout.lanes.map(lane => lane.y + lane.height));
// The recovery channel lives inside the last lane, below every node but still
// within the card that owns the responsibility.
const lastLane = layout.lanes.at(-1);
assert.ok(recovery.points[2].y > Math.max(...layout.nodes.map(n => n.y + n.height)), 'recovery route must clear every node');
assert.ok(recovery.points[2].y < lastLane.y + lastLane.height, 'recovery route must stay inside the lane card');

const partitioned = partitionDiagram({...diagram,nodes:[...diagram.nodes,...diagram.nodes.map(node=>({...node,id:`copy-${node.id}`}))]},8);
assert.equal(partitioned.length >= 2,true);
assert.ok(partitioned.some(page => page.nodes.some(node => node.kind === 'continuation')));
document.wireframeMapping = createWireframeMapping(document);
const plan = createWireframePlan(document);
assert.equal(plan.flows.length, 1);
assert.ok(plan.flows[0].excludedBackgroundBehavior.length > 0);
assert.equal(auditWireframePlan(plan).valid, true);
assert.ok(plan.flows[0].qualityGate.some(item => item.includes('hidden behind tabs')));

// Wireframe states must be reviewable in the order the flow reaches them, and a
// grouped surface view must not be the only representation.
const sequence = plan.flows[0].sequence;
assert.deepEqual(sequence.map(state => state.step), sequence.map((_state, index) => index + 1));
assert.deepEqual(
  plan.flows[0].surfaces.flatMap(surface => surface.states).map(state => state.step).sort((a, b) => a - b),
  sequence.map(state => state.step),
  'every sequenced state must appear in exactly one surface',
);

// The shipped example is the artifact people actually look at, so it gets the
// same geometric guarantees as the fixture — on every diagram and every page.
const exampleSource = await readFile(resolve('examples/aia-user-flows.md'), 'utf8');
const example = parseUserFlowsMarkdown(exampleSource, 'aia-user-flows.md');
assert.equal(example.diagrams.length, 5);
for (const exampleDiagram of example.diagrams) {
  for (const page of partitionDiagram(exampleDiagram, 18)) {
    const pageLayout = layoutDiagram(page);
    assertContained(pageLayout, page.title);
    assertNoOverlaps(pageLayout, page.title);
    assertLanesContainNodes(pageLayout, page.title);
    assertNoOverlappingRuns(pageLayout, page.title);
    assertLabelsClearHeadings(pageLayout, page.title);
    assertEdgesInsideLaneBand(pageLayout, page.title);
    assertNodesFitLabels(pageLayout, page.title);
    assertNoCrossings(pageLayout, page.title);
  }
}

// Surface classification in the shipped example is fully derived. An `assumed`
// state is the planner guessing, and each one is a question a designer has
// already answered — so a new one appearing means a rule is missing, not that
// the flow is unusual.
example.wireframeMapping = createWireframeMapping(example);
const examplePlan = createWireframePlan(example);
const assumed = examplePlan.flows.flatMap(flow => flow.sequence.filter(state => state.surfaceConfidence === 'assumed').map(state => `${flow.flowId}:${state.label}`));
assert.deepEqual(assumed, [], `unclassified wireframe surfaces: ${assumed.join(', ')}`);

// A contextual action is clicked where it is anchored — on the host page beside
// the selection — not in the panel the click goes on to open.
const explainClick = examplePlan.flows.flatMap(flow => flow.sequence).find(state => state.label === '點擊 Explain this');
assert.equal(explainClick.surface, 'host-page');

// An explicit hand-off to something that already exists leaves the flow.
const journeyExit = examplePlan.flows.flatMap(flow => flow.sequence).find(state => state.label.includes('交給既有流程'));
assert.equal(journeyExit.surface, 'downstream-journey');

// Carrying on into comparison or recommendation is still the assistant: the
// conversation changes subject, not surface.
const continues = examplePlan.flows.flatMap(flow => flow.sequence).find(state => state.label.includes('繼續比較'));
assert.equal(continues.surface, 'assistant-panel');

// A failure arrives where answers arrive. Flow 2's two fail modes belong in the
// panel beside the answers they replace, not behind a dialog.
const flow2 = examplePlan.flows.find(flow => flow.title.startsWith('Flow 2'));
// Sticky context: Flow 2 no longer has a "context expired" failure at all.
assert.equal(flow2.sequence.some(state => /Context 失效/.test(state.label)), false, 'Selection Context is sticky; there is no expiry state');
for (const failure of flow2.sequence.filter(state => state.type === 'error-state')) {
  assert.equal(failure.surface, 'assistant-panel', `${failure.label} should fail inline in the panel`);
}
assert.equal(flow2.surfaces.some(surface => surface.id === 'modal-or-inline-error'), false, 'Flow 2 should not need a modal surface');

// A function map is an inventory of capabilities, not a record of user actions,
// so it must not inherit the user lane and its blue treatment.
const functionMap = example.diagrams.find(item => item.kind === 'function-map');
assert.equal(functionMap.lanes[0].type, 'reference');
assert.equal(functionMap.nodes.every(node => node.uiCandidate === false), true);

// A lane label may mention "User Action" while describing system work; the
// subgraph id is what declares the responsibility.
const systemReference = example.diagrams.find(item => item.kind === 'system-reference');
assert.equal(systemReference.lanes[0].type, 'system');

console.log('Flowcraft pipeline tests passed');
