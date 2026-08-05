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
const layout = layoutDiagram(diagram);
assert.ok(layout.width > 800 && layout.height > 250);
for (let left = 0; left < layout.nodes.length; left += 1) for (let right = left + 1; right < layout.nodes.length; right += 1) {
  const a = layout.nodes[left], b = layout.nodes[right];
  const overlaps = a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y;
  assert.equal(overlaps, false, `${a.id} overlaps ${b.id}`);
}
const partitioned = partitionDiagram({...diagram,nodes:[...diagram.nodes,...diagram.nodes.map(node=>({...node,id:`copy-${node.id}`}))]},8);
assert.equal(partitioned.length >= 2,true);
assert.ok(partitioned.some(page => page.nodes.some(node => node.kind === 'continuation')));
document.wireframeMapping = createWireframeMapping(document);
const plan = createWireframePlan(document);
assert.equal(plan.flows.length, 1);
assert.ok(plan.flows[0].excludedBackgroundBehavior.length > 0);
assert.equal(auditWireframePlan(plan).valid, true);
console.log('Flowcraft pipeline tests passed');
